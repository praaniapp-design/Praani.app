/** Stable React key when API ids are duplicated (e.g. shortcut "SC-7"). */
export function meditoListKey(
  prefix: string,
  index: number,
  id?: string | null,
  path?: string | null
): string {
  return `${prefix}-${index}-${id ?? 'na'}-${path ?? 'na'}`
}
