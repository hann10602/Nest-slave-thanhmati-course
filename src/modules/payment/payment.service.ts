import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Payment } from './entities/payment.schema';

@Injectable()
export class PaymentService {
  constructor(
    @InjectModel(Payment.name) private readonly paymentModel: Model<Payment>,
  ) {}

  async getPayments() {
    return this.paymentModel.find().lean().exec();
  }

  async createPayment(paymentData: any) {
    return this.paymentModel.create({
      amount: paymentData.amount,
      currency: paymentData.currency,
      status: 'pending',
    });
  }
}
