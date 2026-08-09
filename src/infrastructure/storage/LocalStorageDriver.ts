import type { StorageDriver } from "./StorageDriver";

export class LocalStorageDriver implements StorageDriver {
  async getItem(key: string): Promise<string | null> {
    if (typeof window === "undefined") return null;
    try { return window.localStorage.getItem(key); } catch { return null; }
  }
  async setItem(key: string, value: string): Promise<boolean> {
    if (typeof window === "undefined") return false;
    try { window.localStorage.setItem(key, value); return true; } catch { return false; }
  }
  async removeItem(key: string): Promise<boolean> {
    if (typeof window === "undefined") return false;
    try { window.localStorage.removeItem(key); return true; } catch { return false; }
  }
}
