import { ApiProperty } from '@nestjs/swagger';
import { RegisterProductDto } from 'src/application/inventory/dtos/register-product.dto';

export class RegisterProductApiDto extends RegisterProductDto {
  @ApiProperty({
    description: 'Nombre único del producto',
    example: 'Laptop Gamer',
  })
  readonly name: string;

  @ApiProperty({
    description: 'Descripción detallada del producto',
    example: 'Core i7, 16GB RAM',
  })
  readonly description: string;

  @ApiProperty({
    description: 'Stock inicial disponible',
    minimum: 0,
    example: 50,
  })
  readonly stock: number;

  @ApiProperty({
    description: 'Precio de venta al público',
    minimum: 0,
    example: 1200,
  })
  readonly salePrice: number;

  @ApiProperty({
    description: 'Costo de adquisición o elaboración del producto',
    minimum: 0,
    example: 800,
  })
  readonly costPrice: number;

  @ApiProperty({
    description: 'Moneda utilizada (ej: MXN, USD)',
    example: 'MXN',
  })
  readonly currency: string;
}
