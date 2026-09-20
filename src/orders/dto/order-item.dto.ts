import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString, Min, MinLength } from 'class-validator';

export class OrderItemDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  productId: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  productName: string;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  quantity: number;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  unitPrice: number;
}
