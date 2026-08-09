import type { UserPreferencesRepository } from "@/application/repositories";
import { isIANATimeZone, isUserPreferences, type ThemePreference, type UserPreferences } from "@/domain/entities";
import type { Clock } from "@/domain/factories";
import type { EntityId } from "@/domain/types";

export interface PreferencesInput { displayName: string; theme: ThemePreference; dailyFocusGoalMinutes: number; pomodoroWorkMinutes: number; pomodoroShortBreakMinutes: number; pomodoroLongBreakMinutes: number; pomodoroLongBreakEvery: number; timeZone: string }
export interface PreferencesOperations { load(timeZone: string): Promise<UserPreferences>; save(input: PreferencesInput): Promise<UserPreferences> }

export class PreferencesService implements PreferencesOperations {
  constructor(private readonly repository: UserPreferencesRepository, private readonly clock: Clock, private readonly userId: EntityId, private readonly defaultDisplayName = "Estudante") {}
  defaults(timeZone: string): UserPreferences {
    const safeZone = isIANATimeZone(timeZone) ? timeZone : "UTC";
    return { userId: this.userId, displayName: this.defaultDisplayName, theme: "SYSTEM", dailyFocusGoalMinutes: 120, pomodoroWorkMinutes: 25, pomodoroShortBreakMinutes: 5, pomodoroLongBreakMinutes: 15, pomodoroLongBreakEvery: 4, timeZone: safeZone, updatedAt: this.clock.now() };
  }
  async load(timeZone: string) { return await this.repository.getByUserId(this.userId) ?? this.defaults(timeZone); }
  async save(input: PreferencesInput) {
    const preferences = { ...input, displayName: input.displayName.trim(), userId: this.userId, updatedAt: this.clock.now() };
    if (!isUserPreferences(preferences)) throw new Error("Revise os campos destacados e tente novamente.");
    await this.repository.save(preferences);
    return await this.repository.getByUserId(this.userId) ?? preferences;
  }
}
