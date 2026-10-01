import { useState } from 'react';
// Shows a login ID + one-time password after a reset
export default function CredentialsCard({ data, onClose }) {
  const [copied, setCopied] = useState(false);
  if (!data) return null;
  return (
    <div className="rounded-3xl bg-gradient-to-br from-teal to-plum p-6 text-white">
      <p className="font-bold">New temporary password for {data.name}</p>
      <p className="text-sm text-white/80">Shown only once. They must choose their own password at next login.</p>
      <div className="mt-4 flex flex-wrap items-center gap-3 font-mono text-lg">
        <span className="rounded-xl bg-white/20 px-4 py-2">{data.loginId}</span><span className="rounded-xl bg-white/20 px-4 py-2">{data.tempPassword}</span>
        <button onClick={() => { navigator.clipboard.writeText(`Login ID: ${data.loginId}\nPassword: ${data.tempPassword}`); setCopied(true); }} className="rounded-full bg-white px-4 py-2 font-sans text-sm font-bold text-ink">{copied ? 'Copied' : 'Copy details'}</button>
        <button onClick={onClose} className="font-sans text-sm underline">Done</button>
      </div>
    </div>
  );
}
