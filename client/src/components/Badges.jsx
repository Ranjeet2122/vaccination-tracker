const STATUS = { completed: '#1f9d6b', upcoming: '#3b82f6', due: '#c99400', pending: '#ec7a1c', missed: '#d9435b' };
const PRIORITY = { high: '#d9435b', medium: '#c99400', normal: '#1f9d6b' };
const pill = (c, t) => <span className="rounded-full px-3 py-1 text-xs font-semibold capitalize" style={{ background: `${c}22`, color: c }}>{t}</span>;
export const StatusBadge = ({ status }) => pill(STATUS[status], status);
export const PriorityBadge = ({ priority }) => pill(PRIORITY[priority], `${priority} priority`);
