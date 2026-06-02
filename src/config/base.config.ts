import { Logger } from "@nestjs/common";
import { IsBoolean, IsNotEmpty, IsString, validateSync } from "class-validator";

export class BaseConfiguration {
  @IsString()
  NODE_ENV?: string;

  @IsBoolean()
  IS_DEV?: boolean;

  @IsString()
  @IsNotEmpty()
  GLOBAL_PREFIX: string;

  constructor() {
    // Read shared variables from process.env at the time the subclass is instantiated.
    // ConfigModule must have loaded the .env file before construction for these to be set.
    this.NODE_ENV = process.env.NODE_ENV;
    this.IS_DEV = Boolean(process.env.IS_DEV);
    this.GLOBAL_PREFIX = process.env.GLOBAL_PREFIX ?? "";
  }

  validate(): void {
    const errors = validateSync(this);
    if (errors.length > 0) {
      const _errors = errors.map((error) => error.children);

      Logger.error(_errors, errors);

      throw new Error("Configuration is invalid");
    }
  }
}
