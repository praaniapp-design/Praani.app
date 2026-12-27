/** Photo for the time of day on Home. */
import { DAY_COVER } from '../../../content/covers'

export const HOME_ART = DAY_COVER
export type Daypart = keyof typeof HOME_ART

export function daypart(d: Date): Daypart {
  const h = d.getHours()
  if (h >= 5 && h < 11) {
    return 'morning'
  }
  if (h >= 11 && h < 16) {
    return 'day'
  }
  if (h >= 16 && h < 19) {
    return 'dusk'
  }
  return 'night'
}
