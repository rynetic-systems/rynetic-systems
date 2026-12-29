import { Module } from "@nestjs/common";
import { DocumentsModule } from "../documents/documents.module";
import { ClientsController } from "./clients.controller";
import { ClientsService } from "./clients.service";

@Module({
  imports: [DocumentsModule],
  controllers: [ClientsController],
  providers: [ClientsService],
})
export class ClientsModule {}
