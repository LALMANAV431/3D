"use client";

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type Size = "sm" | "md" | "lg";
type Variant = "primary" | "outline" | "ghost";

interface BaseProps {
  children: ReactNode;
  size?: Size;
  variant?: Variant;
  href?: string;
  loading?: boolean;
  className?: string;
}

type ButtonProps = BaseProps & ButtonHTMLAttributes<HTMLButtonElement>;

const sizeMap: Record<Size, string> = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-3 text-base",
  lg: "px-8 py-4 text-lg",
};

const variantMap: Record<Variant, string> = {
  primary:
    "bg-brand-gradient text-white shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40",
  outline:
    "bg-transparent border border-border text-foreground hover:bg-muted",
  ghost:
    "bg-transparent text-foreground hover:bg-muted",
};

const baseClasses =
  "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-indigo focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-50 disabled:pointer-events-none";

const MotionButton = motion.button;
const MotionLink = motion(Link);

export const GradientButton = forwardRef<HTMLButtonElement, ButtonProps>(
  function GradientButton(
    {
      children,
      size = "md",
      variant = "primary",
      href,
      loading = false,
      className,
      disabled,
      ...rest
    },
    ref,
  ) {
    const classes = cn(baseClasses, sizeMap[size], variantMap[variant], className);
    const content = (
      <>
        {loading && (
          <span
            aria-hidden
            className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
          />
        )}
        {children}
      </>
    );

    if (href) {
      return (
        <MotionLink
          href={href}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className={classes}
        >
          {content}
        </MotionLink>
      );
    }

    return (
      <MotionButton
        ref={ref}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        disabled={disabled || loading}
        className={classes}
        {...rest}
      >
        {content}
      </MotionButton>
    );
  },
);
