import { Body, Controller, Post } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { CreateUserDto } from "@/database";
import { UsersService } from "./users.service";
import { Authorization } from "@/common/decorators/authorizer.decorator";

@ApiTags("Users")
@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Authorization({ secured: false })
  async createUser(@Body() dto: CreateUserDto): Promise<string> {
    return this.usersService.createUser(dto);
  }
}
