import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { ORDER_STATUSES, OrderStatus } from '../entities/order.entity';
import { OrderItemDto } from './order-item.dto';

export class CreateOrderDto {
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
  customerId: string;

  @ApiProperty({ type: [OrderItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];

  @ApiProperty()
  @IsNumber()
  @Min(0)
  total: number;

  @ApiProperty({ enum: ORDER_STATUSES })
  @IsIn(ORDER_STATUSES)
  status: OrderStatus;

  @ApiProperty({ description: 'Epoch ms de la fecha de entrega esperada' })
  @IsNumber()
  scheduledFor: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  recurringOrderId?: string | null;

  @ApiProperty({ description: 'Epoch ms generado por el cliente' })
  @IsNumber()
  createdAt: number;

  @ApiProperty({ description: 'Epoch ms generado por el cliente' })
  @IsNumber()
  updatedAt: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  deleted?: boolean;
}
