import { Controller, Get, ServiceUnavailableException } from "@nestjs/common";
import { InjectConnection } from "@nestjs/mongoose";
import type { Connection } from "mongoose";

@Controller()
export class AppController {
  constructor(@InjectConnection() private readonly connection: Connection) {}

  @Get("health")
  health() {
    if (this.connection.readyState !== 1) {
      throw new ServiceUnavailableException({ status: "unavailable", database: "disconnected" });
    }
    return {
      status: "ok",
      database: "connected"
    };
  }
}
