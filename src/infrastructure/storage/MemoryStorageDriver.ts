import type { StorageDriver } from "./StorageDriver";

export class MemoryStorageDriver implements StorageDriver {
  private readonly values = new Map<string, string>();
  async getItem(key: string): Promise<string | null> { return this.values.get(key) ?? null; }
  async setItem(key: string, value: string): Promise<boolean> { this.values.set(key, value); return true; }
  async removeItem(key: string): Promise<boolean> { this.values.delete(key); return true; }
  async listKeys(): Promise<string[]> { return [...this.values.keys()]; }
  seed(key: string, value: string): void { this.values.set(key, value); }
}
