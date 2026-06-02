import { User } from "@/modules/users/entities/user.schema";
import { LoginResponseDto } from "@/modules/auth/dto/login.response.dto";
import { JwtPayload } from "jsonwebtoken";
import { EPermission } from "@/common/constants";

export type LoginTcpResponse = LoginResponseDto;

export class AuthorizedMetadata {
  userId: string | undefined;
  user: User | undefined;
  permissions: EPermission[] | undefined;
  jwt: JwtPayload | undefined;

  constructor(payload?: Partial<AuthorizedMetadata>) {
    Object.assign(this, payload);
  }
}

export class AuthorizeResponse {
  valid = false;
  metadata = new AuthorizedMetadata();

  constructor(payload?: Partial<AuthorizeResponse>) {
    Object.assign(this, payload);
  }
}
