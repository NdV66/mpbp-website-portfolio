type ClassValue = string | false | null | undefined;

/** Joins truthy class names with a space. Tiny stand-in for `clsx`, enough for our needs. */
export function classNames(...values: ClassValue[]): string {
  return values.filter(Boolean).join(' ');
}
