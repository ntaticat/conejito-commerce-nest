import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateInventoryTransferGroupDto } from './create-inventory-transfer-group.dto';

export class UpdateInventoryTransferGroupDto extends PartialType(
  OmitType(CreateInventoryTransferGroupDto, ['id', 'companyId'] as const),
) {}
