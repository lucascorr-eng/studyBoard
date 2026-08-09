"use client";

import type { ImportantDate, Priority } from "@/domain/entities";
import { ItemActions } from "./ItemActions";

const dotColors: Record<Priority, string> = { HIGH: "bg-danger", MEDIUM: "bg-warning", LOW: "bg-primary" };
const formatDate = (date: string) => `${date.slice(8, 10)}/${date.slice(5, 7)}`;

export function DatasCard({ dates, isLoading, pendingIds, onEdit, onDelete }: { dates: ImportantDate[]; isLoading: boolean; pendingIds: string[]; onEdit: (date: ImportantDate) => void; onDelete: (date: ImportantDate) => void }) {
  return (
    <div className="flex h-[200px] min-h-0 flex-col gap-[10px] rounded-lg bg-white p-4">
      <div className="flex w-full items-center justify-between"><span className="text-lg font-semibold text-text-primary">Datas Importantes</span><span className="text-xs font-semibold text-text-muted">{dates.length}</span></div>
      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
        {isLoading ? Array.from({ length: 4 }, (_, index) => <div key={index} className="h-4 animate-pulse rounded bg-background-task" />) : null}
        {!isLoading && dates.length === 0 ? <p className="py-4 text-center text-xs font-medium text-text-muted">Nenhuma data importante neste mês.</p> : null}
        {dates.map((item) => <div key={item.id} className="group flex w-full items-center gap-2">
          <span className={`h-[7px] w-[7px] shrink-0 rounded-full ${dotColors[item.priority]}`} />
          <span className="min-w-0 flex-1 truncate text-xs font-medium text-text-secondary">{item.title}</span>
          <span className="text-xs font-semibold text-text-primary">{formatDate(item.date)}</span>
          <ItemActions disabled={pendingIds.includes(item.id)} onEdit={() => onEdit(item)} onDelete={() => onDelete(item)} />
        </div>)}
      </div>
    </div>
  );
}
