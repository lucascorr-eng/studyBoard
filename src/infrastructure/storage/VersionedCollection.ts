import type { StorageDriver } from "./StorageDriver";
import { STORAGE_SCHEMA_VERSION } from "./storageKeys";

interface StorageEnvelope<T> { schemaVersion: number; records: T[] }

export class VersionedCollection<T> {
  constructor(private readonly driver: StorageDriver, private readonly key: string, private readonly validator: (value: unknown) => value is T) {}

  async read(): Promise<T[]> {
    const raw = await this.driver.getItem(this.key);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw) as Partial<StorageEnvelope<unknown>>;
      if (parsed.schemaVersion !== STORAGE_SCHEMA_VERSION || !Array.isArray(parsed.records) || !parsed.records.every(this.validator)) return [];
      return parsed.records;
    } catch { return []; }
  }

  async write(records: T[]): Promise<void> {
    const envelope: StorageEnvelope<T> = { schemaVersion: STORAGE_SCHEMA_VERSION, records };
    const written = await this.driver.setItem(this.key, JSON.stringify(envelope));
    if (!written) throw new Error(`Não foi possível persistir ${this.key}`);
  }
}
