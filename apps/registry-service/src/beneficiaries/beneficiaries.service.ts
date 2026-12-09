import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  BeneficiaryResponseDto,
  EligibilityResponseDto,
  EntityStatus,
  RegisterBeneficiaryDto,
} from '@aadp/contracts';
import { Beneficiary } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { deriveEligibility } from './eligibility';
import { hashNationalId } from './national-id';

@Injectable()
export class BeneficiariesService {
  constructor(private readonly prisma: PrismaService) {}

  async register(dto: RegisterBeneficiaryDto): Promise<BeneficiaryResponseDto> {
    try {
      const beneficiary = await this.prisma.beneficiary.create({
        data: {
          nationalIdHash: hashNationalId(dto.nationalId),
          fullName: dto.fullName,
          region: dto.region,
        },
      });

      return this.toResponse(beneficiary);
    } catch (error: unknown) {
      if (isUniqueConstraintError(error)) {
        throw new ConflictException(
          'A beneficiary with this national ID already exists',
        );
      }
      throw error;
    }
  }

  async getEligibility(id: string): Promise<EligibilityResponseDto> {
    const beneficiary = await this.prisma.beneficiary.findUnique({
      where: { id },
    });

    if (!beneficiary) {
      throw new NotFoundException(`Beneficiary ${id} not found`);
    }

    return deriveEligibility(beneficiary.status as EntityStatus);
  }

  private toResponse(beneficiary: Beneficiary): BeneficiaryResponseDto {
    return {
      id: beneficiary.id,
      fullName: beneficiary.fullName,
      region: beneficiary.region,
      status: beneficiary.status as EntityStatus,
      createdAt: beneficiary.createdAt.toISOString(),
    };
  }
}

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === 'P2002'
  );
}
