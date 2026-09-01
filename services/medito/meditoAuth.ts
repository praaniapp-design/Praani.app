import AsyncStorage from '@react-native-async-storage/async-storage'
import { v4 as uuidv4 } from 'uuid'
import { getMeditoConfig } from './meditoConfig'

const STORAGE_CLIENT_ID = '@medito/client_id'
const STORAGE_ACCESS_TOKEN = '@medito/access_token'
const STORAGE_REFRESH_TOKEN = '@medito/refresh_token'
const STORAGE_TOKEN_EXPIRES_AT = '@medito/token_expires_at'

interface AuthTokens {
  accessToken: string
  refreshToken: string
  expiresIn: number
  clientId: string
}

let cachedAccessToken: string | null = null
let refreshPromise: Promise<string> | null = null

async function getOrCreateClientId(): Promise<string> {
  const existing = await AsyncStorage.getItem(STORAGE_CLIENT_ID)
  if (existing) {
    return existing
  }
  const clientId = uuidv4()
  await AsyncStorage.setItem(STORAGE_CLIENT_ID, clientId)
  return clientId
}

async function storeTokens(tokens: AuthTokens): Promise<void> {
  cachedAccessToken = tokens.accessToken
  const expiresAt = Date.now() + tokens.expiresIn * 1000 - 60_000
  await AsyncStorage.multiSet([
    [STORAGE_ACCESS_TOKEN, tokens.accessToken],
    [STORAGE_REFRESH_TOKEN, tokens.refreshToken],
    [STORAGE_TOKEN_EXPIRES_AT, String(expiresAt)],
    [STORAGE_CLIENT_ID, tokens.clientId],
  ])
}

async function loadCachedAccessToken(): Promise<string | null> {
  if (cachedAccessToken) {
    return cachedAccessToken
  }
  const [token, expiresAtStr] = await AsyncStorage.multiGet([
    STORAGE_ACCESS_TOKEN,
    STORAGE_TOKEN_EXPIRES_AT,
  ])
  const accessToken = token[1]
  const expiresAt = expiresAtStr[1] ? Number(expiresAtStr[1]) : 0
  if (accessToken && expiresAt > Date.now()) {
    cachedAccessToken = accessToken
    return accessToken
  }
  return null
}

async function signInAnonymous(): Promise<AuthTokens> {
  const { authUrl, appKey } = getMeditoConfig()
  const clientId = await getOrCreateClientId()
  const response = await fetch(`${authUrl}signin`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${appKey}`,
    },
    body: JSON.stringify({ client_id: clientId }),
  })

  if (!response.ok) {
    throw new Error(`Listen library sign-in failed (${response.status})`)
  }

  const data = await response.json()
  const tokens: AuthTokens = {
    accessToken: data.access_token as string,
    refreshToken: data.refresh_token as string,
    expiresIn: (data.expires_in as number) ?? 3600,
    clientId: (data.client_id as string) ?? clientId,
  }
  await storeTokens(tokens)
  return tokens
}

async function refreshAccessToken(): Promise<string> {
  const { authUrl, appKey } = getMeditoConfig()
  const refreshToken = await AsyncStorage.getItem(STORAGE_REFRESH_TOKEN)
  if (!refreshToken) {
    return (await signInAnonymous()).accessToken
  }

  const response = await fetch(`${authUrl}tokens/refresh`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${appKey}`,
    },
    body: JSON.stringify({ refresh_token: refreshToken }),
  })

  if (!response.ok) {
    cachedAccessToken = null
    return (await signInAnonymous()).accessToken
  }

  const data = await response.json()
  const clientId = (await AsyncStorage.getItem(STORAGE_CLIENT_ID)) ?? uuidv4()
  const tokens: AuthTokens = {
    accessToken: data.access_token as string,
    refreshToken: (data.refresh_token as string) ?? refreshToken,
    expiresIn: (data.expires_in as number) ?? 3600,
    clientId: (data.client_id as string) ?? clientId,
  }
  await storeTokens(tokens)
  return tokens.accessToken
}

export async function getMeditoAccessToken(): Promise<string> {
  const cached = await loadCachedAccessToken()
  if (cached) {
    return cached
  }

  if (!refreshPromise) {
    refreshPromise = signInAnonymous()
      .then((t) => t.accessToken)
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

export async function ensureAnonymousSession(): Promise<void> {
  await getMeditoAccessToken()
}

export async function invalidateMeditoSession(): Promise<void> {
  cachedAccessToken = null
  await AsyncStorage.multiRemove([
    STORAGE_ACCESS_TOKEN,
    STORAGE_REFRESH_TOKEN,
    STORAGE_TOKEN_EXPIRES_AT,
  ])
}

export async function refreshMeditoAccessToken(): Promise<string> {
  cachedAccessToken = null
  if (!refreshPromise) {
    refreshPromise = refreshAccessToken().finally(() => {
      refreshPromise = null
    })
  }
  return refreshPromise
}
