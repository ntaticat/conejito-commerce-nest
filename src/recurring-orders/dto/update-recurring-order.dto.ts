import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateRecurringOrderDto } from './create-recurring-order.dto';

export class UpdateRecurringOrderDto extends PartialType(
  OmitType(CreateRecurringOrderDto, ['id', 'companyId'] as const),
) {}
