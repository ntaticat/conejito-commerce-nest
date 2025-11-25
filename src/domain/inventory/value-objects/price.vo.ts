export type PriceType = 'sale' | 'cost';

export class Price {
  private constructor(
    public readonly amount: number,
    public readonly currency: string,
    public readonly effectiveDate: Date,
    public readonly type: PriceType,
  ) {
    if (amount < 0) {
      throw new Error('El precio no puede ser negativo');
    }
  }

  public static create(
    amount: number,
    currency: string,
    effectiveDate: Date,
    type: PriceType,
  ) {
    return new Price(amount, currency, effectiveDate, type);
  }
}
