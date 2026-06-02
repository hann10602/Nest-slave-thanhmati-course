import { ApiProperty } from "@nestjs/swagger";
import { ERole } from "@/common";
import { IsEnum, IsNotEmpty, IsString } from "class-validator";

export class SignUpDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  password: string;

  @ApiProperty()
  @IsEnum(ERole)
  @IsNotEmpty()
  role: ERole;
}

export class LoginDto {
  @ApiProperty({ default: "johndoe" })
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiProperty({ default: "123456" })
  @IsString()
  @IsNotEmpty()
  password: string;
}
