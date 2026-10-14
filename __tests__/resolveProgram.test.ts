import { PROGRAMS, resolveProgram, FIRST_PROGRAM_ID } from '../moment/content/programs'

describe('resolveProgram', () => {
  it.each(PROGRAMS.map((p) => p.id))('opens its own program for %s and its slug', (id) => {
    expect(resolveProgram(id)?.id).toBe(id)
    expect(resolveProgram(id.replace(/-\d+d$/, ''))?.id).toBe(id)
  })
  it('defaults to the first program without a param', () => {
    expect(resolveProgram(undefined)?.id).toBe(FIRST_PROGRAM_ID)
  })
  it('returns undefined for unknown ids', () => {
    expect(resolveProgram('nope')).toBeUndefined()
  })
})
