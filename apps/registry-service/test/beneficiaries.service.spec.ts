import { ConflictException, NotFoundException } from '@nestjs/common';
import { Beneficiary, EntityStatus as PrismaEntityStatus } from '@prisma/client';
import { createHash } from 'node:crypto';
import { BeneficiariesService } from '../src/beneficiaries/beneficiaries.service';
import { PrismaService } from '../src/prisma/prisma.service';

const ID = '11111111-1111-4111-8111-111111111111';

function buildBeneficiary(overrides: Partial<Beneficiary> = {}): Beneficiary {
  return {
    id: ID,
    nationalIdHash: 'placeholder-hash',
    fullName: 'Abebe Bikila',
    region: 'Oromia',
    status: PrismaEntityStatus.ACTIVE,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    ...overrides,
  };
}

describe('BeneficiariesService', () => {
  let create: jest.Mock;
  let findUnique: jest.Mock;
  let service: BeneficiariesService;

  beforeEach(() => {
    create = jest.fn();
    findUnique = jest.fn();
    const prisma = {
      beneficiary: { create, findUnique },
    } as unknown as PrismaService;

    service = new BeneficiariesService(prisma);
  });

  describe('register', () => {
    it('stores only a SHA-256 hash of the national ID', async () => {
      create.mockResolvedValue(buildBeneficiary());

      const response = await service.register({
        nationalId: ' 123456789012 ',
        fullName: 'Abebe Bikila',
        region: 'Oromia',
      });

      const expectedHash = createHash('sha256')
        .update('123456789012')
        .digest('hex');
      const { data } = create.mock.calls[0][0] as {
        data: Record<string, unknown>;
      };

      expect(data).toEqual({
        nationalIdHash: expectedHash,
        fullName: 'Abebe Bikila',
        region: 'Oromia',
      });
      expect(data).not.toHaveProperty('nationalId');
      expect(response).not.toHaveProperty('nationalId');
      expect(response).not.toHaveProperty('nationalIdHash');
    });

    it('returns the created beneficiary without the ID or its hash', async () => {
      create.mockResolvedValue(buildBeneficiary());

      await expect(
        service.register({
          nationalId: '123456789012',
          fullName: 'Abebe Bikila',
          region: 'Oromia',
        }),
      ).resolves.toEqual({
        id: ID,
        fullName: 'Abebe Bikila',
        region: 'Oromia',
        status: 'ACTIVE',
        createdAt: '2026-01-01T00:00:00.000Z',
      });
    });

    it('maps a duplicate national ID to a conflict', async () => {
      create.mockRejectedValue(
        Object.assign(new Error('Unique constraint failed'), { code: 'P2002' }),
      );

      await expect(
        service.register({
          nationalId: '123456789012',
          fullName: 'Abebe Bikila',
          region: 'Oromia',
        }),
      ).rejects.toBeInstanceOf(ConflictException);
    });
  });

  describe('getEligibility', () => {
    it('returns eligible=true for an ACTIVE beneficiary', async () => {
      findUnique.mockResolvedValue(
        buildBeneficiary({ status: PrismaEntityStatus.ACTIVE }),
      );

      await expect(service.getEligibility(ID)).resolves.toEqual({
        eligible: true,
        status: 'ACTIVE',
      });
    });

    it('returns eligible=false for a REVOKED beneficiary', async () => {
      findUnique.mockResolvedValue(
        buildBeneficiary({ status: PrismaEntityStatus.REVOKED }),
      );

      await expect(service.getEligibility(ID)).resolves.toEqual({
        eligible: false,
        status: 'REVOKED',
      });
    });

    it('throws NotFoundException when the beneficiary does not exist', async () => {
      findUnique.mockResolvedValue(null);

      await expect(service.getEligibility(ID)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });
});
