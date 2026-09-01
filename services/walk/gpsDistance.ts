/**
 * Optional foreground GPS distance assist (Phase 3).
 * Returns null when geolocation is unavailable or permission denied —
 * callers fall back to stride × steps.
 */
export type GpsDistanceHandle = {
  getDistanceMeters: () => number
  stop: () => void
}

export function startGpsDistanceTracking(): GpsDistanceHandle | null {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return null
  }

  let last: { lat: number; lon: number } | null = null
  let totalM = 0
  let watchId: number | null = null

  const toRad = (d: number) => (d * Math.PI) / 180
  const haversineM = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) => {
    const R = 6371000
    const dLat = toRad(b.lat - a.lat)
    const dLon = toRad(b.lon - a.lon)
    const lat1 = toRad(a.lat)
    const lat2 = toRad(b.lat)
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)))
  }

  try {
    watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const next = { lat: pos.coords.latitude, lon: pos.coords.longitude }
        if (last) {
          const d = haversineM(last, next)
          // Ignore GPS jitter under ~2.5m
          if (d >= 2.5 && d < 80) {
            totalM += d
          }
        }
        last = next
      },
      () => {
        // Permission denied / unavailable — leave total at whatever we have
      },
      { enableHighAccuracy: true, maximumAge: 2000, timeout: 10000 }
    )
  } catch {
    return null
  }

  return {
    getDistanceMeters: () => totalM,
    stop: () => {
      if (watchId != null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId)
        watchId = null
      }
    },
  }
}
