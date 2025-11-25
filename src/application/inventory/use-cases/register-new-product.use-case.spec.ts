import { IProductRepository } from '@domain/inventory/repositories/i-product.repository';
import { RegisterNewProductUseCase } from './register-new-product.use-case';
import { RegisterProductDto } from '../dtos/register-product.dto';
import { Product } from '@domain/inventory/entities/product.entity';
import { Price } from '@domain/inventory/value-objects/price.vo';

describe('RegisterNewProductUseCase (TDD)', () => {
  let useCase: RegisterNewProductUseCase;
  let productRepositoryMock: jest.Mocked<IProductRepository>;

  beforeEach(() => {
    productRepositoryMock = {
      save: jest.fn(),
      findByName: jest.fn(),
    };
    useCase = new RegisterNewProductUseCase(productRepositoryMock);
  });

  it('debería registrar un producto exitosamente si el precio de venta es mayor que el precio de costo', async () => {
    // Arrange
    const inputDto: RegisterProductDto = {
      name: 'Laptop',
      description: 'Es un producto de tecnología',
      stock: 10,
      salePrice: 1000,
      costPrice: 500,
      currency: 'MXN',
    };

    productRepositoryMock.findByName.mockResolvedValue(undefined);
    productRepositoryMock.save.mockImplementation(
      async (productToSave: Product) => {
        return Product.create(
          productToSave.name,
          productToSave.description,
          productToSave.stock,
          productToSave.salePrice,
          productToSave.costPrice,
          'prod123',
        );
      },
    );

    // Act
    const result = await useCase.execute(inputDto);

    // Assert
    expect(result.id).toBe('prod123');
    expect(result.salePrice.amount).toBe(1000);
    expect(result.costPrice.amount).toBe(500);
    expect(productRepositoryMock.save).toHaveBeenCalledTimes(1);
  });

  it('debería fallar si el precio de venta es menor o igual al de costo (Regla de Dominio)', async () => {
    const inputDto: RegisterProductDto = {
      name: 'Laptop',
      description: 'Es un producto de tecnología',
      stock: 10,
      salePrice: 500,
      costPrice: 500,
      currency: 'MXN',
    };

    productRepositoryMock.findByName.mockResolvedValue(undefined);

    // Act & Assert
    await expect(useCase.execute(inputDto)).rejects.toThrow(
      'El precio de venta debe ser mayor al precio de costo',
    );
  });

  it('debería fallar si el producto ya existe (Regla de Aplicación)', async () => {
    // Arrange
    const inputDto: RegisterProductDto = {
      name: 'Laptop',
      description: 'Es un producto de tecnología',
      stock: 10,
      salePrice: 1000,
      costPrice: 500,
      currency: 'USD',
    };
    productRepositoryMock.findByName.mockResolvedValue(
      Product.create(
        'Laptop',
        'Laptop de marca HP',
        4,
        Price.create(2000, 'A', new Date(), 'sale'),
        Price.create(1000, 'A', new Date(), 'cost'),
        'id',
      ),
    );

    // Act & Assert
    await expect(useCase.execute(inputDto)).rejects.toThrow(
      'Ya existe un producto con ese nombre',
    );
    expect(productRepositoryMock.save).not.toHaveBeenCalled();
  });
});
