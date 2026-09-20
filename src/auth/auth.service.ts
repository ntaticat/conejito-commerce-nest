import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { Model } from 'mongoose';
import { User, UserDocument } from '../users/entities/user.entity';
import {
  Membership,
  MembershipDocument,
} from '../memberships/entities/membership.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

const SALT_ROUNDS = 10;

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Membership.name)
    private readonly membershipModel: Model<MembershipDocument>,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const passwordHash = await bcrypt.hash(dto.password, SALT_ROUNDS);

    const user = await this.userModel.create({
      _id: dto.id,
      name: dto.name,
      username: dto.username,
      ...(dto.email ? { email: dto.email } : {}),
      passwordHash,
      updatedAt: Date.now(),
    });

    // Recién creado: todavía no tiene ninguna Membership — esa la crea el
    // frontend a continuación contra /companies y /memberships, y después
    // hace login() de nuevo para obtener un token con esos roles.
    return this.issueSession(user, []);
  }

  async login(dto: LoginDto) {
    const user = await this.userModel
      .findOne({
        $or: [{ username: dto.identifier }, { email: dto.identifier }],
      })
      .select('+passwordHash')
      .exec();

    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      // Mensaje genérico a propósito: no revelar si falló el usuario o la contraseña.
      throw new UnauthorizedException('Usuario o contraseña incorrectos');
    }

    const memberships = await this.membershipModel
      .find({ userId: user._id, active: true })
      .exec();

    // Alguien puede seguir teniendo credenciales válidas pero haber sido
    // desactivado de todas las empresas a las que pertenecía (ver
    // MembershipsService.assertCanEditMembership) — sin ninguna membresía
    // activa no hay nada que hacer en la app, así que se corta acá en vez de
    // dejarlo entrar con una sesión vacía.
    if (memberships.length === 0) {
      throw new UnauthorizedException(
        'Tu cuenta no tiene acceso activo a ninguna empresa.',
      );
    }

    return this.issueSession(user, memberships);
  }

  private async issueSession(
    user: UserDocument,
    memberships: MembershipDocument[],
  ) {
    const membershipClaims = memberships.map((m) => ({
      companyId: m.companyId,
      role: m.role,
    }));

    const accessToken = await this.jwtService.signAsync({
      sub: user._id,
      username: user.username,
      memberships: membershipClaims,
    });

    return {
      accessToken,
      user: {
        id: user._id,
        username: user.username,
        name: user.name,
        email: user.email ?? null,
        currentCompanyId: user.currentCompanyId ?? null,
      },
      memberships: membershipClaims,
    };
  }
}
