import { ForbiddenException } from '@nestjs/common';
import { AuthTokenPayload } from './auth-token-payload';

/**
 * Aislamiento multi-tenant real: cada request autenticado trae en el JWT
 * sus memberships (companyId+role, ver AuthService.issueSession). Cualquier
 * endpoint que lea/escriba datos de una empresa llama a esto con el
 * companyId del body/query (create, list) o el de la entidad ya cargada
 * (get/update/delete) — un token válido de otra empresa nunca alcanza para
 * cruzar el aislamiento con solo cambiar el companyId enviado.
 */
export function assertCompanyMembership(
  user: AuthTokenPayload,
  companyId: string,
): void {
  const isMember = user.memberships.some((m) => m.companyId === companyId);
  if (!isMember) {
    throw new ForbiddenException('No pertenecés a esta empresa');
  }
}
