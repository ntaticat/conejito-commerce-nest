// Un socket se une a la room de cada empresa de la que es miembro (para
// eventos con companyId, la mayoría) y a su propia room de usuario (para
// eventos de User, que no tienen un companyId único — ver change-events.ts).
export function companyRoom(companyId: string): string {
  return `company:${companyId}`;
}

export function userRoom(userId: string): string {
  return `user:${userId}`;
}
