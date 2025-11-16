import { ProductSale } from '../value-objects/product-sale.vo';

export class Sale {
  private readonly products: ProductSale[] = [];
  constructor(private readonly id: string, private readonly date: Date) {
    if (!date) throw new Error('fecha es obligatoria');
  }

  addProduct(product: ProductSale) {
    this.products.push(product);
  }

  getProducts() {
    return [...this.products];
  }

  getTotal() {
    return this.products.reduce(
      (sum, product) => sum + product.getSubtotal(),
      0,
    );
  }

  validateSale() {
    if (this.products.length === 0) {
      throw new Error('la venta debe tener al menos un producto');
    }
  }

  getId() {
    return this.id;
  }

  getDate() {
    return this.date;
  }
}
