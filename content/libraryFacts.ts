/** What is in the app, counted from the live catalogue. Used wherever we state a number. */
import listen from '../data/listen-essentials.json'
import { getVisibleTechniques } from '../data/breathingTechniques'
import { POSE_FLOWS } from '../data/yoga/poseFlows'
import { STUDIO_SESSION_IDS } from '../data/yoga/studio-library'
import { releasedPrograms } from '../moment/content/programs'
import { RESETS } from '../moment/content/resets'
import { READS } from './reads'

export function libraryFacts() {
  return {
    resets: RESETS.length,
    courses: releasedPrograms().length,
    yoga: STUDIO_SESSION_IDS.length,
    flows: POSE_FLOWS.length,
    breathe: getVisibleTechniques().length,
    sounds: listen.ambient.length,
    reads: READS.length,
  }
}
