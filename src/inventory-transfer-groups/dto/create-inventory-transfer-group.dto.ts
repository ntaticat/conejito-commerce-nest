import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import {
  TRANSFER_STATUSES,
  TransferStatus,
} from '../entities/inventory-transfer-group.entity';

export class CreateInventoryTransferGroupDto {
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
  fromLocationId: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  toLocationId: string;

  @ApiProperty({ enum: TRANSFER_STATUSES })
  @IsIn(TRANSFER_STATUSES)
  status: TransferStatus;

  @ApiProperty({ description: 'Epoch ms generado por el cliente' })
  @IsNumber()
  sentAt: number;

  @ApiPropertyOptional({ description: 'Epoch ms generado por el cliente' })
  @IsOptional()
  @IsNumber()
  receivedAt?: number | null;

  @ApiProperty({ description: 'Epoch ms generado por el cliente' })
  @IsNumber()
  updatedAt: number;
}
