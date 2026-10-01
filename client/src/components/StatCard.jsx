export default function StatCard({ label, value, hint, color = 'var(--color-teal)', icon }) {
  return (
    <div className="rounded-3xl bg-white p-5 shadow-[0_1px_0_rgba(15,42,46,.06),0_12px_30px_-18px_rgba(15,42,46,.25)]">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-ink/60">{label}</span>
        <span className="grid h-10 w-10 place-items-center rounded-2xl text-lg text-white" style={{ background: color }}>{icon}</span>
      </div>
      <p className="mt-4 text-4xl font-extrabold tracking-tight">{value ?? '–'}</p>
      {hint && <p className="mt-1 text-xs text-ink/50">{hint}</p>}
    </div>
  );
}
