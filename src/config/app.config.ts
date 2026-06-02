import { IsNumber } from "class-validator";

export class AppConfiguration {
  @IsNumber()
  PORT?: number;

  constructor(data?: Partial<AppConfiguration>) {
    this.PORT = data?.PORT || Number(process.env.PORT) || 3000;
  }
}
