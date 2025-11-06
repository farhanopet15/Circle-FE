import * as React from "react";
import { cn } from "../../lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "ghost";
  size?: "sm" | "md";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "md", ...props }, ref) => {
    const baseStyles = "rounded-lg font-medium transition-colors focus:outline-none";
    const variants: Record<string, string> = {
      default: "bg-blue-500 text-white hover:bg-blue-600",
      ghost: "bg-transparent hover:bg-gray-100 text-gray-700",
    };
    const sizes: Record<string, string> = {
      sm: "px-2 py-1 text-sm",
      md: "px-4 py-2 text-base",
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";
