export function slugify(input: string): string {
  const base = input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);

  return base || 'workspace';
}

export function uniqueSlug(base: string, suffix?: string): string {
  const s = suffix ? `${base}-${suffix}` : base;
  return s.slice(0, 60);
}
