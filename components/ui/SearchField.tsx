import { Search } from "@/components/ui/icons";

export function SearchField({
  value,
  onChange,
  placeholder,
  autoFocus,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  autoFocus?: boolean;
}) {
  return (
    <label className="flex min-h-12 items-center gap-3 rounded-full bg-off px-4 text-muted">
      <Search size={20} />
      <input
        type="search"
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="min-w-0 flex-1 bg-transparent text-[16px] font-medium text-ink outline-none placeholder:text-muted"
      />
    </label>
  );
}
