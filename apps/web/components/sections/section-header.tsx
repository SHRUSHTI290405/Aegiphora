interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
}

export function SectionHeader({ eyebrow, title, description }: SectionHeaderProps) {
  return (
    <div className="mb-5 flex flex-col gap-2">
      <p className="text-xs uppercase tracking-[0.35em] text-accent">{eyebrow}</p>
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <h2 className="text-2xl font-semibold text-white">{title}</h2>
        <p className="max-w-2xl text-sm text-slate-400">{description}</p>
      </div>
    </div>
  );
}

