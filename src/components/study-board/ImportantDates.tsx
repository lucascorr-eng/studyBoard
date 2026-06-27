const dates = [
  { label: "Prova de Cálculo", date: "20/06", dotColor: "bg-danger" },
  { label: "Entrega Projeto POO", date: "25/06", dotColor: "bg-warning" },
  { label: "Lista de Física", date: "28/06", dotColor: "bg-primary" },
  { label: "Prova de Geometria", date: "30/06", dotColor: "bg-success" },
];

function CalendarIcon() {
  return (
    <svg className="h-3.5 w-3.5 text-text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );
}

export function ImportantDates() {
  return (
    <div className="flex w-[200px] flex-col gap-1.5 px-0 py-0 pb-2">
      <div className="flex w-full items-center gap-1.5">
        <CalendarIcon />
        <span className="text-sm font-semibold text-text-primary">Datas Importantes</span>
      </div>

      {dates.map((item, index) => (
        <div key={index} className="flex w-full items-center gap-1.5">
          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${item.dotColor}`} />
          <span className="flex-1 text-xs font-medium text-text-secondary truncate">
            {item.label}
          </span>
          <span className="text-xs font-semibold text-text-primary">{item.date}</span>
        </div>
      ))}
    </div>
  );
}
