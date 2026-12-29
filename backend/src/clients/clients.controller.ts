import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { Response } from "express";
import * as fs from "node:fs";
import * as path from "node:path";
import { AuthGuard } from "../auth/auth.guard";
import { DocumentGeneratorService } from "../documents/document-generator.service";
import { ClientsService } from "./clients.service";

const UPLOADS_DIR = path.resolve(process.cwd(), "uploads");

@Controller("clients")
@UseGuards(AuthGuard)
export class ClientsController {
  constructor(
    private readonly clientsService: ClientsService,
    private readonly docsService: DocumentGeneratorService
  ) {}

  @Get("summary")
  getSummary() {
    return this.clientsService.getDashboardSummary();
  }

  @Get()
  list(@Query("status") status?: string, @Query("search") search?: string) {
    return this.clientsService.listClients(status, search);
  }

  @Post()
  create(@Body() body: any) {
    return this.clientsService.createClient(body);
  }

  @Get(":id")
  getDetail(@Param("id") id: string) {
    return this.clientsService.getClientDetail(id);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() body: any) {
    return this.clientsService.updateClient(id, body);
  }

  @Post(":id/close")
  closeClient(@Param("id") id: string) {
    return this.clientsService.closeClient(id);
  }

  @Post(":id/maintenance")
  continueToMaintenance(@Param("id") id: string, @Body() body: any) {
    return this.clientsService.continueToMaintenance(id, body);
  }

  // Requirements Outreach
  @Post(":id/requirements")
  addRequirement(@Param("id") id: string, @Body() body: any) {
    return this.clientsService.addRequirement(id, body);
  }

  @Patch("requirements/:reqId")
  updateRequirement(@Param("reqId") reqId: string, @Body() body: any) {
    return this.clientsService.updateRequirement(reqId, body);
  }

  @Delete("requirements/:reqId")
  deleteRequirement(@Param("reqId") reqId: string) {
    return this.clientsService.deleteRequirement(reqId);
  }

  // Quotations & Acceptance Documents
  @Post(":id/quotations")
  createQuotation(@Param("id") id: string, @Body() body: any) {
    return this.clientsService.createQuotation(id, body);
  }

  @Patch("quotations/:quoteId")
  updateQuotation(@Param("quoteId") quoteId: string, @Body() body: any) {
    return this.clientsService.updateQuotation(quoteId, body);
  }

  @Post("quotations/:quoteId/sign")
  @UseInterceptors(FileInterceptor("file"))
  async signQuotation(
    @Param("quoteId") quoteId: string,
    @Body() body: any,
    @UploadedFile() file?: Express.Multer.File
  ) {
    let savedPath: string | undefined;
    let savedName: string | undefined;

    if (file) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
      const safeName = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      savedPath = path.join(UPLOADS_DIR, safeName);
      fs.writeFileSync(savedPath, file.buffer);
      savedName = file.originalname;
    }

    return this.clientsService.signQuotation(quoteId, {
      signer_name: body.signer_name,
      signature_data: body.signature_data,
      signed_document_path: savedPath,
      signed_document_name: savedName,
    });
  }

  @Get("quotations/:quoteId/pdf")
  async downloadQuotationPdf(@Param("quoteId") quoteId: string, @Res() res: Response) {
    const { quotation, client } = await this.clientsService.getQuotationWithClient(quoteId);
    const buffer = await this.docsService.generateQuotationPdf(client, quotation);
    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${quotation.quote_number}-acceptance.pdf"`,
      "Content-Length": buffer.length,
    });
    res.end(buffer);
  }

  @Get("quotations/:quoteId/docx")
  async downloadQuotationDocx(@Param("quoteId") quoteId: string, @Res() res: Response) {
    const { quotation, client } = await this.clientsService.getQuotationWithClient(quoteId);
    const buffer = await this.docsService.generateQuotationDocx(client, quotation);
    res.set({
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="${quotation.quote_number}-acceptance.docx"`,
      "Content-Length": buffer.length,
    });
    res.end(buffer);
  }

  // Installments & Billing
  @Post(":id/installments")
  createInstallment(@Param("id") id: string, @Body() body: any) {
    return this.clientsService.createInstallment(id, body);
  }

  @Patch("installments/:instId")
  updateInstallment(@Param("instId") instId: string, @Body() body: any) {
    return this.clientsService.updateInstallment(instId, body);
  }

  @Get(":id/installments/pdf")
  async downloadInstallmentsPdf(@Param("id") id: string, @Res() res: Response) {
    const detail = await this.clientsService.getClientDetail(id);
    const buffer = await this.docsService.generateInstallmentsPdf(
      detail,
      detail.installments,
      detail.quotations
    );
    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${detail.client_code}-installments.pdf"`,
      "Content-Length": buffer.length,
    });
    res.end(buffer);
  }

  @Get(":id/installments/docx")
  async downloadInstallmentsDocx(@Param("id") id: string, @Res() res: Response) {
    const detail = await this.clientsService.getClientDetail(id);
    const buffer = await this.docsService.generateInstallmentsDocx(
      detail,
      detail.installments,
      detail.quotations
    );
    res.set({
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="${detail.client_code}-installments.docx"`,
      "Content-Length": buffer.length,
    });
    res.end(buffer);
  }
}
