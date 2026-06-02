import {
  Injectable,
  InternalServerErrorException,
  Logger,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  ExchangeClientTokenResponse,
  ExchangeUserTokenResponse,
} from "@/common";
import { CreateUserDto, LoginDto } from "@/database";
import axios, { AxiosInstance } from "axios";

@Injectable()
export class KeycloakService {
  private readonly logger = new Logger(KeycloakService.name);
  private readonly axiosInstance: AxiosInstance;
  private readonly realm: string;
  private readonly clientId: string;
  private readonly clientSecret: string;

  constructor(private readonly configService: ConfigService) {
    this.axiosInstance = axios.create({
      baseURL: this.configService.get("KEYCLOAK_URL"),
    });
    this.realm = this.configService.get("KEYCLOAK_REALM") ?? "";
    this.clientId = this.configService.get("KEYCLOAK_CLIENT_ID") ?? "";
    this.clientSecret = this.configService.get("KEYCLOAK_CLIENT_SECRET") ?? "";
  }

  async exchangeClientToken(
    clientId: string,
    clientSecret: string,
  ): Promise<ExchangeClientTokenResponse> {
    const body = new URLSearchParams();

    body.append("client_id", clientId);
    body.append("client_secret", clientSecret);
    body.append("grant_type", "client_credentials");
    body.append("scope", "openid");

    const response = await this.axiosInstance.post(
      `/realms/${this.realm}/protocol/openid-connect/token`,
      body,
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      },
    );

    return response.data;
  }

  async exchangeUserToken(data: LoginDto): Promise<ExchangeUserTokenResponse> {
    const { username, password } = data;
    const body = new URLSearchParams();

    body.append("client_id", this.clientId);
    body.append("client_secret", this.clientSecret);
    body.append("grant_type", "password");
    body.append("username", username);
    body.append("password", password);
    body.append("scope", "openid");

    try {
      const response = await this.axiosInstance.post(
        `/realms/${this.realm}/protocol/openid-connect/token`,
        body,
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        },
      );

      return response.data;
    } catch (error) {
      this.logger.error(error);
      throw new UnauthorizedException("Invalid username or password");
    }
  }

  async createUser(data: CreateUserDto): Promise<string> {
    const { firstName, lastName, email, password } = data;

    const token = await this.exchangeClientToken(
      this.clientId,
      this.clientSecret,
    );

    const { headers } = await this.axiosInstance.post(
      `/admin/realms/${this.realm}/users`,
      {
        username: email,
        firstName,
        lastName,
        email,
        emailVerified: true,
        enabled: true,
        credentials: [
          {
            type: "password",
            value: password,
            temporary: false,
          },
        ],
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token.access_token}`,
        },
      },
    );

    const userId = headers["location"].split("/").pop();

    if (!userId) {
      throw new InternalServerErrorException("User ID not found");
    }

    this.logger.log(`User created successfully with ID: ${userId}`);

    return userId;
  }
}
