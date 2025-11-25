import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ProductMongooseDocument } from './schemas/product.schema';
import { IProductRepository } from 'src/domain/inventory/repositories/i-product.repository';
import { Product } from 'src/domain/inventory/entities/product.entity';
import { Price } from 'src/domain/inventory/value-objects/price.vo';

@Injectable()
export class ProductMongooseRepository implements IProductRepository {
  constructor(
    @InjectModel('Product')
    private readonly productModel: Model<ProductMongooseDocument>,
  ) {}
  async save(product: Product): Promise<Product> {
    // Mapeo de Entidad de Dominio a Documento de Mongoose (aplanando VOs)
    const createdProduct = new this.productModel({
      name: product.name,
      description: product.description,
      imageUrl: product.imageUrl,
      stock: product.stock,
      salePriceAmount: product.salePrice.amount,
      costPriceAmount: product.costPrice.amount,
      currency: product.salePrice.currency,
    });

    const savedDoc = await createdProduct.save();

    // Mapeo inverso: de Documento de Mongoose a Entidad de Dominio pura
    return this.mapDocumentToDomain(savedDoc);
  }

  async findByName(name: string): Promise<Product | undefined> {
    const doc = await this.productModel.findOne({ name }).exec();
    if (!doc) return undefined;
    return this.mapDocumentToDomain(doc);
  }

  // Método helper para la reconstrucción del dominio
  private mapDocumentToDomain(doc: ProductMongooseDocument): Product {
    const salePriceVO = Price.create(
      doc.salePriceAmount,
      doc.currency,
      new Date(),
      'sale',
    );
    const costPriceVO = Price.create(
      doc.costPriceAmount,
      doc.currency,
      new Date(),
      'cost',
    );

    const product = Product.create(
      doc.name,
      doc.description,
      doc.stock,
      salePriceVO,
      costPriceVO,
      doc.id,
    );

    if (doc.imageUrl) {
      // Asumiendo que añadiste un setter o acceso público en la entidad para description/imageUrl
      product.updateImageUrl(doc.imageUrl); // Usando el método que definimos antes
    }

    return product;
  }
}
