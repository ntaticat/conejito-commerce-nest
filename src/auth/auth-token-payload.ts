export interface AuthTokenPayload {
  sub: string;
  username: string;
  memberships: { companyId: string; role: string[] }[];
}
