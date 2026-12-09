import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import {
  BeneficiaryResponseDto,
  EligibilityResponseDto,
  RegisterBeneficiaryDto,
} from '@aadp/contracts';
import { BeneficiariesService } from './beneficiaries.service';

@Controller('beneficiaries')
export class BeneficiariesController {
  constructor(private readonly beneficiaries: BeneficiariesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  register(
    @Body() dto: RegisterBeneficiaryDto,
  ): Promise<BeneficiaryResponseDto> {
    return this.beneficiaries.register(dto);
  }

  @Get(':id/eligibility')
  getEligibility(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<EligibilityResponseDto> {
    return this.beneficiaries.getEligibility(id);
  }
}
