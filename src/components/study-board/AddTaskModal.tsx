"use client";

interface AddTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function XIcon() {
  return (
    <svg className="h-5 w-5 text-text-description" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg className="h-4 w-4 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}

function EllipseDot({ className }: { className: string }) {
  return <span className={`h-2 w-2 rounded-full ${className}`} />;
}

function RectDot({ className }: { className: string }) {
  return <span className={`h-2 w-2 rounded-[2px] ${className}`} />;
}

function StatusChip({
  label,
  dotColor,
  selected,
  bgClass,
  borderClass,
  textClass,
}: {
  label: string;
  dotColor: string;
  selected: boolean;
  bgClass: string;
  borderClass: string;
  textClass: string;
}) {
  return (
    <div
      className={`flex cursor-pointer items-center gap-1.5 rounded-md px-4 py-2 ${bgClass} ${selected ? "border-2" : "border"} ${borderClass}`}
    >
      <EllipseDot className={dotColor} />
      <span className={`text-base font-semibold ${textClass}`}>{label}</span>
    </div>
  );
}

function PriorityChip({
  label,
  dotColor,
  selected,
  bgClass,
  borderClass,
  textClass,
}: {
  label: string;
  dotColor: string;
  selected: boolean;
  bgClass: string;
  borderClass: string;
  textClass: string;
}) {
  return (
    <div
      className={`flex cursor-pointer items-center gap-1.5 rounded-md px-4 py-2 ${bgClass} ${selected ? "border-2" : "border"} ${borderClass}`}
    >
      <RectDot className={dotColor} />
      <span className={`text-base font-semibold ${textClass}`}>{label}</span>
    </div>
  );
}

export function AddTaskModal({ isOpen, onClose }: AddTaskModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 backdrop-blur-sm">
      <div className="flex w-[480px] flex-col gap-3.5 rounded-lg bg-white p-6 shadow-2xl">
        <div className="flex w-full items-center justify-between">
          <span className="text-xl font-bold text-text-primary">Adicionar Tarefa</span>
          <button onClick={onClose} aria-label="Fechar">
            <XIcon />
          </button>
        </div>

        <label className="text-base font-medium text-text-description">Nome da Tarefa</label>
        <div className="flex h-10 w-full items-center rounded-md border border-border-light bg-white px-3">
          <span className="text-base font-normal text-text-muted">Digite o nome da tarefa</span>
        </div>

        <label className="text-base font-medium text-text-description">Descricao da Tarefa</label>
        <div className="flex h-10 w-full items-center rounded-md border border-border-light bg-white px-3">
          <span className="text-base font-normal text-text-muted">Digite a descricao da tarefa</span>
        </div>

        <label className="text-base font-medium text-text-description">Data Final (opcional)</label>
        <div className="flex h-10 w-full items-center rounded-md border border-border-light bg-white px-3">
          <span className="text-base font-normal text-text-muted">Selecione a data</span>
        </div>

        <label className="text-base font-medium text-text-description">Estado da Tarefa</label>
        <div className="flex w-full gap-2">
          <StatusChip
            label="Pendente"
            dotColor="bg-text-description"
            selected={true}
            bgClass="bg-slate-100"
            borderClass="border-text-description"
            textClass="text-text-description"
          />
          <StatusChip
            label="Executando"
            dotColor="bg-primary"
            selected={false}
            bgClass="bg-blue-50"
            borderClass="border-primary"
            textClass="text-text-description"
          />
          <StatusChip
            label="Completo"
            dotColor="bg-success"
            selected={false}
            bgClass="bg-green-50"
            borderClass="border-success"
            textClass="text-text-description"
          />
        </div>

        <label className="text-base font-medium text-text-description">Semana</label>
        <div className="flex h-10 w-full items-center justify-between rounded-md border border-border-light bg-white px-3">
          <span className="text-base font-normal text-text-muted">Selecione a semana</span>
          <ChevronDownIcon />
        </div>

        <label className="text-base font-medium text-text-description">Prioridade</label>
        <div className="flex w-full gap-2">
          <PriorityChip
            label="Alta"
            dotColor="bg-danger"
            selected={true}
            bgClass="bg-red-50"
            borderClass="border-danger"
            textClass="text-danger"
          />
          <PriorityChip
            label="Média"
            dotColor="bg-warning"
            selected={false}
            bgClass="bg-amber-50"
            borderClass="border-warning"
            textClass="text-text-description"
          />
          <PriorityChip
            label="Baixa"
            dotColor="bg-primary"
            selected={false}
            bgClass="bg-blue-50"
            borderClass="border-primary"
            textClass="text-text-description"
          />
        </div>

        <div className="flex flex-1" />

        <div className="flex w-full items-center justify-end gap-2.5">
          <button
            onClick={onClose}
            className="rounded-md border border-border bg-white px-5 py-2 text-md font-semibold text-text-description transition-colors hover:bg-background-task"
          >
            Cancelar
          </button>
          <button className="rounded-md bg-primary px-5 py-2 text-md font-semibold text-white transition-colors hover:bg-primary/90">
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
}
