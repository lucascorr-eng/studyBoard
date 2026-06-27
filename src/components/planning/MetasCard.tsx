function CheckIcon() {
  return (
    <svg className="h-[10px] w-[10px] text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

interface MetaItem {
  label: string;
  done: boolean;
}

const metas: MetaItem[] = [
  { label: "Estudar para as provas finais", done: false },
  { label: "Completar projeto de POO", done: true },
  { label: "Ler 2 livros do semestre", done: false },
  { label: "Revisar todo o conteúdo", done: false },
];

export function MetasCard() {
  return (
    <div className="flex flex-1 flex-col gap-[10px] rounded-lg bg-white p-4">
      <div className="flex w-full items-center justify-between">
        <span className="text-lg font-semibold text-text-primary">Metas do Mês</span>
        <span className="text-xs font-semibold text-text-muted">{metas.length}</span>
      </div>

      {metas.map((meta, index) => (
        <div key={index} className="flex w-full items-center gap-2">
          {meta.done ? (
            <div className="flex h-4 w-4 items-center justify-center rounded-sm border-2 border-success">
              <CheckIcon />
            </div>
          ) : (
            <div className="h-4 w-4 rounded-sm border-2 border-border-light bg-white" />
          )}
          <span
            className={`text-xs ${
              meta.done ? "font-normal text-text-muted" : "font-medium text-text-primary"
            }`}
          >
            {meta.label}
          </span>
        </div>
      ))}

      <div className="flex w-full items-center gap-1.5 rounded-md border border-border bg-background-task px-[10px] py-2">
        <input
          type="text"
          placeholder="Adicionar meta"
          className="flex-1 bg-transparent text-xs font-medium text-text-muted outline-none placeholder:text-text-muted"
        />
        <svg className="h-3.5 w-3.5 shrink-0 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
    </div>
  );
}
