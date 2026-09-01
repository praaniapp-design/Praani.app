type Opener = () => void

let opener: Opener | null = null

export function registerMembershipOpener(fn: Opener | null): void {
  opener = fn
}

export function openMembershipScreen(): boolean {
  if (!opener) {
    return false
  }
  opener()
  return true
}
