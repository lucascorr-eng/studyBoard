interface TaskItem {
  title: string;
  date: string;
  week: string;
  priorityBar: string;
  statusBg: string;
  statusText: string;
  statusLabel: string;
}

const tasks: TaskItem[] = [
  { title: "Prova de Cálculo", date: "20/06", week: "Sem 3", priorityBar: "bg-danger", statusBg: "bg-red-50", statusText: "text-danger", statusLabel: "Pendente" },
  { title: "Entrega Projeto POO", date: "25/06", week: "Sem 4", priorityBar: "bg-warning", statusBg: "bg-amber-50", statusText: "text-warning", statusLabel: "Executando" },
  { title: "Lista de Física", date: "28/06", week: "Sem 4", priorityBar: "bg-primary", statusBg: "bg-blue-50", statusText: "text-primary", statusLabel: "Executando" },
  { title: "Prova de Geometria", date: "30/06", week: "Sem 5", priorityBar: "bg-danger", statusBg: "bg-red-50", statusText: "text-danger", statusLabel: "Pendente" },
  { title: "Trabalho Química", date: "05/07", week: "Sem 5", priorityBar: "bg-warning", statusBg: "bg-green-50", statusText: "text-success", statusLabel: "Completo" },
  { title: "Apresentação História", date: "08/07", week: "Sem 6", priorityBar: "bg-primary", statusBg: "bg-blue-50", statusText: "text-primary", statusLabel: "Executando" },
  { title: "Entrega Relatório", date: "12/07", week: "Sem 6", priorityBar: "bg-warning", statusBg: "bg-green-50", statusText: "text-success", statusLabel: "Completo" },
  { title: "Prova de Ingles", date: "15/07", week: "Sem 7", priorityBar: "bg-danger", statusBg: "bg-red-50", statusText: "text-danger", statusLabel: "Pendente" },
];

function PlusCircleIcon() {
  return (
    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

interface TasksTableProps {
  onAddTask: () => void;
}

export function TasksTable({ onAddTask }: TasksTableProps) {
  return (
    <div className="flex flex-1 flex-col gap-2 rounded-lg bg-white p-4 pt-5">
      <div className="flex w-full items-center justify-between">
        <span className="text-lg font-semibold text-text-primary">Tarefas do Mês</span>
        <button onClick={onAddTask} className="flex items-center gap-1.5 rounded-md bg-primary px-[10px] py-1.5 text-xs font-semibold text-white transition-colors hover:bg-primary/90">
          <PlusCircleIcon />
          Adicionar Tarefa
        </button>
      </div>

      <div className="h-4" />

      <div className="grid w-full grid-cols-3 gap-[10px]">
        {tasks.map((task, index) => (
          <div
            key={index}
            className="flex flex-1 items-center gap-1.5 rounded-md border border-border bg-background-task px-[10px] py-2"
          >
            <span className={`h-5 w-[3px] shrink-0 rounded-sm ${task.priorityBar}`} />
            <span className="flex-1 truncate text-xs font-semibold text-text-primary">
              {task.title}
            </span>
            <span className="text-xs font-medium text-text-description">{task.date}</span>
            <span
              className={`rounded-sm px-1.5 py-0.5 text-[10px] font-semibold ${task.statusBg} ${task.statusText}`}
            >
              {task.statusLabel}
            </span>
            <span className="text-xs font-medium text-text-muted">{task.week}</span>
          </div>
        ))}
      </div>

      <div className="flex w-full items-center gap-4 px-1">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-danger" />
          <span className="text-xs font-medium text-text-description">Alta</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-warning" />
          <span className="text-xs font-medium text-text-description">Média</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-primary" />
          <span className="text-xs font-medium text-text-description">Baixa</span>
        </div>
      </div>
    </div>
  );
}
