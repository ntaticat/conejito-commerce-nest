export class ProductSale {
  constructor(
    private readonly productId: string,
    private readonly name: string,
    private readonly quantity: number,
    private readonly unitPrice: number,
  ) {
    if (quantity <= 0) throw new Error('cantidad de producto invalida');
    if (unitPrice <= 0) throw new Error('precio de producto invalido');
    if (!name) throw new Error('nombre de producto es obligatorio');
  }

  getSubtotal() {
    return this.quantity * this.unitPrice;
  }

  getProductId() {
    return this.productId;
  }

  getName() {
    return this.name;
  }

  getQuantity() {
    return this.quantity;
  }

  getUnitPrice() {
    return this.unitPrice;
  }
}
