import { KanbanColumn } from "./KanbanColumn";

const columns = [
  {
    title: "Pendentes",
    dotColor: "bg-warning",
    tasks: [
      { title: "Revisar Algebra Linear", description: "Capitulos 4 e 5" },
      { title: "Exercicios de Calculo", description: "Lista 7 - Integrais" },
      { title: "Resumo de Quimica", description: "Organica - Funcoes" },
    ],
  },
  {
    title: "Executando",
    dotColor: "bg-primary",
    tasks: [
      { title: "Projeto de POO", description: "Implementar classes" },
      { title: "Estudo de Ingles", description: "Vocabulary - Chapter 5" },
    ],
  },
  {
    title: "Completo",
    dotColor: "bg-success",
    tasks: [
      { title: "Fisica - Ondulatoria", description: "Exercicios concluidos" },
      { title: "Leitura: O Alquimista", description: "Capitulos 1-5" },
      { title: "Geometria Analitica", description: "Vetores no R3" },
    ],
  },
];

function PlusCircleIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

interface KanbanBoardProps {
  onAddTask?: () => void;
}

export function KanbanBoard({ onAddTask }: KanbanBoardProps) {
  return (
    <div className="flex flex-1 flex-col gap-4 rounded-lg bg-white p-4">
      <div className="flex items-center justify-between px-1.5">
        <h2 className="text-xl font-semibold text-text-primary">Quadro Semanal</h2>

        <button onClick={onAddTask} className="flex items-center gap-1.5 rounded-[10px] bg-primary px-4 py-2 text-base font-semibold text-white transition-colors hover:bg-primary/90">
          <PlusCircleIcon />
          Nova Tarefa
        </button>
      </div>

      <div className="flex flex-1 gap-4 px-4 pb-4">
        {columns.map((column) => (
          <KanbanColumn
            key={column.title}
            title={column.title}
            tasks={column.tasks}
            dotColor={column.dotColor}
          />
        ))}
      </div>
    </div>
  );
}
