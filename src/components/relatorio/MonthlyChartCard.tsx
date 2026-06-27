export function MonthlyChartCard() {
  const chartDays = [
    { day: 1, hours: 3, color: "bg-primary" },
    { day: 2, hours: 5, color: "bg-primary" },
    { day: 3, hours: 4, color: "bg-primary" },
    { day: 4, hours: 2, color: "bg-primary" },
    { day: 5, hours: 0, color: "bg-transparent" },
    { day: 6, hours: 1, color: "bg-accent" },
    { day: 7, hours: 6, color: "bg-accent" },
    { day: 8, hours: 4, color: "bg-primary" },
    { day: 9, hours: 6, color: "bg-primary" },
    { day: 10, hours: 5, color: "bg-primary" },
    { day: 11, hours: 3, color: "bg-primary" },
    { day: 12, hours: 2, color: "bg-primary" },
    { day: 13, hours: 0, color: "bg-transparent" },
    { day: 14, hours: 4, color: "bg-accent" },
    { day: 15, hours: 2, color: "bg-primary" },
    { day: 16, hours: 5, color: "bg-primary" },
    { day: 17, hours: 4, color: "bg-primary" },
    { day: 18, hours: 6, color: "bg-primary" },
    { day: 19, hours: 1, color: "bg-primary" },
    { day: 20, hours: 3, color: "bg-accent" },
    { day: 21, hours: 5, color: "bg-accent" },
    { day: 22, hours: 6, color: "bg-primary" },
    { day: 23, hours: 7, color: "bg-primary" },
    { day: 24, hours: 4, color: "bg-primary" },
    { day: 25, hours: 5, color: "bg-primary" },
    { day: 26, hours: 2, color: "bg-primary" },
    { day: 27, hours: 5, color: "bg-accent" },
    { day: 28, hours: 4, color: "bg-accent" },
    { day: 29, hours: 3, color: "bg-primary" },
    { day: 30, hours: 2, color: "bg-primary" },
  ];

  const weekLabels = ["Sem 1", "Sem 2", "Sem 3", "Sem 4", "Sem 5"];

  return (
    <div className="flex h-full flex-col rounded-lg bg-white p-5">
      <div className="flex w-full items-center justify-between">
        <span className="cursor-pointer text-base font-semibold text-text-muted">&lt;</span>
        <span className="text-base font-semibold text-text-primary">
          Visão Mensal · Junho 2026
        </span>
        <span className="cursor-pointer text-base font-semibold text-text-primary">&gt;</span>
      </div>

      <div className="h-2" />

      <div className="flex flex-1 gap-0.5">
        {chartDays.map((day) => (
          <div
            key={day.day}
            className="flex flex-1 flex-col items-center justify-end gap-0.5"
          >
            <span className="text-[8px] font-semibold text-text-muted">
              {day.hours > 0 ? `${day.hours}h` : ""}
            </span>
            <div
              className={`w-3 rounded-sm ${day.color}`}
              style={{ height: day.hours > 0 ? `${day.hours * 48}px` : "0px" }}
            />
          </div>
        ))}
      </div>

      <div className="h-1" />

      <div className="flex w-full gap-0.5">
        {chartDays.map((day) => (
          <div key={day.day} className="flex flex-1 items-center justify-center">
            <span className="text-[8px] font-medium text-text-muted">
              {day.day}
            </span>
          </div>
        ))}
      </div>

      <div className="h-1" />

      <div className="flex w-full items-center gap-1">
        {weekLabels.map((label, index) => (
          <div
            key={index}
            className="flex flex-1 items-center gap-1.5"
          >
            <div className="h-px flex-1 bg-border-light" />
            <span className="text-[9px] font-semibold text-text-muted">
              {label}
            </span>
            <div className="h-px flex-1 bg-border-light" />
          </div>
        ))}
      </div>
    </div>
  );
}
