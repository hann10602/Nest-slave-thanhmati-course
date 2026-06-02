import { HttpStatus } from "@nestjs/common";
import { ApiProperty } from "@nestjs/swagger";
import { EHttpMessage } from "../../constants/http-message.enum";

export class ResponseDto<T> {
  @ApiProperty({ type: String })
  message: EHttpMessage | string = EHttpMessage.OK;

  @ApiProperty()
  data: T;

  @ApiProperty()
  processId: string;

  @ApiProperty({ type: Number })
  statusCode = HttpStatus.OK;

  @ApiProperty()
  duration?: string;

  constructor(data: Partial<ResponseDto<T>>) {
    Object.assign(this, data);
  }
}
