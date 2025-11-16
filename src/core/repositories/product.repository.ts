import { Product } from 'src/products/entities/product.entity';

export interface ProductRepository {
  findById(id: string): Promise<Product | null>;
  save(product: Product): Promise<void>;
  update(product: Product): Promise<void>;
  getAll(): Promise<Product[] | null>;
}
