import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString, MinLength } from 'class-validator';

export class UpsertDeltaDto {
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

  @ApiProperty({ description: 'Puede ser negativo (resta del balance actual)' })
  @IsNumber()
  delta: number;
}
