import { Inject, Injectable, OnModuleDestroy, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { CreateOrderDto, OrderDto } from '@/database';
import { REDIS_CLIENT } from '@/modules/redis';
import Redis from 'ioredis';
import { Model } from 'mongoose';
import { Order } from './entities/order.schema';

const ORDERS_CACHE_KEY = 'order-service:orders';
const ORDERS_TTL_SECONDS = 2 * 60;

@Injectable()
export class OrderService implements OnModuleDestroy {
  constructor(
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
    @InjectModel(Order.name) private readonly orderModel: Model<Order>,
  ) {}

  async onModuleDestroy() {
    await this.redis.del(ORDERS_CACHE_KEY);
    await this.redis.quit();
  }

  async getOrders(): Promise<OrderDto[]> {
    const raw = await this.redis.get(ORDERS_CACHE_KEY);
    if (raw) {
      return JSON.parse(raw) as OrderDto[];
    }

    const orders = await this.orderModel.find({}, 'id name price').lean().exec();
    
    // map _id to id
    const formattedOrders = orders.map(order => ({
      ...order,
      id: order._id.toString(),
    }));

    await this.redis.setex(
      ORDERS_CACHE_KEY,
      ORDERS_TTL_SECONDS,
      JSON.stringify(formattedOrders),
    );
    return formattedOrders as any; // Cast to bypass strict type for now
  }

  async createOrder(order: CreateOrderDto): Promise<string> {
    try {
      await this.orderModel.create({
        name: order.name,
        price: order.price,
      });
      await this.redis.del(ORDERS_CACHE_KEY);

      return 'Order created successfully!';
    } catch (error) {
      throw new BadRequestException((error as Error).message);
    }
  }

  async deleteOrder(id: string): Promise<string> {
    try {
      const result = await this.orderModel.findByIdAndDelete(id).exec();
      if (!result) {
        throw new NotFoundException('Order not found');
      }
      console.log('deleteOrder', id);
      await this.redis.del(ORDERS_CACHE_KEY);

      return 'Order deleted successfully!';
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException((error as Error).message);
    }
  }
}
