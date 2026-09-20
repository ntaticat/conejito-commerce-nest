/**
 * Filtro base para un "listar todo de esta empresa": sin `updatedAfter` es el
 * pull completo de siempre (excluye borrados); con `updatedAfter` es un pull
 * incremental para un dispositivo que ya tiene datos — ahí hace falta que
 * pasen también los borrados (tombstones), si no las bajas nunca se
 * propagan a los demás dispositivos.
 */
export function buildCompanyScopeFilter(
  companyId: string,
  updatedAfter?: number,
): Record<string, unknown> {
  return updatedAfter === undefined
    ? { companyId, deleted: { $ne: true } }
    : { companyId, updatedAt: { $gt: updatedAfter } };
}
