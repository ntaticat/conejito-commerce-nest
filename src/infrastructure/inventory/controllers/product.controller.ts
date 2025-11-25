import { Body, Controller, Post } from '@nestjs/common';
import { RegisterProductApiDto } from '../dtos/register-product-api.dto';
import { RegisterNewProductUseCase } from 'src/application/inventory/use-cases/register-new-product.use-case';

@Controller('products')
export class ProductController {
  constructor(
    private readonly registerNewProductUseCase: RegisterNewProductUseCase,
  ) {}

  @Post()
  async registerProduct(@Body() registerDto: RegisterProductApiDto) {
    try {
      const product = await this.registerNewProductUseCase.execute(registerDto);
      // Devuelve un DTO de respuesta limpio al frontend (no la entidad de dominio completa)
      return {
        id: product.id,
        name: product.name,
        salePrice: product.salePrice.amount,
      };
    } catch (error) {
      // Manejo de errores centralizado (NestJS Exceptions Filters)
      throw error;
    }
  }
}
