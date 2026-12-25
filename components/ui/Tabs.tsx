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
              active ? "border-rose text-ink" : "border-transparent text-muted"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
