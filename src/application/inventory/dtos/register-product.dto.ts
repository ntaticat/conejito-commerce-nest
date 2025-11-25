import { IsNotEmpty, IsNumber, IsString, Min } from 'class-validator';

export class RegisterProductDto {
  @IsString()
  @IsNotEmpty()
  readonly name: string;
  @IsString()
  readonly description: string;
  @IsNumber()
  @Min(0)
  readonly stock: number;
  @IsNumber()
  @Min(0)
  readonly salePrice: number;
  @IsNumber()
  @Min(0)
  readonly costPrice: number;
  @IsString()
  readonly currency: string;
}
