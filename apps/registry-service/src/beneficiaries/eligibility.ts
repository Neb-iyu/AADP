import { EntityStatus, EligibilityResponseDto } from '@aadp/contracts';

/**
 * Eligibility is derived only from the beneficiary's status. There is no
 * separate eligibility flag to keep in sync.
 */
export function deriveEligibility(status: EntityStatus): EligibilityResponseDto {
  return {
    eligible: status === 'ACTIVE',
    status,
  };
}
