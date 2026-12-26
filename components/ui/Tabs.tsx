export function Tabs<T extends string>({
  options,
  value,
  onChange,
}: {
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex gap-6 px-5">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`min-h-11 cursor-pointer border-b-[3px] text-[17px] font-semibold ${
              active ? "border-[#ff7d95]" : "border-transparent text-onhero2"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
