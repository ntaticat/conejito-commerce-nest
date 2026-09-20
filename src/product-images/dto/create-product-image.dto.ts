import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsOptional,
  IsNumber,
  IsString,
  MinLength,
} from 'class-validator';

export class CreateProductImageDto {
  @ApiProperty({ description: 'Id generado por el cliente (uuid v4)' })
  @IsString()
  @MinLength(1)
  id: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  companyId: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  productId: string;

  @ApiProperty({ description: 'Imagen codificada en base64' })
  @IsString()
  @MinLength(1)
  data: string;

  @ApiPropertyOptional({ example: 'image/jpeg' })
  @IsOptional()
  @IsString()
  contentType?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  url?: string | null;

  @ApiProperty({ description: 'Epoch ms generado por el cliente' })
  @IsNumber()
  updatedAt: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  deleted?: boolean;
}
