const dayHeaders = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

interface CalendarDay {
  day: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  dots?: string[];
}

const weeks: CalendarDay[][] = [
  [
    { day: 0, isCurrentMonth: false, isToday: false },
    { day: 1, isCurrentMonth: true, isToday: false },
    { day: 2, isCurrentMonth: true, isToday: false },
    { day: 3, isCurrentMonth: true, isToday: false },
    { day: 4, isCurrentMonth: true, isToday: false },
    { day: 5, isCurrentMonth: true, isToday: false, dots: ["bg-danger", "bg-warning", "bg-primary"] },
    { day: 6, isCurrentMonth: true, isToday: false },
  ],
  [
    { day: 7, isCurrentMonth: true, isToday: false },
    { day: 8, isCurrentMonth: true, isToday: false },
    { day: 9, isCurrentMonth: true, isToday: false },
    { day: 10, isCurrentMonth: true, isToday: false },
    { day: 11, isCurrentMonth: true, isToday: false },
    { day: 12, isCurrentMonth: true, isToday: false, dots: ["bg-success", "bg-warning"] },
    { day: 13, isCurrentMonth: true, isToday: false },
  ],
  [
    { day: 14, isCurrentMonth: true, isToday: false },
    { day: 15, isCurrentMonth: true, isToday: false },
    { day: 16, isCurrentMonth: true, isToday: true, dots: ["bg-danger"] },
    { day: 17, isCurrentMonth: true, isToday: false },
    { day: 18, isCurrentMonth: true, isToday: false },
    { day: 19, isCurrentMonth: true, isToday: false },
    { day: 20, isCurrentMonth: true, isToday: false, dots: ["bg-warning", "bg-primary"] },
  ],
  [
    { day: 21, isCurrentMonth: true, isToday: false },
    { day: 22, isCurrentMonth: true, isToday: false },
    { day: 23, isCurrentMonth: true, isToday: false },
    { day: 24, isCurrentMonth: true, isToday: false },
    { day: 25, isCurrentMonth: true, isToday: false },
    { day: 26, isCurrentMonth: true, isToday: false },
    { day: 27, isCurrentMonth: true, isToday: false },
  ],
  [
    { day: 28, isCurrentMonth: true, isToday: false },
    { day: 29, isCurrentMonth: true, isToday: false },
    { day: 30, isCurrentMonth: true, isToday: false },
    { day: 1, isCurrentMonth: false, isToday: false },
    { day: 2, isCurrentMonth: false, isToday: false },
    { day: 3, isCurrentMonth: false, isToday: false },
    { day: 4, isCurrentMonth: false, isToday: false },
  ],
];

function PlusCircleIcon() {
  return (
    <svg className="h-[15px] w-[15px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

interface CalendarCardProps {
  onAddDate: () => void;
}

export function CalendarCard({ onAddDate }: CalendarCardProps) {
  return (
    <div className="flex w-[880px] flex-col gap-3 rounded-lg bg-white p-5">
      <div className="flex w-full items-center justify-between">
        <div className="flex items-center gap-3.5">
          <span className="cursor-pointer text-xl font-bold text-text-muted">&lt;</span>
          <span className="text-xl font-bold text-text-primary">Junho 2026</span>
          <span className="cursor-pointer text-xl font-bold text-text-primary">&gt;</span>
        </div>

        <button onClick={onAddDate} className="flex items-center gap-1.5 rounded-md bg-primary px-3.5 py-2 text-base font-semibold text-white transition-colors hover:bg-primary/90">
          <PlusCircleIcon />
          Adicionar Data
        </button>
      </div>

      <div className="flex w-full gap-1">
        {dayHeaders.map((header) => (
          <div key={header} className="flex h-6 flex-1 items-center justify-center">
            <span className="text-sm font-semibold text-text-muted">{header}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-1 flex-col gap-1">
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} className="flex w-full flex-1 gap-1">
            {week.map((day, dayIndex) => (
              <div
                key={`${weekIndex}-${dayIndex}`}
                className={`flex flex-1 flex-col items-center justify-center gap-1 rounded-md ${
                  day.isToday ? "bg-primary" : ""
                } ${day.day === 0 ? "" : ""}`}
              >
                {day.day !== 0 && (
                  <>
                    <span
                      className={`text-md font-medium ${
                        day.isToday
                          ? "font-semibold text-white"
                          : day.isCurrentMonth
                            ? "text-text-secondary"
                            : "text-border-light"
                      }`}
                    >
                      {day.day}
                    </span>
                    {day.dots && (
                      <div className="flex h-1.5 items-center justify-center gap-1">
                        {day.dots.map((dot, i) => (
                          <span key={i} className={`h-[5px] w-[5px] rounded-full ${dot}`} />
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
