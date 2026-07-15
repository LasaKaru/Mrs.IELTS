import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Tailwind class merger used by all shadcn/ui-style components. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
