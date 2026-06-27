import { CheckItem } from "./CheckItem";

const items = [
  { label: "Revisar resumo de Calculo", done: true },
  { label: "Fazer 5 exercicios de Fisica", done: true },
  { label: "Estudar Quimica Organica", done: false },
  { label: "Praticar listening Ingles", done: false },
  { label: "Ler sobre Estruturas de Dados", done: false },
  { label: "Revisar anotacoes de aula", done: false },
];

function PlusCircleIcon() {
  return (
    <svg className="h-4 w-4 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

export function DailyChecklist() {
  const doneCount = items.filter((item) => item.done).length;
  const totalCount = items.length;
  const progressPercent = (doneCount / totalCount) * 100;

  return (
    <div className="flex w-[280px] flex-col gap-3 rounded-lg bg-white p-4">
      <div className="flex flex-col gap-1">
        <h3 className="text-lg font-semibold text-text-primary">Checklist Diário</h3>
        <span className="text-xs font-medium text-text-muted">16 de Junho</span>
      </div>

      <div className="flex w-full items-center gap-2">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <span className="text-xs font-semibold text-text-description">
          {doneCount}/{totalCount}
        </span>
      </div>

      {items.map((item, index) => (
        <CheckItem key={index} label={item.label} done={item.done} />
      ))}

      <div className="flex w-full flex-1" />

      <div className="flex w-full items-center justify-between rounded-md border border-border px-lg py-sm">
        <input
          type="text"
          placeholder="Adicione uma nova tarefa"
          className="w-full bg-transparent text-base font-medium text-text-muted outline-none placeholder:text-text-muted"
        />
        <PlusCircleIcon />
      </div>
    </div>
  );
}
