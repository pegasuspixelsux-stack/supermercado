export const button = "press min-h-11 rounded-xl px-4";
export const primaryButton = `${button} bg-(--brand-deep) text-white hover:brightness-110`;

export function TabHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mt-6 mb-3 flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-2xl">{title}</h2>
      {children}
    </div>
  );
}

export function Toggle({ checked, onChange, label, on, off }: {
  checked: boolean;
  onChange: () => void;
  label: string;
  on: string;
  off: string;
}) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={onChange} className="flex min-h-11 items-center gap-2 text-sm">
      <span className={`flex h-6 w-10 shrink-0 rounded-full p-0.5 transition-colors ${checked ? "justify-end bg-(--brand-deep)" : "justify-start bg-field"}`}>
        <span className={`size-5 rounded-full bg-white`} />
      </span>
      <span className="w-20 text-left whitespace-nowrap">{checked ? on : off}</span>
    </button>
  );
}
