import { ImportantDates } from "./ImportantDates";

const taskColumns = [
  [
    { label: "Finalizar projeto POO", priorityColor: "bg-danger" },
    { label: "Estudar Cap 7 - Cálculo", priorityColor: "bg-warning" },
    { label: "Relatório de Física", priorityColor: "bg-warning" },
    { label: "Resumo de História", priorityColor: "bg-primary" },
    { label: "Revisão de Geometria", priorityColor: "bg-primary" },
  ],
  [
    { label: "Finalizar projeto POO", priorityColor: "bg-danger" },
    { label: "Estudar Cap 7 - Cálculo", priorityColor: "bg-warning" },
    { label: "Relatório de Física", priorityColor: "bg-warning" },
    { label: "Resumo de História", priorityColor: "bg-primary" },
    { label: "Revisão de Geometria", priorityColor: "bg-primary" },
  ],
  [
    { label: "Finalizar projeto POO", priorityColor: "bg-danger" },
    { label: "Estudar Cap 7 - Cálculo", priorityColor: "bg-warning" },
    { label: "Relatório de Física", priorityColor: "bg-warning" },
    { label: "Resumo de História", priorityColor: "bg-primary" },
    { label: "Revisão de Geometria", priorityColor: "bg-primary" },
  ],
  [
    { label: "Finalizar projeto POO", priorityColor: "bg-danger" },
    { label: "Estudar Cap 7 - Cálculo", priorityColor: "bg-warning" },
    { label: "Relatório de Física", priorityColor: "bg-warning" },
    { label: "Resumo de História", priorityColor: "bg-primary" },
    { label: "Revisão de Geometria", priorityColor: "bg-primary" },
  ],
];

function TaskColumn({
  tasks,
}: {
  tasks: { label: string; priorityColor: string }[];
}) {
  return (
    <div className="flex w-[200px] flex-col gap-[5px] px-1 py-1">
      {tasks.map((task, index) => (
        <div key={index} className="flex w-full items-center gap-1.5">
          <span className={`h-[22px] w-[3px] shrink-0 rounded-sm ${task.priorityColor}`} />
          <span className="text-sm font-semibold text-text-primary truncate">{task.label}</span>
        </div>
      ))}
    </div>
  );
}

export function MonthlyTasks() {
  return (
    <div className="flex flex-1 flex-col gap-2 rounded-lg bg-white p-3">
      <div className="flex w-full items-center gap-4">
        <span className="text-md font-semibold text-text-primary">Tarefas do Mês</span>
        <span className="text-xs font-medium text-text-muted">8 restantes</span>
      </div>

      <div className="flex h-full w-full flex-1 gap-4">
        {taskColumns.map((column, index) => (
          <div key={index} className="flex items-stretch gap-4">
            <TaskColumn tasks={column} />
            {index < taskColumns.length - 1 && (
              <div className="w-px bg-border-light" />
            )}
          </div>
        ))}

        <ImportantDates />
      </div>

      <div className="flex items-center gap-4 py-1">
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-[3px] rounded-sm bg-danger" />
          <span className="text-xs text-text-muted">Alta</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-[3px] rounded-sm bg-warning" />
          <span className="text-xs text-text-muted">Média</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-[3px] rounded-sm bg-primary" />
          <span className="text-xs text-text-muted">Baixa</span>
        </div>
      </div>
    </div>
  );
}
