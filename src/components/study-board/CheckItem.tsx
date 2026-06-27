interface CheckItemProps {
  label: string;
  done: boolean;
}

function CheckIcon() {
  return (
    <svg className="h-3 w-3 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

export function CheckItem({ label, done }: CheckItemProps) {
  return (
    <div className="flex w-full items-center gap-lg">
      {done ? (
        <div className="flex h-[18px] w-[18px] items-center justify-center rounded-sm border-2 border-success">
          <CheckIcon />
        </div>
      ) : (
        <div className="h-[18px] w-[18px] rounded-sm border-2 border-border-light bg-white" />
      )}

      <span
        className={`text-base ${
          done ? "font-normal text-text-muted" : "font-normal text-text-primary"
        }`}
      >
        {label}
      </span>
    </div>
  );
}
