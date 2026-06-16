import { cn } from "@/lib/cn";

const variants = {
  primary:
    "bg-rose-600 text-white hover:bg-rose-700 shadow-sm shadow-rose-200",
  secondary:
    "border border-rose-200 bg-white text-rose-700 hover:bg-rose-50",
  ghost: "text-stone-600 hover:bg-stone-100",
  danger: "bg-rose-100 text-rose-700 hover:bg-rose-200",
};

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
};

export function Button({
  variant = "primary",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
