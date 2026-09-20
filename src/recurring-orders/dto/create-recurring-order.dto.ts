import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsNumber,
  IsString,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { WEEKDAYS, Weekday } from '../entities/recurring-order.entity';
import { RecurringOrderItemDto } from './recurring-order-item.dto';

export class CreateRecurringOrderDto {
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

  @ApiProperty({ type: [RecurringOrderItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => RecurringOrderItemDto)
  items: RecurringOrderItemDto[];

  @ApiProperty({ enum: WEEKDAYS, isArray: true })
  @IsArray()
  @ArrayMinSize(1)
  @IsIn(WEEKDAYS, { each: true })
  daysOfWeek: Weekday[];

  @ApiProperty()
  @IsBoolean()
  active: boolean;

  @ApiProperty({ description: 'Epoch ms generado por el cliente' })
  @IsNumber()
  updatedAt: number;
}
