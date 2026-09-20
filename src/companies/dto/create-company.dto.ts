import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString, MinLength } from 'class-validator';

export class CreateCompanyDto {
  @ApiProperty({ description: 'Id generado por el cliente (uuid v4)' })
  @IsString()
  @MinLength(1)
  id: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  name: string;

  @ApiProperty({ description: 'userId de quien creó la empresa' })
  @IsString()
  @MinLength(1)
  ownerId: string;

  @ApiProperty({ description: 'Epoch ms generado por el cliente' })
  @IsNumber()
  updatedAt: number;
}
