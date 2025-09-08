import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(20)
  @Matches(/^[a-zA-Z0-9_]+$/, {
    message:
      'Le pseudo ne peut contenir que des lettres, des chiffres et des underscores (_).',
  })
  pseudo: string;

  @IsString()
  @MinLength(8)
  password: string;
}
