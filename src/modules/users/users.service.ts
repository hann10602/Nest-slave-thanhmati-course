import { Injectable, BadRequestException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { User } from "./entities/user.schema";
import { Role } from "./entities/role.schema";
import { CreateUserDto } from "@/database";
import { KeycloakService } from "../keycloak/keycloak-http.service";
import { ERole } from "@/common";

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Role.name) private roleModel: Model<Role>,
    private readonly keycloakService: KeycloakService,
  ) {}

  async findByUsername(username: string): Promise<User | null> {
    return this.userModel.findOne({ username }).exec();
  }

  async findById(id: string): Promise<User | null> {
    return this.userModel.findById(id).exec();
  }

  async createUser(dto: CreateUserDto): Promise<string> {
    if (await this.userModel.exists({ email: dto.email })) {
      throw new BadRequestException("User already exists");
    }

    const newUser = Object.assign(new User(), dto);
    newUser.role = [ERole.ACCOUNTANT];

    await this.keycloakService.createUser(dto);

    const user = await this.userModel.create(newUser);
    if (!user) {
      throw new BadRequestException("User not created");
    }

    return "Created user successfully";
  }
}
