/**
 * Curated safety layer for the pose catalog.
 *
 * The imported pose data ships with no per-pose contraindications, so we
 * derive clinically conservative guidance from each pose's mechanics
 * (inversion, backbend, twist, forward fold, balance, wrist load, kneeling).
 * Rules are additive and deduplicated. This is general-population guidance,
 * not medical advice — the session screens surface it as "take care if…".
 */

export type PoseSafetyInput = {
  slug: string
  category: string
  is_backbend: boolean
  is_inversion: boolean
  difficulty_rank: number
}

const TWIST_RE = /twist|revolved|marichi|bharadvaja|sage/
const FORWARD_FOLD_RE =
  /forward-bend|head-to-knee|caterpillar|seated-forward|plow|tortoise|rabbit|child|big-toe|wide-leg-forward/
const BALANCE_RE =
  /tree|eagle|dancer|warrior-iii|half-moon|standing-split|standing-leg-raise|figure-four|airplane|toe-stand/
const WRIST_LOAD_RE =
  /plank|crow|crane|downward-dog|upward-dog|four-limbed|handstand|side-plank|wild-thing|eight-angle|firefly|peacock|scale|l-sit|tip-toe/
const KNEELING_RE = /camel|hero|gate|cat\b|cow\b|thunderbolt|kneel|lion|pigeon|frog/
const NECK_EXTENSION_RE = /camel|fish|cobra|upward-dog|wheel|king|scorpion/
const HIP_DEEP_RE = /pigeon|lotus|fire-log|cow-face|foot-behind-head|splits|monkey/

export function contraindicationsForPose(p: PoseSafetyInput): string[] {
  const out: string[] = []
  const slug = p.slug.toLowerCase()
  const add = (s: string) => {
    if (!out.includes(s)) {
      out.push(s)
    }
  }

  if (p.is_inversion) {
    add('Skip inversions with neck injuries, high blood pressure, glaucoma, or recent head injury.')
    add('Avoid during pregnancy unless you have an established inversion practice.')
  }
  if (p.is_backbend) {
    add('Keep the backbend gentle if you have lower-back or spinal disc issues.')
    add('Avoid deep backbends during pregnancy.')
  }
  if (TWIST_RE.test(slug)) {
    add('Twist from the mid-back, gently, if you have spinal disc issues.')
    add('Avoid deep closed twists during pregnancy.')
  }
  if (FORWARD_FOLD_RE.test(slug)) {
    add('Bend the knees generously with tight hamstrings or a sensitive lower back.')
  }
  if (BALANCE_RE.test(slug)) {
    add('Practice near a wall or chair if your balance feels unsteady today.')
  }
  if (WRIST_LOAD_RE.test(slug) || p.category === 'arm_balance_and_inversion') {
    add('Take care with wrist pain or carpal tunnel — spread the weight across the whole hand.')
  }
  if (KNEELING_RE.test(slug)) {
    add('Pad the knees with a blanket if kneeling is uncomfortable.')
  }
  if (NECK_EXTENSION_RE.test(slug)) {
    add('Keep the neck long — avoid dropping the head back if you have neck issues.')
  }
  if (HIP_DEEP_RE.test(slug)) {
    add('Ease into deep hip openers — knee discomfort means back off.')
  }
  if (p.difficulty_rank >= 2) {
    add('An advanced pose — warm up fully and come into it gradually.')
  }

  // Universal floor for every pose, kept last so specific guidance leads.
  add('Sharp or shooting pain means come out slowly and rest.')
  return out
}

export function breathCueForPose(p: PoseSafetyInput): 'inhale' | 'exhale' | 'hold' | undefined {
  const slug = p.slug.toLowerCase()
  // Folds and twists deepen on the exhale.
  if (TWIST_RE.test(slug) || FORWARD_FOLD_RE.test(slug)) {
    return 'exhale'
  }
  // Backbends open on the inhale.
  if (p.is_backbend) {
    return 'inhale'
  }
  // Balances and inversions ask for steady, quiet breath.
  if (BALANCE_RE.test(slug) || p.is_inversion) {
    return 'hold'
  }
  return undefined
}
