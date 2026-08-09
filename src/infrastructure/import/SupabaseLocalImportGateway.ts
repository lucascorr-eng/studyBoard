import type { SupabaseClient } from "@supabase/supabase-js";
import type { ImportBatchResult, LocalImportPlan } from "@/application/import/types";

export class SupabaseLocalImportGateway {
  constructor(private readonly client: SupabaseClient) {}
  async importBatch(plan: LocalImportPlan, entries: LocalImportPlan["entries"]): Promise<ImportBatchResult[]> {
    const { data, error } = await this.client.rpc("import_local_batch", {
      p_inventory_hash: plan.inventoryHash,
      p_records: entries.map(({ collection, sourceId, fingerprint, targetId, entity }) => ({ collection, source_id: sourceId, source_fingerprint: fingerprint, target_id: targetId, payload: entity })),
    });
    if (error) throw new Error("Não foi possível importar este lote. Verifique a conexão e tente novamente.");
    if (!Array.isArray(data)) throw new Error("O servidor retornou um resultado de importação inválido.");
    return data as ImportBatchResult[];
  }
  async finalize(inventoryHash: string, status: "COMPLETED" | "PARTIALLY_FAILED"): Promise<void> {
    const { error } = await this.client.rpc("finalize_local_import_run", { p_inventory_hash: inventoryHash, p_status: status });
    if (error) throw new Error("Não foi possível confirmar o resultado da importação.");
  }
}
