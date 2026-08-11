import * as React from "react";
import { cn } from "@/lib/utils";
import { LuChevronDown } from "react-icons/lu";

export type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement>;

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div className="relative flex items-center w-full">
        <select
          className={cn(
            "flex h-10 w-full appearance-none rounded-xl border border-border bg-background px-3.5 pr-9 py-2 text-xs font-medium text-foreground ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 transition-all cursor-pointer",
            className
          )}
          ref={ref}
          {...props}
        >
          {children}
        </select>
        <LuChevronDown className="pointer-events-none absolute right-3 size-4 text-muted-foreground shrink-0" />
      </div>
    );
  }
);
Select.displayName = "Select";

export { Select };
