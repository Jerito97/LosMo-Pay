import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "danger" | "success";

const variantClasses: Record<Variant, string> = {
  primary: "bg-wine text-onwine",
  secondary: "border-2 border-line2 text-ink",
  danger: "bg-rose text-onrose",
  success: "bg-success text-onsuccess",
};

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type="button"
      className={`w-full cursor-pointer rounded-full px-4 py-[17px] text-[17px] font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses[variant]} ${className}`}
      {...props}
    />
  );
}
