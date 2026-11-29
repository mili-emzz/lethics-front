import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  etiqueta?: string;
  error?: string;
  ayuda?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, etiqueta, error, ayuda, id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId =
      id ||
      (etiqueta
        ? `${etiqueta.toLowerCase().replace(/\s+/g, "-")}-${generatedId}`
        : undefined);

    const inputEl = (
      <input
        ref={ref}
        id={inputId}
        type={type}
        aria-invalid={error ? "true" : undefined}
        className={cn(
          "type-body flex min-h-[48px] w-full rounded-xl border bg-white px-4 py-2.5 text-[#1E1E1E] transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-[#1E1E1E] placeholder:text-[#595959] disabled:cursor-not-allowed disabled:opacity-50",
          error ? "border-[#C83E00]" : "border-[#767676] focus:border-[#3E4B8F]",
          className,
        )}
        {...props}
      />
    );

    if (!etiqueta && !error && !ayuda) {
      return inputEl;
    }

    return (
      <div className="w-full space-y-1.5 text-left">
        {etiqueta && (
          <label htmlFor={inputId} className="type-label block text-[#1E1E1E]">
            {etiqueta}
          </label>
        )}
        {inputEl}
        {error && <p className="type-small font-medium text-[#C83E00]">{error}</p>}
        {ayuda && !error && <p className="type-small text-[#595959]">{ayuda}</p>}
      </div>
    );
  },
);

Input.displayName = "Input";

export { Input };
