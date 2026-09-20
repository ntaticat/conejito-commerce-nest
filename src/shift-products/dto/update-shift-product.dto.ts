import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateShiftProductDto } from './create-shift-product.dto';

export class UpdateShiftProductDto extends PartialType(
  OmitType(CreateShiftProductDto, ['id', 'companyId'] as const),
) {}
