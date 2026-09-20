import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ description: 'username o email' })
  @IsString()
  @MinLength(1)
  identifier: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  password: string;
}
