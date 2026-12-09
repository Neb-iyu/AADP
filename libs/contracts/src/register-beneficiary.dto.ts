import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

/**
 * Request body for `POST /beneficiaries`.
 *
 * `nationalId` is the raw Fayda-style identifier supplied by the aid worker.
 * The registry hashes it before persisting and never stores the raw value.
 */
export class RegisterBeneficiaryDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  nationalId!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  fullName!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  region!: string;
}
