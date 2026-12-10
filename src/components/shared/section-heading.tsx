import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  judul,
  deskripsi,
  align = "left",
  className,
}: {
  eyebrow?: string;
  judul: string;
  deskripsi?: string;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" && "mx-auto text-center",
        className,
      )}
    >
      {eyebrow && (
        <p className="mb-2 text-xs font-bold tracking-[0.18em] text-primary uppercase">
          {eyebrow}
        </p>
      )}
      <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        {judul}
      </h2>
      {deskripsi && (
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          {deskripsi}
        </p>
      )}
    </div>
  );
}
