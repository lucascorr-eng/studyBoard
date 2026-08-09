import { describe, expect, it, vi } from "vitest";
import type { FocusSessionRepository } from "@/application/repositories";
import { ReportService } from "./ReportService";

describe("ReportService", () => {
  it("consulta uma janela segura e entrega um snapshot coerente", async () => {
    const repository = { listByPeriod: vi.fn().mockResolvedValue([]) } as unknown as FocusSessionRepository;
    const result = await new ReportService(repository, "user").load("2026-08", "2026-08-02", "2026-08-09");
    expect(repository.listByPeriod).toHaveBeenCalledWith("user", "2026-06-30T00:00:00.000Z", "2026-09-02T00:00:00.000Z");
    expect(result.month).toBe("2026-08");
    expect(result.dailyTotals).toHaveLength(31);
  });
});
