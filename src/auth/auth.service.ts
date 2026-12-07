import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException,
    UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
    createHash,
    createHmac,
    randomBytes,
    timingSafeEqual,
} from 'node:crypto';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { Member } from '../members/entities/member.entity';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginDto } from './dto/login.dto';
import { PasswordRecoveryDto } from './dto/password-recovery.dto';
import { RegisterDto } from './dto/register.dto';
import { VerifyPasswordDto } from './dto/verify-password.dto';

type SafeUser = Omit<Member, 'password'>;

interface ResetTokenEntry {
    tokenHash: string;
    expiresAt: Date;
}

@Injectable()
export class AuthService {
    //Penyimpanan sementara token reset password (untuk produksi gunakan database/Redis)
    private readonly resetTokens = new Map<string, ResetTokenEntry>();

    constructor(
        @InjectRepository(Member)
        private readonly userRepository: Repository<Member>
    ) {}

    //mendaftarkan user baru
    async register(registerDto: RegisterDto): Promise<{
        message: string;
        user: SafeUser;
    }> {
        if (registerDto.password !== registerDto.confirmPassword) {
            throw new BadRequestException(
                'Password dan konfirmasi password tidak sama'
            );
        }

        const existingUser = await this.userRepository.findOneBy({
            email: registerDto.email
        });

        if (existingUser) {
            throw new ConflictException(
                `Email ${registerDto.email} sudah terdaftar`
            );
        }

        const hashedPassword = await this.hashPassword(registerDto.password);

        const newUser = this.userRepository.create({
            name: registerDto.name,
            email: registerDto.email,
            phone: registerDto.phone,
            password: hashedPassword
        });

        const savedUser = await this.userRepository.save(newUser);

        return {
            message: 'Registrasi berhasil',
            user: this.sanitizeUser(savedUser)
        };
    }

    //login user dan menghasilkan access token
    async login(loginDto: LoginDto): Promise<{
        message: string;
        accessToken: string;
        user: SafeUser;
    }> {
        const user = await this.findByEmailWithPassword(loginDto.email);

        if (!user) {
            throw new UnauthorizedException('Email atau password salah');
        }

        if (!user.isActive) {
            throw new UnauthorizedException('Akun user tidak aktif');
        }

        const isPasswordValid = await this.verifyPasswordHash(
            loginDto.password,
            user.password
        );

        if (!isPasswordValid) {
            throw new UnauthorizedException('Email atau password salah');
        }

        const accessToken = this.generateAccessToken(user);

        return {
            message: 'User berhasil login',
            accessToken,
            user: this.sanitizeUser(user)
        };
    }

    //membuat token reset password untuk fitur lupa password
    async forgotPassword(forgotPasswordDto: ForgotPasswordDto): Promise<{
        message: string;
        resetToken: string;
        expiresAt: Date;
    }> {
        const user = await this.userRepository.findOneBy({
            email: forgotPasswordDto.email
        });

        if (!user) {
            throw new NotFoundException(
                `User dengan email ${forgotPasswordDto.email} tidak ditemukan`
            );
        }

        const resetToken = randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

        this.resetTokens.set(user.email, {
            tokenHash: this.hashToken(resetToken),
            expiresAt
        });

        return {
            message: 'Token reset password berhasil dibuat',
            resetToken,
            expiresAt
        };
    }

    //mengubah password menggunakan token dari forgot password
    async passwordRecovery(
        passwordRecoveryDto: PasswordRecoveryDto
    ): Promise<{ message: string }> {
        if (
            passwordRecoveryDto.newPassword !==
            passwordRecoveryDto.confirmPassword
        ) {
            throw new BadRequestException(
                'Password baru dan konfirmasi password tidak sama'
            );
        }

        const tokenEntry = this.resetTokens.get(passwordRecoveryDto.email);
        if (!tokenEntry || tokenEntry.expiresAt.getTime() < Date.now()) {
            this.resetTokens.delete(passwordRecoveryDto.email);
            throw new BadRequestException(
                'Token reset password tidak valid atau sudah kedaluwarsa'
            );
        }

        const incomingHash = Buffer.from(
            this.hashToken(passwordRecoveryDto.resetToken),
            'hex'
        );
        const storedHash = Buffer.from(tokenEntry.tokenHash, 'hex');

        if (
            incomingHash.length !== storedHash.length ||
            !timingSafeEqual(incomingHash, storedHash)
        ) {
            throw new BadRequestException(
                'Token reset password tidak valid atau sudah kedaluwarsa'
            );
        }

        const user = await this.userRepository.findOneBy({
            email: passwordRecoveryDto.email
        });

        if (!user) {
            throw new NotFoundException(
                `User dengan email ${passwordRecoveryDto.email} tidak ditemukan`
            );
        }

        user.password = await this.hashPassword(passwordRecoveryDto.newPassword);
        await this.userRepository.save(user);

        //hapus token setelah berhasil digunakan
        this.resetTokens.delete(passwordRecoveryDto.email);

        return {
            message: 'Password berhasil diubah'
        };
    }

    //memverifikasi apakah password cocok dengan yang tersimpan di database
    async verifyPassword(verifyPasswordDto: VerifyPasswordDto): Promise<{
        message: string;
        isValid: boolean;
    }> {
        const user = await this.findByEmailWithPassword(
            verifyPasswordDto.email
        );

        if (!user) {
            throw new NotFoundException(
                `User dengan email ${verifyPasswordDto.email} tidak ditemukan`
            );
        }

        const isValid = await this.verifyPasswordHash(
            verifyPasswordDto.password,
            user.password
        );

        return {
            message: isValid ? 'Password sesuai' : 'Password tidak sesuai',
            isValid
        };
    }

    //password di entity Member ber-select:false, jadi harus diambil eksplisit
    private findByEmailWithPassword(email: string): Promise<Member | null> {
        return this.userRepository
            .createQueryBuilder('member')
            .addSelect('member.password')
            .where('member.email = :email', { email })
            .getOne();
    }

    //hash password pakai bcrypt (sama dengan MembersService)
    private hashPassword(plainPassword: string): Promise<string> {
        return bcrypt.hash(plainPassword, 10);
    }

    //verifikasi plain password terhadap hash di database
    private verifyPasswordHash(
        plainPassword: string,
        storedPassword: string
    ): Promise<boolean> {
        return bcrypt.compare(plainPassword, storedPassword);
    }

    //hash token reset password sebelum disimpan di memori
    private hashToken(token: string): string {
        return createHash('sha256').update(token).digest('hex');
    }

    //membuat JWT sederhana (HS256) menggunakan modul crypto bawaan Node.js
    private generateAccessToken(user: Member): string {
        const secret = process.env.JWT_SECRET ?? 'dev-secret-key';
        const header = Buffer.from(
            JSON.stringify({ alg: 'HS256', typ: 'JWT' })
        ).toString('base64url');
        const now = Math.floor(Date.now() / 1000);
        const payload = Buffer.from(
            JSON.stringify({
                sub: user.id,
                email: user.email,
                iat: now,
                exp: now + 60 * 60 * 24
            })
        ).toString('base64url');

        const signature = createHmac('sha256', secret)
            .update(`${header}.${payload}`)
            .digest('base64url');

        return `${header}.${payload}.${signature}`;
    }

    //menghapus field password sebelum data user dikirim ke response
    private sanitizeUser(user: Member): SafeUser {
        const { password: _, ...safeUser } = user;
        return safeUser;
    }
}