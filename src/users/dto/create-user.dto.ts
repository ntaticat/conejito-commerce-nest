import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ description: 'Id generado por el cliente (uuid v4)' })
  @IsString()
  @MinLength(1)
  id: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  email?: string | null;

  @ApiPropertyOptional({ description: 'Empresa "activa" en este dispositivo' })
  @IsOptional()
  @IsString()
  currentCompanyId?: string | null;

  @ApiProperty({ description: 'Epoch ms generado por el cliente' })
  @IsNumber()
  updatedAt: number;
}
