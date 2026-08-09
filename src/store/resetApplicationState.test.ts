// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { resetApplicationState } from "./resetApplicationState";
import { usePlanningStore } from "./usePlanningStore";
import { usePreferencesStore } from "./usePreferencesStore";

describe("resetApplicationState", () => {
  beforeEach(() => localStorage.clear());
  it("clears memory without changing preserved local data", () => {
    localStorage.setItem("study-board:v1:tasks", "preserved");
    usePlanningStore.setState({ loadedMonth: "2026-08", tasks: [{ id: "task", userId: "local-user" }] as never });
    usePreferencesStore.setState({ initialized: true, status: "READY" });
    resetApplicationState();
    expect(usePlanningStore.getState().tasks).toEqual([]); expect(usePlanningStore.getState().loadedMonth).toBeNull(); expect(usePreferencesStore.getState().initialized).toBe(false);
    expect(localStorage.getItem("study-board:v1:tasks")).toBe("preserved");
  });
});
