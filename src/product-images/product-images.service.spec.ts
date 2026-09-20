import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { ProductImage } from './entities/product-image.entity';
import { ProductImagesService } from './product-images.service';

function memberOf(companyId: string): AuthTokenPayload {
  return {
    sub: 'u1',
    username: 'maria',
    memberships: [{ companyId, role: ['owner'] }],
  };
}

describe('ProductImagesService', () => {
  let service: ProductImagesService;
  let model: {
    findByIdAndUpdate: jest.Mock;
    find: jest.Mock;
    findById: jest.Mock;
  };

  beforeEach(async () => {
    model = {
      findByIdAndUpdate: jest.fn(),
      find: jest.fn(),
      findById: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductImagesService,
        { provide: getModelToken(ProductImage.name), useValue: model },
      ],
    }).compile();

    service = module.get<ProductImagesService>(ProductImagesService);
  });

  it('creates by upserting on the client-supplied id', async () => {
    const exec = jest.fn().mockResolvedValue({ _id: 'img1' });
    model.findByIdAndUpdate.mockReturnValue({ exec });

    await service.create(
      {
        id: 'img1',
        companyId: 'co1',
        productId: 'p1',
        data: 'base64data',
        updatedAt: 1,
      },
      memberOf('co1'),
    );

    expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
      'img1',
      {
        $set: {
          companyId: 'co1',
          productId: 'p1',
          data: 'base64data',
          updatedAt: 1,
        },
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
        runValidators: true,
      },
    );
  });

  it('rejects creating for a company the caller does not belong to', async () => {
    await expect(
      service.create(
        {
          id: 'img1',
          companyId: 'co-other',
          productId: 'p1',
          data: 'x',
          updatedAt: 1,
        },
        memberOf('co1'),
      ),
    ).rejects.toThrow(ForbiddenException);
  });

  it('excludes deleted images and filters by productId when given', async () => {
    const exec = jest.fn().mockResolvedValue([]);
    model.find.mockReturnValue({ exec });

    await service.findAll('co1', memberOf('co1'), 'p1');

    expect(model.find).toHaveBeenCalledWith({
      companyId: 'co1',
      deleted: { $ne: true },
      productId: 'p1',
    });
  });

  it('filters by updatedAt when updatedAfter is given, for an incremental pull', async () => {
    const exec = jest.fn().mockResolvedValue([]);
    model.find.mockReturnValue({ exec });

    await service.findAll('co1', memberOf('co1'), undefined, 1700000000000);

    expect(model.find).toHaveBeenCalledWith({
      companyId: 'co1',
      deleted: { $ne: true },
      updatedAt: { $gt: 1700000000000 },
    });
  });

  it('throws NotFoundException when findOne finds nothing', async () => {
    model.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue(null) });

    await expect(service.findOne('missing', memberOf('co1'))).rejects.toThrow(
      NotFoundException,
    );
  });

  it('rejects update across companies without writing', async () => {
    model.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue({ _id: 'img1', companyId: 'co-other' }),
    });

    await expect(
      service.update('img1', { url: 'x' }, memberOf('co1')),
    ).rejects.toThrow(ForbiddenException);
    expect(model.findByIdAndUpdate).not.toHaveBeenCalled();
  });
});
