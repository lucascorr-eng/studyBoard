"use client";

export function ConfirmDeleteDialog({ isOpen, label, isDeleting, error, onConfirm, onClose }: { isOpen: boolean; label: string; isDeleting: boolean; error: string | null; onConfirm: () => void; onClose: () => void }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/25 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="delete-title">
      <div className="w-[420px] max-w-[calc(100vw-2rem)] rounded-lg bg-white p-6 shadow-2xl">
        <h2 id="delete-title" className="text-xl font-bold text-text-primary">Confirmar exclusão</h2>
        <p className="mt-3 text-base text-text-description">Deseja excluir <strong className="text-text-primary">{label}</strong>? Esta ação não poderá ser desfeita.</p>
        {error ? <p className="mt-3 text-sm font-medium text-danger" role="alert">{error}</p> : null}
        <div className="mt-6 flex justify-end gap-2.5">
          <button type="button" onClick={onClose} disabled={isDeleting} className="rounded-md border border-border bg-white px-5 py-2 text-md font-semibold text-text-description disabled:opacity-50">Cancelar</button>
          <button type="button" onClick={onConfirm} disabled={isDeleting} className="rounded-md bg-danger px-5 py-2 text-md font-semibold text-white disabled:opacity-50">{isDeleting ? "Excluindo..." : "Excluir"}</button>
        </div>
      </div>
    </div>
  );
}
