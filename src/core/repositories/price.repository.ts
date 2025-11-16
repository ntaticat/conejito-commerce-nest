import { Price } from 'src/prices/entities/price.entity';

export interface PriceRepository {
  findByProducto(productId: string): Promise<Price | null>;
  save(price: Price): Promise<void>;
}
