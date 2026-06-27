import { TaskCard } from "./TaskCard";

interface KanbanColumnProps {
  title: string;
  tasks: { title: string; description?: string }[];
  dotColor: string;
}

export function KanbanColumn({ title, tasks, dotColor }: KanbanColumnProps) {
  return (
    <div className="flex flex-1 flex-col gap-[10px] rounded-lg border border-border bg-white p-3">
      <div className="flex items-center gap-md">
        <span className={`h-2 w-2 rounded-sm ${dotColor}`} />
        <span className="text-md font-semibold text-text-primary">{title}</span>
        <span className="text-sm font-semibold text-text-muted">{tasks.length}</span>
      </div>

      {tasks.map((task, index) => (
        <TaskCard key={index} title={task.title} description={task.description} />
      ))}
    </div>
  );
}
