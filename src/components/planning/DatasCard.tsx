interface DateItem {
  label: string;
  date: string;
  dotColor: string;
}

const dates: DateItem[] = [
  { label: "Prova de Cálculo", date: "20/06", dotColor: "bg-danger" },
  { label: "Entrega Projeto POO", date: "25/06", dotColor: "bg-warning" },
  { label: "Lista de Física", date: "28/06", dotColor: "bg-primary" },
  { label: "Prova de Geometria", date: "30/06", dotColor: "bg-success" },
];

export function DatasCard() {
  return (
    <div className="flex h-[200px] flex-col gap-[10px] rounded-lg bg-white p-4">
      <div className="flex w-full items-center justify-between">
        <span className="text-lg font-semibold text-text-primary">Datas Importantes</span>
        <span className="text-xs font-semibold text-text-muted">{dates.length}</span>
      </div>

      {dates.map((item, index) => (
        <div key={index} className="flex w-full items-center gap-2">
          <span className={`h-[7px] w-[7px] shrink-0 rounded-full ${item.dotColor}`} />
          <span className="flex-1 text-xs font-medium text-text-secondary truncate">
            {item.label}
          </span>
          <span className="text-xs font-semibold text-text-primary">{item.date}</span>
        </div>
      ))}
    </div>
  );
}
