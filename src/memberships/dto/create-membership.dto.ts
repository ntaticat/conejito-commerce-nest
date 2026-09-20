import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsNumber,
  IsString,
  MinLength,
} from 'class-validator';
import { MEMBER_ROLES, MemberRole } from '../entities/membership.entity';

export class CreateMembershipDto {
  @ApiProperty({ description: 'Id generado por el cliente (uuid v4)' })
  @IsString()
  @MinLength(1)
  id: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  companyId: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  userId: string;

  @ApiProperty({ enum: MEMBER_ROLES, isArray: true })
  @IsArray()
  @ArrayMinSize(1)
  @IsIn(MEMBER_ROLES, { each: true })
  role: MemberRole[];

  @ApiProperty()
  @IsBoolean()
  active: boolean;

  @ApiProperty({ description: 'Epoch ms generado por el cliente' })
  @IsNumber()
  updatedAt: number;
}
