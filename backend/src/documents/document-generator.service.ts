import { Injectable } from "@nestjs/common";
import PDFDocument from "pdfkit";
import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";

function formatINR(value: number | string): string {
  const num = Number(value || 0);
  return `INR ${num.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

@Injectable()
export class DocumentGeneratorService {
  async generateQuotationPdf(client: any, quotation: any): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50, size: "A4" });
      const chunks: Buffer[] = [];
      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      // Header
      doc.fontSize(20).font("Helvetica-Bold").text("RYNETIC SYSTEMS", { align: "left" });
      doc
        .fontSize(9)
        .font("Helvetica")
        .fillColor("#555555")
        .text("arewealilcompany@gmail.com  |  +91 7219399721  |  Nagpur, Maharashtra")
        .moveDown(0.5);

      doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor("#111111").stroke();
      doc.moveDown(1);

      // Title & Meta
      doc.fillColor("#111111").fontSize(15).font("Helvetica-Bold").text("QUOTATION & SERVICE ACCEPTANCE AGREEMENT");
      doc.moveDown(0.4);
      doc.fontSize(10).font("Helvetica");
      doc.text(`Quotation No: ${quotation.quote_number}`);
      doc.text(`Date: ${new Date(quotation.created_at).toLocaleDateString("en-IN")}`);
      if (quotation.valid_until) {
        doc.text(`Valid Until: ${new Date(quotation.valid_until).toLocaleDateString("en-IN")}`);
      }
      doc.text(`Status: ${quotation.status}`);
      doc.moveDown(1);

      // To Whomsoever It May Concern
      doc.fontSize(11).font("Helvetica-Bold").text("TO WHOMSOEVER IT MAY CONCERN");
      doc.moveDown(0.3);
      doc
        .fontSize(10)
        .font("Helvetica")
        .text(
          quotation.to_whom_statement ||
            `This quotation and acceptance document confirms the proposed software engineering services, development charges, and service charges for ${client.name}${client.company ? ` (${client.company})` : ""}.`,
          { align: "justify" }
        );
      doc.moveDown(1);

      // Client Details
      doc.fontSize(11).font("Helvetica-Bold").text("CLIENT & PROJECT DETAILS");
      doc.moveDown(0.3);
      doc.fontSize(10).font("Helvetica");
      doc.text(`Client: ${client.name}${client.company ? ` — ${client.company}` : ""}`);
      doc.text(`Client Code: ${client.client_code}`);
      if (client.email) doc.text(`Email: ${client.email}`);
      if (client.phone) doc.text(`Phone: ${client.phone}`);
      doc.text(`Project Scope Type: ${(client.project_types || []).join(", ") || "Custom"}`);
      doc.text(`Quotation Title: ${quotation.title}`);
      doc.moveDown(1);

      // Line Items
      doc.fontSize(11).font("Helvetica-Bold").text("SCOPE & CHARGES BREAKDOWN");
      doc.moveDown(0.4);
      const items: Array<{ label: string; description?: string; amount: number }> =
        Array.isArray(quotation.line_items) ? quotation.line_items : [];

      if (items.length > 0) {
        items.forEach((item, index) => {
          doc
            .fontSize(10)
            .font("Helvetica-Bold")
            .text(`${index + 1}. ${item.label} — ${formatINR(item.amount)}`);
          if (item.description) {
            doc.fontSize(9).font("Helvetica").fillColor("#444444").text(`   ${item.description}`);
            doc.fillColor("#111111");
          }
          doc.moveDown(0.25);
        });
      }

      doc.moveDown(0.5);
      doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor("#cccccc").stroke();
      doc.moveDown(0.5);

      doc.fontSize(10).font("Helvetica");
      doc.text(`Development Charges: ${formatINR(quotation.development_charges)}`);
      doc.text(`Service & Architecture Charges: ${formatINR(quotation.service_charges)}`);
      doc.font("Helvetica-Bold").fontSize(12).text(`Total Project Amount: ${formatINR(quotation.total_amount)}`);
      doc
        .font("Helvetica")
        .fontSize(10)
        .text(
          `Advance Payable: ${formatINR(quotation.advance_amount)} (${quotation.advance_paid ? "PAID" : "PENDING"})`
        );
      doc.moveDown(1);

      // Terms
      if (quotation.terms) {
        doc.fontSize(11).font("Helvetica-Bold").text("TERMS & CONDITIONS");
        doc.moveDown(0.3);
        doc.fontSize(9.5).font("Helvetica").text(quotation.terms, { align: "justify" });
        doc.moveDown(1);
      }

      // Acceptance & Signature
      doc.fontSize(11).font("Helvetica-Bold").text("CLIENT ACCEPTANCE & SIGNATURE");
      doc.moveDown(0.3);
      doc
        .fontSize(9.5)
        .font("Helvetica")
        .text(
          "By signing below, the client accepts the scope, service charges, development charges, and payment milestones outlined in this quotation."
        );
      doc.moveDown(0.8);

      if (quotation.signer_name || quotation.signed_at) {
        doc.font("Helvetica-Bold").text(`Signed By: ${quotation.signer_name || client.name}`);
        doc.font("Helvetica").text(
          `Signed At: ${quotation.signed_at ? new Date(quotation.signed_at).toLocaleString("en-IN") : "Recorded"}`
        );
      } else {
        doc.text("Client Authorized Signatory: ___________________________________");
        doc.moveDown(0.5);
        doc.text("Name & Designation: __________________________________________");
        doc.moveDown(0.5);
        doc.text("Date & Seal: _________________________________________________");
      }

      doc.end();
    });
  }

  async generateQuotationDocx(client: any, quotation: any): Promise<Buffer> {
    const items: Array<{ label: string; description?: string; amount: number }> =
      Array.isArray(quotation.line_items) ? quotation.line_items : [];

    const itemRows = [
      new TableRow({
        children: [
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Item", bold: true })] })] }),
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Description", bold: true })] })] }),
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Amount", bold: true })] })] }),
        ],
      }),
      ...items.map(
        (item) =>
          new TableRow({
            children: [
              new TableCell({ children: [new Paragraph(item.label || "")] }),
              new TableCell({ children: [new Paragraph(item.description || "-")] }),
              new TableCell({ children: [new Paragraph(formatINR(item.amount))] }),
            ],
          })
      ),
    ];

    const doc = new Document({
      sections: [
        {
          children: [
            new Paragraph({
              text: "RYNETIC SYSTEMS",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({
              text: "arewealilcompany@gmail.com  |  +91 7219399721  |  Nagpur, Maharashtra",
            }),
            new Paragraph({ text: "" }),
            new Paragraph({
              text: "QUOTATION & CLIENT ACCEPTANCE OF SERVICE & DEVELOPMENT CHARGES",
              heading: HeadingLevel.HEADING_2,
            }),
            new Paragraph(`Quotation No: ${quotation.quote_number}`),
            new Paragraph(`Date: ${new Date(quotation.created_at).toLocaleDateString("en-IN")}`),
            new Paragraph(`Client: ${client.name}${client.company ? ` (${client.company})` : ""} [${client.client_code}]`),
            new Paragraph(`Project Type: ${(client.project_types || []).join(", ") || "Custom"}`),
            new Paragraph({ text: "" }),
            new Paragraph({
              text: "TO WHOMSOEVER IT MAY CONCERN",
              heading: HeadingLevel.HEADING_3,
            }),
            new Paragraph(
              quotation.to_whom_statement ||
                `This document certifies the official quotation, service charges, and development charges agreed between Rynetic Systems and ${client.name}.`
            ),
            new Paragraph({ text: "" }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: itemRows,
            }),
            new Paragraph({ text: "" }),
            new Paragraph(`Development Charges: ${formatINR(quotation.development_charges)}`),
            new Paragraph(`Service Charges: ${formatINR(quotation.service_charges)}`),
            new Paragraph({
              children: [
                new TextRun({ text: `Total Project Amount: ${formatINR(quotation.total_amount)}`, bold: true }),
              ],
            }),
            new Paragraph(
              `Advance Payable: ${formatINR(quotation.advance_amount)} (${quotation.advance_paid ? "PAID" : "PENDING"})`
            ),
            new Paragraph({ text: "" }),
            new Paragraph({
              text: "TERMS & CONDITIONS",
              heading: HeadingLevel.HEADING_3,
            }),
            new Paragraph(quotation.terms || "Standard Rynetic Systems milestone-based development & delivery terms apply."),
            new Paragraph({ text: "" }),
            new Paragraph({
              text: "CLIENT ACCEPTANCE & SIGNATURE",
              heading: HeadingLevel.HEADING_3,
            }),
            new Paragraph(
              quotation.signer_name
                ? `Signed By: ${quotation.signer_name} on ${quotation.signed_at ? new Date(quotation.signed_at).toLocaleString("en-IN") : ""}`
                : "Authorized Client Signature: ____________________________________"
            ),
            new Paragraph("Date: ________________________"),
          ],
        },
      ],
    });

    return Packer.toBuffer(doc);
  }

  async generateInstallmentsPdf(client: any, installments: any[], quotations: any[]): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50, size: "A4" });
      const chunks: Buffer[] = [];
      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      doc.fontSize(20).font("Helvetica-Bold").text("RYNETIC SYSTEMS");
      doc
        .fontSize(9)
        .font("Helvetica")
        .fillColor("#555555")
        .text("arewealilcompany@gmail.com  |  +91 7219399721  |  Nagpur, Maharashtra");
      doc.moveDown(0.5);
      doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor("#111111").stroke();
      doc.moveDown(1);

      doc.fillColor("#111111").fontSize(15).font("Helvetica-Bold").text("BILLING & INSTALLMENTS STATEMENT");
      doc.moveDown(0.4);
      doc.fontSize(10).font("Helvetica");
      doc.text(`Client: ${client.name}${client.company ? ` (${client.company})` : ""} [${client.client_code}]`);
      doc.text(`Project Type: ${(client.project_types || []).join(", ") || "Custom"}`);
      doc.text(`Current Work Completed: ${client.work_progress}%`);
      doc.text(`Generated On: ${new Date().toLocaleString("en-IN")}`);
      doc.moveDown(1);

      const totalQuoted = quotations.reduce((sum, q) => sum + Number(q.total_amount || 0), 0);
      const advancePaidTotal = quotations.reduce(
        (sum, q) => sum + (q.advance_paid ? Number(q.advance_amount || 0) : 0),
        0
      );
      const installmentsPaid = installments
        .filter((i) => i.status === "PAID")
        .reduce((sum, i) => sum + Number(i.amount || 0), 0);
      const totalPaid = advancePaidTotal + installmentsPaid;

      doc.font("Helvetica-Bold").fontSize(11).text("SUMMARY");
      doc.font("Helvetica").fontSize(10);
      doc.text(`Total Quoted Value: ${formatINR(totalQuoted)}`);
      doc.text(`Advance Received: ${formatINR(advancePaidTotal)}`);
      doc.text(`Installments Paid: ${formatINR(installmentsPaid)}`);
      doc.font("Helvetica-Bold").text(`Total Collected: ${formatINR(totalPaid)}`);
      doc.text(`Outstanding Balance: ${formatINR(Math.max(0, totalQuoted - totalPaid))}`);
      doc.moveDown(1);

      doc.font("Helvetica-Bold").fontSize(11).text("INSTALLMENT HISTORY");
      doc.moveDown(0.4);

      if (installments.length === 0) {
        doc.font("Helvetica").fontSize(10).text("No installments recorded yet.");
      } else {
        installments.forEach((inst) => {
          doc
            .font("Helvetica-Bold")
            .fontSize(10)
            .text(
              `#${inst.installment_number} — ${inst.title}  [${inst.status}]  |  ${formatINR(inst.amount)}`
            );
          doc
            .font("Helvetica")
            .fontSize(9)
            .fillColor("#444444")
            .text(
              `Work Milestone: ${inst.work_percentage}%  |  Due: ${
                inst.due_date ? new Date(inst.due_date).toLocaleDateString("en-IN") : "N/A"
              }  |  Paid: ${
                inst.paid_at ? new Date(inst.paid_at).toLocaleDateString("en-IN") : "Not Paid"
              }${inst.payment_reference ? `  |  Ref: ${inst.payment_reference}` : ""}`
            );
          doc.fillColor("#111111");
          doc.moveDown(0.4);
        });
      }

      doc.end();
    });
  }

  async generateInstallmentsDocx(client: any, installments: any[], quotations: any[]): Promise<Buffer> {
    const totalQuoted = quotations.reduce((sum, q) => sum + Number(q.total_amount || 0), 0);
    const advancePaidTotal = quotations.reduce(
      (sum, q) => sum + (q.advance_paid ? Number(q.advance_amount || 0) : 0),
      0
    );
    const installmentsPaid = installments
      .filter((i) => i.status === "PAID")
      .reduce((sum, i) => sum + Number(i.amount || 0), 0);
    const totalPaid = advancePaidTotal + installmentsPaid;

    const rows = [
      new TableRow({
        children: [
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "#", bold: true })] })] }),
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Milestone", bold: true })] })] }),
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Work %", bold: true })] })] }),
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Amount", bold: true })] })] }),
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Status", bold: true })] })] }),
        ],
      }),
      ...installments.map(
        (inst) =>
          new TableRow({
            children: [
              new TableCell({ children: [new Paragraph(String(inst.installment_number))] }),
              new TableCell({ children: [new Paragraph(inst.title)] }),
              new TableCell({ children: [new Paragraph(`${inst.work_percentage}%`)] }),
              new TableCell({ children: [new Paragraph(formatINR(inst.amount))] }),
              new TableCell({
                children: [
                  new Paragraph(
                    `${inst.status}${inst.paid_at ? ` (${new Date(inst.paid_at).toLocaleDateString("en-IN")})` : ""}`
                  ),
                ],
              }),
            ],
          })
      ),
    ];

    const doc = new Document({
      sections: [
        {
          children: [
            new Paragraph({ text: "RYNETIC SYSTEMS", heading: HeadingLevel.HEADING_1 }),
            new Paragraph("arewealilcompany@gmail.com  |  +91 7219399721  |  Nagpur, Maharashtra"),
            new Paragraph({ text: "" }),
            new Paragraph({ text: "BILLING & INSTALLMENTS STATEMENT", heading: HeadingLevel.HEADING_2 }),
            new Paragraph(`Client: ${client.name}${client.company ? ` (${client.company})` : ""} [${client.client_code}]`),
            new Paragraph(`Work Completed: ${client.work_progress}%`),
            new Paragraph(`Total Quoted: ${formatINR(totalQuoted)}  |  Total Collected: ${formatINR(totalPaid)}  |  Balance: ${formatINR(Math.max(0, totalQuoted - totalPaid))}`),
            new Paragraph({ text: "" }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              borders: {
                top: { style: BorderStyle.SINGLE, size: 1, color: "cccccc" },
                bottom: { style: BorderStyle.SINGLE, size: 1, color: "cccccc" },
                left: { style: BorderStyle.SINGLE, size: 1, color: "cccccc" },
                right: { style: BorderStyle.SINGLE, size: 1, color: "cccccc" },
              },
              rows,
            }),
            new Paragraph({ text: "" }),
            new Paragraph({
              alignment: AlignmentType.LEFT,
              text: "Generated by Rynetic Systems Admin Ledger",
            }),
          ],
        },
      ],
    });

    return Packer.toBuffer(doc);
  }
}
