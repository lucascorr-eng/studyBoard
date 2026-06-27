function TrophyIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 3h14v4a7 7 0 11-14 0V3zm7 11v4m-4 4h8" />
    </svg>
  );
}

function FlameIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z" />
    </svg>
  );
}

function TargetIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 2a10 10 0 100 20 10 10 0 000-20zm0 6a4 4 0 100 8 4 4 0 000-8z" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  );
}

const insights = [
  {
    icon: TrophyIcon,
    iconClass: "text-warning",
    label: "Melhor Dia",
    value: "Quarta-feira",
    detail: "6h de foco",
    detailClass: "text-accent-alt",
  },
  {
    icon: "timer",
    iconClass: "text-primary",
    label: "Média Diária",
    value: "2h 40min/dia",
  },
  {
    icon: "calendar",
    iconClass: "text-success",
    label: "Total no Mês",
    value: "80h em Junho",
  },
  {
    icon: FlameIcon,
    iconClass: "text-danger",
    label: "Maior Streak",
    value: "12 dias seguidos",
  },
  {
    icon: TargetIcon,
    iconClass: "text-accent-alt",
    label: "Meta de Foco",
    value: "25/30 dias batidos",
  },
];

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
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

function resolveIcon(icon: string | typeof TrophyIcon, className: string) {
  if (typeof icon === "string") {
    if (icon === "timer") return <TimerIcon className={className} />;
    if (icon === "calendar") return <CalendarIcon className={className} />;
    return null;
  }
  const Icon = icon;
  return <Icon className={className} />;
}

export function InsightsCard() {
  return (
    <div className="flex w-[320px] flex-col gap-4 rounded-lg bg-white p-5">
      <span className="text-base font-semibold text-text-primary">
        Insights
      </span>

      {insights.map((item, index) => (
        <div key={index}>
          <div className="flex items-center gap-3">
            {resolveIcon(item.icon, `h-4 w-4 ${item.iconClass}`)}
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-medium text-text-muted">
                {item.label}
              </span>
              <span className="text-xs font-semibold text-text-primary">
                {item.value}
              </span>
              {item.detail && (
                <span className={`text-xs font-medium ${item.detailClass}`}>
                  {item.detail}
                </span>
              )}
            </div>
          </div>
          {index < insights.length - 1 && (
            <div className="mt-4 h-px w-full bg-border-light" />
          )}
        </div>
      ))}
    </div>
  );
}
