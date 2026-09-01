import type { MeditoTrack, MeditoTrackAudio, MeditoTrackFile } from '../types/medito'

export function findClosestDurationFile(
  files: MeditoTrackFile[],
  preferredMs: number | null
): MeditoTrackFile {
  if (files.length === 0) {
    throw new Error('Track has no audio files')
  }
  if (preferredMs == null) {
    return files[0]
  }
  return files.reduce((closest, file) => {
    const closestDiff = Math.abs(closest.duration - preferredMs)
    const fileDiff = Math.abs(file.duration - preferredMs)
    return fileDiff < closestDiff ? file : closest
  }, files[0])
}

export function selectTrackAudio(
  track: MeditoTrack,
  guideName: string | null,
  preferredDurationMs: number | null
): { audio: MeditoTrackAudio; file: MeditoTrackFile } {
  const audioList = track.audio.length > 0 ? track.audio : []
  if (audioList.length === 0) {
    throw new Error('Track has no audio guides')
  }

  const audio =
    guideName != null
      ? audioList.find((a) => a.guideName === guideName) ?? audioList[0]
      : audioList[0]

  const file = findClosestDurationFile(audio.files, preferredDurationMs)
  return { audio, file }
}

export function formatDurationMinutes(durationMs: number): string {
  const mins = Math.round(durationMs / 60000)
  return mins <= 1 ? '1 min' : `${mins} min`
}
