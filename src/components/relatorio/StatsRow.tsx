function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );
}

function TrendingUpIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
    </svg>
  );
}

function TimerIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

const cards = [
  {
    icon: CalendarIcon,
    iconColor: "text-primary",
    label: "Foco Mensal",
    value: "80h",
    period: "Junho 2026",
    trend: "+12% vs. mês passado",
    trendColor: "text-success",
  },
  {
    icon: TrendingUpIcon,
    iconColor: "text-warning",
    label: "Foco Semanal",
    value: "18h",
    period: "Semana 16 - 22 Jun",
    trend: "+5% vs. semana anterior",
    trendColor: "text-success",
  },
  {
    icon: TimerIcon,
    iconColor: "text-accent-alt",
    label: "Foco Diário",
    value: "2h 30min",
    period: "Hoje, 18 Jun 2026",
    trend: "62% da meta de 4h",
    trendColor: "text-warning",
  },
];

export function StatsRow() {
  return (
    <div className="flex w-full gap-6">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <div
            key={index}
            className="flex flex-1 flex-col gap-2 rounded-lg bg-white p-5"
          >
            <div className="flex w-full items-center justify-between">
              <Icon className={`h-4 w-4 ${card.iconColor}`} />
              <span className="text-xs font-semibold text-text-muted">
                {card.label}
              </span>
            </div>
            <span className="text-4xl font-bold text-text-primary">
              {card.value}
            </span>
            <span className="text-xs font-medium text-text-muted">
              {card.period}
            </span>
            <span className={`text-xs font-semibold ${card.trendColor}`}>
              {card.trend}
            </span>
          </div>
        );
      })}
    </div>
  );
}
