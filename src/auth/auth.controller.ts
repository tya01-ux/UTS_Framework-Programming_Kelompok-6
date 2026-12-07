import {
    Body,
    Controller,
    HttpCode,
    HttpStatus,
    Patch,
    Post,
} from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { PasswordRecoveryDto } from './dto/password-recovery.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { VerifyPasswordDto } from './dto/verify-password.dto.js';

// - /auth/register : POST
// - /auth/login : POST
// - /auth/forgot-password : POST
// - /auth/password-recovery : PATCH
// - /auth/verify-password : POST

@Controller('auth')
export class AuthController {
    constructor(
        private readonly authService: AuthService
    ) {}

    //mendaftarkan user baru
    @Post('register')
    register(@Body() registerDto: RegisterDto) {
        return this.authService.register(registerDto);
    }

    //login user
    @Post('login')
    @HttpCode(HttpStatus.OK)
    login(@Body() loginDto: LoginDto) {
        return this.authService.login(loginDto);
    }

    //meminta token reset password
    @Post('forgot-password')
    @HttpCode(HttpStatus.OK)
    forgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto) {
        return this.authService.forgotPassword(forgotPasswordDto);
    }

    //mengubah password menggunakan reset token
    @Patch('password-recovery')
    passwordRecovery(@Body() passwordRecoveryDto: PasswordRecoveryDto) {
        return this.authService.passwordRecovery(passwordRecoveryDto);
    }

    //memverifikasi password user
    @Post('verify-password')
    @HttpCode(HttpStatus.OK)
    verifyPassword(@Body() verifyPasswordDto: VerifyPasswordDto) {
        return this.authService.verifyPassword(verifyPasswordDto);
    }
}
