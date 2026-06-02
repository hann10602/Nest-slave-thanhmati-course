import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PaymentService } from './payment.service';

@ApiTags('Payments')
@Controller('payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Get()
  async getPayments() {
    return this.paymentService.getPayments();
  }

  @Post()
  createPayment(@Body() payment: any) {
    return this.paymentService.createPayment(payment);
  }
}
