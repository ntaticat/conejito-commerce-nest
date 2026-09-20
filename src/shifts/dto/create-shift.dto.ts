import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { SHIFT_STATUSES, ShiftStatus } from '../entities/shift.entity';

export class CreateShiftDto {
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
  sellerId: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  locationId: string;

  @ApiProperty({ enum: SHIFT_STATUSES })
  @IsIn(SHIFT_STATUSES)
  status: ShiftStatus;

  @ApiProperty({ description: 'Epoch ms generado por el cliente' })
  @IsNumber()
  openedAt: number;

  @ApiPropertyOptional({ description: 'Epoch ms generado por el cliente' })
  @IsOptional()
  @IsNumber()
  closedAt?: number | null;

  @ApiProperty({ description: 'Epoch ms generado por el cliente' })
  @IsNumber()
  updatedAt: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  deleted?: boolean;
}
