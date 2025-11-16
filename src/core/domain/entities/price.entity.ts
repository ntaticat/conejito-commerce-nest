export class Price {
  constructor(
    private readonly id: string,
    private readonly productId: string,
    private readonly priceAmount: number,
    private readonly costAmount: number,
    private readonly updateDate: Date,
  ) {
    if (costAmount <= 0) throw new Error('el costo debe ser mayor a 0');
    if (priceAmount <= 0) throw new Error('el precio debe ser mayor a 0');
    if (costAmount > priceAmount)
      throw new Error('el costo es mayor al precio');
  }

  getId() {
    return this.id;
  }

  getProductId() {
    return this.productId;
  }

  getPriceAmount() {
    return this.priceAmount;
  }

  getCostAmount() {
    return this.costAmount;
  }

  getDate() {
    return this.updateDate;
  }
}
