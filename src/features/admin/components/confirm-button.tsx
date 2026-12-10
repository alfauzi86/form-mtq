"use client";

import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";

export function ConfirmButton({
  message,
  children,
  variant = "outline",
  size = "sm",
  className,
}: {
  message: string;
  children: ReactNode;
  variant?: "default" | "outline" | "ghost" | "secondary" | "accent" | "link";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
}) {
  return (
    <Button
      type="submit"
      variant={variant}
      size={size}
      className={className}
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {children}
    </Button>
  );
}
