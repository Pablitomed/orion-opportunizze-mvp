import { describe, expect, it } from "vitest";
import { generatePDFReport } from "./pdfGenerator";
import type { Briefing, Analysis } from "../drizzle/schema";

describe("PDF generation", () => {
  it("generates PDF successfully with valid data", async () => {
    const mockBriefing: Briefing = {
      id: 1,
      userId: 1,
      content: "Test briefing content for PDF generation with sufficient length to test wrapping and formatting",
      tier: "CONSULTANT",
      status: "completed",
      nexusScore: 85,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockAnalyses: Analysis[] = [
      {
        id: 1,
        briefingId: 1,
        expertCode: "IAR",
        content: "This is a test analysis from IAR expert with detailed recommendations and insights for the business strategy.",
        isFull: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 2,
        briefingId: 1,
        expertCode: "EED",
        content: "This is a test analysis from EED expert focusing on execution and delivery aspects of the project.",
        isFull: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    const pdfBuffer = await generatePDFReport({
      briefing: mockBriefing,
      analyses: mockAnalyses,
    });

    expect(pdfBuffer).toBeInstanceOf(Buffer);
    expect(pdfBuffer.length).toBeGreaterThan(0);
    
    // Check PDF magic bytes
    const pdfHeader = pdfBuffer.toString("utf8", 0, 4);
    expect(pdfHeader).toBe("%PDF");
  });

  it("handles empty analyses array", async () => {
    const mockBriefing: Briefing = {
      id: 2,
      userId: 1,
      content: "Test briefing with no analyses",
      tier: "PARTNER",
      status: "pending",
      nexusScore: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const pdfBuffer = await generatePDFReport({
      briefing: mockBriefing,
      analyses: [],
    });

    expect(pdfBuffer).toBeInstanceOf(Buffer);
    expect(pdfBuffer.length).toBeGreaterThan(0);
  });

  it("handles long content with multiple pages", async () => {
    const mockBriefing: Briefing = {
      id: 3,
      userId: 1,
      content: "Test briefing with very long content that should span multiple lines and test the text wrapping functionality of the PDF generator to ensure proper formatting across different page sizes and layouts.",
      tier: "PARTNER",
      status: "completed",
      nexusScore: 92,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const longContent = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. ".repeat(50);

    const mockAnalyses: Analysis[] = Array.from({ length: 8 }, (_, i) => ({
      id: i + 1,
      briefingId: 3,
      expertCode: ["IAR", "EED", "CFO", "MKTG", "TEND", "COO", "MONITOR", "NEXUS"][i] as string,
      content: longContent,
      isFull: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    const pdfBuffer = await generatePDFReport({
      briefing: mockBriefing,
      analyses: mockAnalyses,
    });

    expect(pdfBuffer).toBeInstanceOf(Buffer);
    expect(pdfBuffer.length).toBeGreaterThan(5000); // Should be substantial with multiple pages
  });
});
