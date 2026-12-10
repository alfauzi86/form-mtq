import * as React from "react";

import { cn } from "@/lib/utils";

function Alert({
  className,
  variant = "info",
  ...props
}: React.ComponentProps<"div"> & {
  variant?: "info" | "error" | "success";
}) {
  return (
    <div
      role="alert"
      data-slot="alert"
      className={cn(
        "flex items-start gap-3 rounded-xl border px-4 py-3 text-sm",
        variant === "info" && "border-border bg-muted text-foreground",
        variant === "error" &&
          "border-red-200 bg-red-50 text-red-800",
        variant === "success" &&
          "border-emerald-200 bg-emerald-50 text-emerald-800",
        className,
      )}
      {...props}
    />
  );
}

export { Alert };
