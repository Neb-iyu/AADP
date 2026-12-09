import { EntityStatus } from './entity-status';

/**
 * Beneficiary representation returned by the registry.
 *
 * The national ID and its hash are deliberately omitted: callers identify a
 * beneficiary by `id`, and the hash never needs to leave the service.
 */
export class BeneficiaryResponseDto {
  id!: string;
  fullName!: string;
  region!: string;
  status!: EntityStatus;
  createdAt!: string;
}
