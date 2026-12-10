import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTanggal(
  value: Date | string,
  options: Intl.DateTimeFormatOptions = { dateStyle: "long" },
) {
  return new Intl.DateTimeFormat("id-ID", options).format(new Date(value));
}

export function formatAngka(value: number) {
  return new Intl.NumberFormat("id-ID").format(value);
}
