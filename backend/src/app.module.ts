import { Controller, Get, Module } from "@nestjs/common";
import { AuthModule } from "./auth/auth.module";
import { ClientsModule } from "./clients/clients.module";
import { DatabaseModule } from "./database/database.module";
import { DocumentsModule } from "./documents/documents.module";

@Controller("health")
class HealthController {
  @Get()
  check() {
    return { status: "ok", service: "rynetic-backend" };
  }
}

@Module({
  imports: [DatabaseModule, AuthModule, DocumentsModule, ClientsModule],
  controllers: [HealthController],
})
export class AppModule {}
