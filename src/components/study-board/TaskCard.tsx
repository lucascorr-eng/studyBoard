interface TaskCardProps {
  title: string;
  description?: string;
}

export function TaskCard({ title, description }: TaskCardProps) {
  return (
    <div className="flex w-full flex-col gap-sm rounded-lg border border-border bg-background-task px-lg py-md">
      <span className="text-base font-semibold text-text-primary">{title}</span>
      {description && (
        <span className="text-base font-normal text-text-description">{description}</span>
      )}
    </div>
  );
}
