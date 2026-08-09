export function ItemActions({ onEdit, onDelete, disabled = false }: { onEdit: () => void; onDelete: () => void; disabled?: boolean }) {
  return (
    <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
      <button type="button" onClick={onEdit} disabled={disabled} aria-label="Editar" title="Editar" className="rounded p-1 text-text-muted hover:bg-primary/10 hover:text-primary disabled:opacity-40">
        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536M9 11l6.232-6.232a2.5 2.5 0 013.536 3.536L12.5 14.5 8 16l1-5z" /></svg>
      </button>
      <button type="button" onClick={onDelete} disabled={disabled} aria-label="Excluir" title="Excluir" className="rounded p-1 text-text-muted hover:bg-danger/10 hover:text-danger disabled:opacity-40">
        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14M10 10v6m4-6v6" /></svg>
      </button>
    </div>
  );
}
