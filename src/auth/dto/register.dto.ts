import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class RegisterDto {
  @IsString({ message: 'Nama harus berupa teks' })
  @IsNotEmpty({ message: 'Nama tidak boleh kosong' })
  @MaxLength(60, { message: 'Nama maksimal 60 karakter' })
  readonly name: string;

  @IsEmail({}, { message: 'Email harus valid' })
  @MaxLength(100, { message: 'Email maksimal 100 karakter' })
  readonly email: string;

  @IsOptional()
  @IsString({ message: 'Nomor telepon harus berupa teks' })
  @MaxLength(20, { message: 'Nomor telepon maksimal 20 karakter' })
  readonly phone?: string;

  @IsString({ message: 'Password harus berupa teks' })
  @MinLength(6, { message: 'Password minimal 6 karakter' })
  readonly password: string;

  @IsString({ message: 'Konfirmasi password harus berupa teks' })
  @MinLength(6, { message: 'Konfirmasi password minimal 6 karakter' })
  readonly confirmPassword: string;
}