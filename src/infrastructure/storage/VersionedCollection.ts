import type { StorageDriver } from "./StorageDriver";
import { STORAGE_SCHEMA_VERSION } from "./storageKeys";

interface StorageEnvelope<T> { schemaVersion: number; records: T[] }

export class VersionedCollection<T> {
  constructor(private readonly driver: StorageDriver, private readonly key: string, private readonly validator: (value: unknown) => value is T, private readonly migrate?: (value: unknown) => unknown, private readonly schemaVersion = STORAGE_SCHEMA_VERSION, private readonly acceptedSchemaVersions: readonly number[] = [schemaVersion]) {}

  async read(): Promise<T[]> {
    const raw = await this.driver.getItem(this.key);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw) as Partial<StorageEnvelope<unknown>>;
      if (!this.acceptedSchemaVersions.includes(Number(parsed.schemaVersion)) || !Array.isArray(parsed.records)) return [];
      const records = this.migrate ? parsed.records.map(this.migrate) : parsed.records;
      if (!records.every(this.validator)) return [];
      if (parsed.schemaVersion !== this.schemaVersion || (this.migrate && JSON.stringify(records) !== JSON.stringify(parsed.records))) await this.write(records as T[]);
      return records as T[];
    } catch { return []; }
  }

  async write(records: T[]): Promise<void> {
    const envelope: StorageEnvelope<T> = { schemaVersion: this.schemaVersion, records };
    const written = await this.driver.setItem(this.key, JSON.stringify(envelope));
    if (!written) throw new Error(`Não foi possível persistir ${this.key}`);
  }
}
