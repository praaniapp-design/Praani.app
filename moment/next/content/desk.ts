/** Desk Body Timer: in-app nudges every N minutes while Praani is open; each a 30-60s voiced move. */
export interface DeskMove {
  id: 'eyes' | 'posture' | 'water' | 'stand'
  label: string
  line: string
  scriptId: string
}

export const DESK_MOVES: readonly DeskMove[] = [
  { id: 'eyes', label: 'Eyes', line: 'Look far away for 20 seconds', scriptId: 'desk-eyes' },
  { id: 'posture', label: 'Posture', line: 'Reset neck and shoulders', scriptId: 'desk-posture' },
  { id: 'water', label: 'Water', line: 'A slow glass of water', scriptId: 'desk-water' },
  { id: 'stand', label: 'Stand', line: 'Stand, reach and stretch', scriptId: 'desk-stand' },
]

export const DESK_INTERVALS = [30, 45, 60, 90] as const
