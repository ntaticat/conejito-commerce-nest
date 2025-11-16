import { Product } from '../domain/entities/product.entity';
import { ProductRepository } from '../repositories/product.repository';

export class CreateProductCommand {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly description: string,
    public readonly stock: number,
  ) {}
}

export class CreateProductUseCase {
  constructor(private readonly productRepo: ProductRepository) {}

  async execute(command: CreateProductCommand): Promise<void> {}
}
