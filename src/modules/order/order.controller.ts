import { Controller, Get, Post, Body, Delete, Param } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { CreateOrderDto, OrderDto } from "@/database";
import { OrderService } from "./order.service";
import { Authorization } from "@/common/decorators/authorizer.decorator";

@ApiTags("Orders")
@Controller("orders")
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Get()
  @Authorization({ secured: true })
  async getOrders(): Promise<OrderDto[]> {
    return this.orderService.getOrders();
  }

  @Post()
  async createOrder(@Body() order: CreateOrderDto): Promise<string> {
    return this.orderService.createOrder(order);
  }

  @Delete(":id")
  async deleteOrder(@Param("id") id: string): Promise<string> {
    return this.orderService.deleteOrder(id);
  }
}
