/** In-memory (per app session): has the first-reset earbuds moment been shown? Used so the
 *  post-reset invite card never repeats the same message in the same session. */
let shown = false
const subs = new Set<() => void>()
export const earbudsMomentShown = () => shown
export function markEarbudsMomentShown(): void {
  if (shown) {
    return
  }
  shown = true
  subs.forEach((f) => f())
}
export function onEarbudsMoment(f: () => void): () => void {
  subs.add(f)
  return () => {
    subs.delete(f)
  }
}
export function __resetEarbudsSession(): void {
  shown = false
}

/** Pure rule for the post-reset invite card. */
export function showPostResetInvite(o: {
  isMember: boolean
  momentShownThisSession: boolean
  momentPending: boolean
  momentWillShow: boolean
}): boolean {
  return !o.isMember && !o.momentShownThisSession && !o.momentPending && !o.momentWillShow
}
