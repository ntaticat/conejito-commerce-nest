export enum ProductState {
  ACTIVE = 'ACTIVE',
  DISCONTINUED = 'DISCONTINUED',
  BLOCKED = 'BLOCKED',
}

export class Product {
  constructor(
    private readonly id: string,
    private name: string,
    private description: string,
    private stock: number,
    private state: ProductState = ProductState.ACTIVE,
    private image: string,
  ) {
    if (stock < 0) throw new Error('Stock no puede ser negativo');
  }

  canSell() {
    return this.state === ProductState.ACTIVE && this.stock > 0;
  }

  toDiscontinue() {
    this.state = ProductState.DISCONTINUED;
  }

  toBlock() {
    this.state = ProductState.BLOCKED;
  }

  toActive() {
    this.state = ProductState.ACTIVE;
  }

  getId() {
    return this.id;
  }

  getName() {
    return this.name;
  }

  getDescription() {
    return this.description;
  }

  getStock() {
    return this.stock;
  }

  getImage() {
    return this.image;
  }

  IncreaseStock(amount: number) {
    if (amount <= 0) throw new Error('cantidad invalida');
    this.stock += amount;
  }

  decreaseStock(amount: number) {
    if (amount <= 0) throw new Error('cantidad invalida');
    if (amount > this.stock) throw new Error('stock insuficiente');
    this.stock -= amount;
  }
}
