import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';

export class IncrementSoldDto {
  @ApiProperty()
  @IsInt()
  @Min(1)
  quantity: number;
}
