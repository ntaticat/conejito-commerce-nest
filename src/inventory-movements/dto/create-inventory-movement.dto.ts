import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';
import {
  MOVEMENT_REASONS,
  MOVEMENT_TYPES,
  MovementReason,
  MovementType,
} from '../entities/inventory-movement.entity';

export class CreateInventoryMovementDto {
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
  locationId: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  productId: string;

  @ApiProperty({ enum: MOVEMENT_TYPES })
  @IsIn(MOVEMENT_TYPES)
  type: MovementType;

  @ApiProperty({ enum: MOVEMENT_REASONS })
  @IsIn(MOVEMENT_REASONS)
  reason: MovementReason;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  quantity: number;

  @ApiProperty()
  @IsBoolean()
  affectsStock: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  note?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  relatedSaleId?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  relatedOrderId?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  transferGroupId?: string | null;

  @ApiProperty({ description: 'Epoch ms del dispositivo que generó la acción' })
  @IsNumber()
  deviceCreatedAt: number;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  createdByUserId: string;

  @ApiProperty({ description: 'Epoch ms generado por el cliente' })
  @IsNumber()
  updatedAt: number;
}
