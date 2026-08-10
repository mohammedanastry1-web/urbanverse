import { clsx } from "clsx";
import { ButtonHTMLAttributes, forwardRef } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={clsx(
          "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed",
          size === "md" ? "px-4 py-2.5 text-sm" : "px-3 py-1.5 text-xs",
          variant === "primary" && "bg-signal text-void hover:bg-signal/90",
          variant === "secondary" && "bg-void-rail border border-void-border text-ink hover:border-signal/50",
          variant === "ghost" && "text-ink-muted hover:text-ink hover:bg-white/5",
          variant === "danger" && "bg-alert/90 text-white hover:bg-alert",
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
