import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "type-btn inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full transition-colors focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-[#3E4B8F] text-white hover:bg-[#323D75]",
        destructive: "bg-[#C83E00] text-white hover:bg-[#a63400]",
        outline:
          "border-2 border-[#3B3485] bg-white text-[#3E4B8F] hover:bg-[#EAEAF1]",
        secondary: "bg-[#FFECC2] text-[#8A5300] hover:bg-[#FFDE97]",
        ghost: "text-[#3E4B8F] hover:bg-[#EAEAF1]/60",
        link: "text-[#3E4B8F] underline-offset-4 hover:underline",
      },
      size: {
        default: "min-h-[48px] px-6 py-2.5",
        sm: "min-h-[44px] px-4 py-2 text-sm",
        lg: "min-h-[52px] px-8 py-3",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
