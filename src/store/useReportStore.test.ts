import { describe, expect, it } from "vitest";
import { createStore } from "zustand/vanilla";
import type { ReportOperations } from "@/application/services/ReportService";
import { buildReportSnapshot } from "@/domain/reporting";
import { createReportStore, type ReportStore } from "./useReportStore";

describe("useReportStore", () => {
  it("ignora resposta atrasada após troca de período", async () => {
    const resolvers: Array<(value: ReturnType<typeof buildReportSnapshot>) => void> = [];
    const service: ReportOperations = { load: (month, week, date) => new Promise((resolve) => resolvers.push(resolve)) };
    const store = createStore<ReportStore>(createReportStore(service));
    const first = store.getState().load("2026-07", "2026-07-05", "2026-07-05");
    const second = store.getState().load("2026-08", "2026-08-02", "2026-08-02");
    resolvers[1](buildReportSnapshot([], "2026-08", "2026-08-02", "2026-08-02"));
    await second;
    resolvers[0](buildReportSnapshot([], "2026-07", "2026-07-05", "2026-07-05"));
    await first;
    expect(store.getState().snapshot?.month).toBe("2026-08");
  });

  it("expõe erro e permite retry do snapshot completo", async () => {
    let attempts = 0;
    const service: ReportOperations = { load: async (month, week, date) => { attempts += 1; if (attempts === 1) throw new Error("offline"); return buildReportSnapshot([], month, week, date); } };
    const store = createStore<ReportStore>(createReportStore(service));
    await store.getState().load("2026-08", "2026-08-02", "2026-08-02");
    expect(store.getState().status).toBe("ERROR");
    await store.getState().retry();
    expect(store.getState().status).toBe("EMPTY");
  });
});
