import { Product } from '@domain/inventory/entities/product.entity';
import {
  IProductRepository,
  PRODUCT_REPOSITORY,
} from '@domain/inventory/repositories/i-product.repository';
import { Inject } from '@nestjs/common';
import { RegisterProductDto } from '../dtos/register-product.dto';
import { Price } from '@domain/inventory/value-objects/price.vo';

export class RegisterNewProductUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: IProductRepository,
  ) {}

  async execute(dto: RegisterProductDto): Promise<Product> {
    const { name, description, stock, salePrice, costPrice, currency } = dto;
    // Regla de Aplicación: Asegurar unicidad del nombre antes de crear la entidad
    const existingProduct = await this.productRepository.findByName(name);

    if (existingProduct) {
      throw new Error('Ya existe un producto con ese nombre');
    }

    // Crear VOs
    const salePriceVO = Price.create(salePrice, currency, new Date(), 'sale');
    const costPriceVO = Price.create(costPrice, currency, new Date(), 'cost');

    const newProduct = Product.create(
      name,
      description,
      stock,
      salePriceVO,
      costPriceVO,
    );

    return this.productRepository.save(newProduct);
  }
}
