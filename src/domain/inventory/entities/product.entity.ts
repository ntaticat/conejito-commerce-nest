import { Price } from '../value-objects/price.vo';

export enum ProductState {
  ACTIVE = 'ACTIVE',
  DISCONTINUED = 'DISCONTINUED',
  BLOCKED = 'BLOCKED',
}

export class Product {
  private constructor(
    public readonly name: string,
    public readonly description: string = '',
    private _stock: number,
    private _salePrice: Price,
    private _costPrice: Price,
    public readonly id?: string,
    private _imageUrl?: string,
  ) {}

  public static create(
    name: string,
    description: string,
    stock: number,
    salePrice: Price,
    costPrice: Price,
    id?: string,
    imageUrl?: string,
  ) {
    if (salePrice.amount <= costPrice.amount) {
      throw new Error('El precio de venta debe ser mayor al precio de costo');
    }

    return new Product(
      name,
      description,
      stock,
      salePrice,
      costPrice,
      id,
      imageUrl,
    );
  }

  public decreaseStock(quantity: number) {
    if (this._stock - quantity < 0) {
      throw new Error('Stock insuficiente');
    }

    this._stock -= quantity;
  }

  public updateImageUrl(url: string) {
    this._imageUrl = url;
  }

  get stock(): number {
    return this._stock;
  }
  get salePrice(): Price {
    return this._salePrice;
  }
  get costPrice(): Price {
    return this._costPrice;
  }

  get imageUrl(): string {
    return this._imageUrl;
  }
}
