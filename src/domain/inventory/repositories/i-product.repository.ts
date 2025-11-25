import { Product } from '../entities/product.entity';

export interface IProductRepository {
  save(product: Product): Promise<Product>;
  findByName(name: string): Promise<Product | undefined>;
}

export const PRODUCT_REPOSITORY = 'PRODUCT_REPOSITORY';
