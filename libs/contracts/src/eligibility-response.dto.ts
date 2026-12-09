import { EntityStatus } from './entity-status';

/** Response body for `GET /beneficiaries/:id/eligibility`. */
export class EligibilityResponseDto {
  eligible!: boolean;
  status!: EntityStatus;
}
