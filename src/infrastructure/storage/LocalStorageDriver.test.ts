// @vitest-environment node
import { describe, expect, it } from "vitest";
import { LocalStorageDriver } from "./LocalStorageDriver";

describe("LocalStorageDriver fora do navegador", () => {
  it("não lança e informa indisponibilidade", async () => {
    const driver = new LocalStorageDriver();
    expect(await driver.getItem("key")).toBeNull();
    expect(await driver.setItem("key", "value")).toBe(false);
    expect(await driver.removeItem("key")).toBe(false);
  });
});
