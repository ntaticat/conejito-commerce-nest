import { Sale } from '../domain/entities/sale.entity';

export interface SellRepository {
  save(sale: Sale): Promise<void>;
  findById(id: string): Promise<Sale | null>;
}
