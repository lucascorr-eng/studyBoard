export const STORAGE_SCHEMA_VERSION = 1;
export const STORAGE_KEYS = {
  users: "study-board:v1:users",
  userPreferences: "study-board:v1:user-preferences",
  monthlyGoals: "study-board:v1:monthly-goals",
  importantDates: "study-board:v1:important-dates",
  tasks: "study-board:v1:tasks",
  dailyChecklist: "study-board:v1:daily-checklist",
  focusSessions: "study-board:v1:focus-sessions",
  focusTimerSnapshot: "study-board:v1:focus-timer-snapshot",
} as const;

export const LEGACY_TASKS_STORAGE_KEY = "study-board:tasks";
