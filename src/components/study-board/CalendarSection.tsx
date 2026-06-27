const dayHeaders = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

const weeks = [
  [
    { day: 31, isCurrentMonth: false, isToday: false },
    { day: 1, isCurrentMonth: true, isToday: false },
    { day: 2, isCurrentMonth: true, isToday: false },
    { day: 3, isCurrentMonth: true, isToday: false },
    { day: 4, isCurrentMonth: true, isToday: false },
    { day: 5, isCurrentMonth: true, isToday: false },
    { day: 6, isCurrentMonth: true, isToday: false },
  ],
  [
    { day: 7, isCurrentMonth: true, isToday: false },
    { day: 8, isCurrentMonth: true, isToday: false },
    { day: 9, isCurrentMonth: true, isToday: false },
    { day: 10, isCurrentMonth: true, isToday: false },
    { day: 11, isCurrentMonth: true, isToday: false },
    { day: 12, isCurrentMonth: true, isToday: false },
    { day: 13, isCurrentMonth: true, isToday: false },
  ],
  [
    { day: 14, isCurrentMonth: true, isToday: false },
    { day: 15, isCurrentMonth: true, isToday: false },
    { day: 16, isCurrentMonth: true, isToday: true },
    { day: 17, isCurrentMonth: true, isToday: false },
    { day: 18, isCurrentMonth: true, isToday: false },
    { day: 19, isCurrentMonth: true, isToday: false },
    { day: 20, isCurrentMonth: true, isToday: false },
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

export function CalendarSection() {
  return (
    <div className="flex w-[280px] flex-col gap-2 rounded-lg bg-white p-3">
      <div className="flex w-full items-center justify-between">
        <span className="text-md font-semibold text-text-primary">Junho 2026</span>
        <div className="flex items-center gap-2">
          <span className="text-md font-semibold text-border-light cursor-pointer select-none">&lt;</span>
          <span className="text-md font-semibold text-text-primary cursor-pointer select-none">&gt;</span>
        </div>
      </div>

      <div className="flex w-full gap-1">
        {dayHeaders.map((header) => (
          <div
            key={header}
            className="flex h-6 flex-1 items-center justify-center"
          >
            <span className="text-xs font-semibold text-text-muted">{header}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-1">
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} className="flex w-full gap-1">
            {week.map((day, dayIndex) => (
              <div
                key={`${weekIndex}-${dayIndex}`}
                className={`flex h-6 flex-1 items-center justify-center rounded-sm ${
                  day.isToday
                    ? "bg-primary"
                    : ""
                }`}
              >
                <span
                  className={`text-sm font-medium ${
                    day.isToday
                      ? "font-semibold text-white"
                      : day.isCurrentMonth
                        ? "text-text-secondary"
                        : "text-border-light"
                  }`}
                >
                  {day.day}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
