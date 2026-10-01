// Modal used before any delete. Pass null as `open` to hide it.
export default function ConfirmDialog({ open, title, text, confirmLabel = 'Delete', onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/60 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-md rounded-3xl bg-white p-7">
        <h2 className="text-xl font-extrabold">{title}</h2>
        <p className="mt-2 text-ink/70">{text}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onCancel} className="rounded-full border border-ink/15 px-5 py-2.5 font-semibold hover:bg-canvas">Cancel</button>
          <button onClick={onConfirm} className="rounded-full bg-miss px-5 py-2.5 font-bold text-white hover:opacity-90">{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
