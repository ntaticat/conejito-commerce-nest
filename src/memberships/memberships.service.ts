import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { assertCompanyMembership } from '../auth/company-access';
import { CreateMembershipDto } from './dto/create-membership.dto';
import { UpdateMembershipDto } from './dto/update-membership.dto';
import {
  Membership,
  MembershipDocument,
  MemberRole,
} from './entities/membership.entity';
import {
  InventoryLocation,
  InventoryLocationDocument,
} from '../inventory-locations/entities/inventory-location.entity';
import {
  InventoryStock,
  InventoryStockDocument,
} from '../inventory-stock/entities/inventory-stock.entity';

@Injectable()
export class MembershipsService {
  constructor(
    @InjectModel(Membership.name)
    private readonly membershipModel: Model<MembershipDocument>,
    @InjectModel(InventoryLocation.name)
    private readonly locationModel: Model<InventoryLocationDocument>,
    @InjectModel(InventoryStock.name)
    private readonly stockModel: Model<InventoryStockDocument>,
  ) {}

  async create(createMembershipDto: CreateMembershipDto, user: AuthTokenPayload) {
    const { id, ...data } = createMembershipDto;
    const existing = await this.membershipModel.findById(id).exec();
    // Alta nueva (invitación o bootstrap de connectAccount, que emite un JWT
    // sin memberships todavía): sin chequeo de autorización acá a propósito,
    // ver assertCanEditMembership. Solo se valida cuando el registro YA
    // existía, es decir, cuando esto es en realidad una edición de rol/activo
    // sincronizada como upsert (el frontend no usa PATCH, empuja el registro
    // completo — ver ApiMembershipDataSource.push()).
    if (existing) {
      await this.assertCanEditMembership(existing, data, user);
    }

    return this.membershipModel
      .findByIdAndUpdate(
        id,
        { $set: data },
        {
          upsert: true,
          new: true,
          setDefaultsOnInsert: true,
          runValidators: true,
        },
      )
      .exec();
  }

  // companyId+userId -> la membresía activa de esa persona en esa empresa
  // (MembershipRepository.getActiveByCompanyAndUser); solo companyId o solo
  // userId -> todas las membresías de esa empresa/usuario.
  async findMany(user: AuthTokenPayload, companyId?: string, userId?: string) {
    if (companyId && userId) {
      assertCompanyMembership(user, companyId);
      return this.membershipModel
        .findOne({ companyId, userId, active: true })
        .exec();
    }
    if (companyId) {
      assertCompanyMembership(user, companyId);
      return this.membershipModel.find({ companyId }).exec();
    }
    if (userId) {
      // Self-service: un usuario puede traer sus propias membresías (login,
      // pullChangesForUser) mientras autentique como esa misma persona.
      if (userId !== user.sub) {
        throw new ForbiddenException('No podés consultar membresías de otro usuario');
      }
      return this.membershipModel.find({ userId }).exec();
    }
    throw new BadRequestException(
      'companyId or userId query param is required',
    );
  }

  async findOne(id: string, user: AuthTokenPayload) {
    const membership = await this.membershipModel.findById(id).exec();
    if (!membership) throw new NotFoundException(`Membership ${id} not found`);
    assertCompanyMembership(user, membership.companyId);
    return membership;
  }

  async update(
    id: string,
    updateMembershipDto: UpdateMembershipDto,
    user: AuthTokenPayload,
  ) {
    const existing = await this.membershipModel.findById(id).exec();
    if (!existing) throw new NotFoundException(`Membership ${id} not found`);
    await this.assertCanEditMembership(existing, updateMembershipDto, user);

    const membership = await this.membershipModel
      .findByIdAndUpdate(
        id,
        { $set: updateMembershipDto },
        { new: true, runValidators: true },
      )
      .exec();
    if (!membership) throw new NotFoundException(`Membership ${id} not found`);
    return membership;
  }

  /**
   * Reglas de negocio para EDITAR una membresía ya existente (no aplica al
   * alta): un owner puede tocar cualquier rol o el estado activo de
   * cualquiera; un admin puede tocar rol/estado de admin/seller pero nunca
   * el rol owner (ni sumarlo ni sacarlo) ni el estado activo de alguien que
   * ya tiene rol owner — si no, activar/desactivar sería un atajo para
   * lograr lo mismo que la regla de arriba prohíbe; nadie puede sacarle
   * "seller" a alguien que todavía tiene stock (`quantity > 0`) en su
   * inventario propio.
   */
  private async assertCanEditMembership(
    existing: MembershipDocument,
    incoming: { role?: MemberRole[]; active?: boolean },
    user: AuthTokenPayload,
  ): Promise<void> {
    assertCompanyMembership(user, existing.companyId);

    const actorRole =
      user.memberships.find((m) => m.companyId === existing.companyId)
        ?.role ?? [];
    const actorIsOwner = actorRole.includes('owner');
    const actorIsAdmin = actorRole.includes('admin');

    if (!actorIsOwner && !actorIsAdmin) {
      throw new ForbiddenException(
        'No tenés permiso para modificar miembros de esta empresa',
      );
    }

    if (existing.role.includes('owner') && !actorIsOwner && incoming.active !== undefined) {
      throw new ForbiddenException(
        'Solo un owner puede activar o desactivar a otro owner',
      );
    }

    const incomingRole = incoming.role;
    if (incomingRole === undefined) return;

    const hadOwner = existing.role.includes('owner');
    const wantsOwner = incomingRole.includes('owner');
    if (hadOwner !== wantsOwner && !actorIsOwner) {
      throw new ForbiddenException('Solo un owner puede modificar el rol de owner');
    }

    const removingSeller = existing.role.includes('seller') && !incomingRole.includes('seller');
    if (removingSeller) {
      const location = await this.locationModel
        .findOne({
          companyId: existing.companyId,
          ownerUserId: existing.userId,
          type: 'secondary',
        })
        .exec();
      if (location) {
        const stockRows = await this.stockModel
          .find({ companyId: existing.companyId, locationId: location._id })
          .exec();
        const hasStock = stockRows.some((row) => row.quantity > 0);
        if (hasStock) {
          throw new BadRequestException(
            'No se puede quitar el rol de vendedor: todavía tiene stock en su inventario',
          );
        }
      }
    }
  }
}
