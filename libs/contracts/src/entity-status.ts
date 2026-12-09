export const ENTITY_STATUSES = ['ACTIVE', 'REVOKED'] as const;

export type EntityStatus = (typeof ENTITY_STATUSES)[number];
