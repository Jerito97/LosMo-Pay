export interface SegmentOption<T extends string> {
  value: T;
  label: string;
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  fullWidth = true,
  className = "",
}: {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  fullWidth?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`flex gap-[3px] rounded-full border border-line bg-card p-[3px] ${className}`}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`rounded-full px-3 py-2 min-h-10 text-[16px] font-semibold ${fullWidth ? "flex-1" : ""} ${
              active ? "bg-wine text-onwine" : "bg-transparent text-muted"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
