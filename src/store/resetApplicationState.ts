import { initialTemporalState, useTemporalStore } from "./useTemporalStore";
import { usePlanningStore } from "./usePlanningStore";
import { useChecklistStore } from "./useChecklistStore";
import { useReportStore } from "./useReportStore";
import { usePreferencesStore } from "./usePreferencesStore";
import { useFocusStore } from "./useFocusStore";

export function resetApplicationState() {
  useTemporalStore.setState(initialTemporalState);
  usePlanningStore.setState({ loadedMonth: null, goals: [], importantDates: [], tasks: [], isLoading: false, loadError: null, taskMutationError: null, pendingIds: [] });
  useChecklistStore.setState({ loadedDate: null, items: [], isLoading: false, isCreating: false, loadError: null, mutationError: null, pendingIds: [] });
  useReportStore.setState({ snapshot: null, status: "IDLE", error: null, requestId: useReportStore.getState().requestId + 1, period: null });
  usePreferencesStore.setState({ preferences: null, status: "IDLE", error: null, initialized: false });
  useFocusStore.setState({ initialized: false, status: "IDLE", mode: "POMODORO", phase: "FOCUS", cycle: 1, snapshot: null, error: null });
}
