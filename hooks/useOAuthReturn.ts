import { useEffect, useState } from 'react'
import { getOAuthReturnState, subscribeOAuthReturn } from '../services/auth/oauthReturn'

/** Live status of a Google return: idle, pending (finishing), done, or failed. */
export function useOAuthReturn(): ReturnType<typeof getOAuthReturnState> {
  const [state, setState] = useState(getOAuthReturnState)
  useEffect(() => {
    const sync = () => setState(getOAuthReturnState())
    sync()
    return subscribeOAuthReturn(sync)
  }, [])
  return state
}
