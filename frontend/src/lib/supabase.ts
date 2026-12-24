import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !key) {
  throw new Error('Supabase configuration is missing')
}

export const supabase = createClient(url, key)

let pendingSession: Promise<string> | null = null

async function initializeSession(): Promise<string> {
  const { data, error } = await supabase.auth.getSession()

  if (error) throw error

  if (data.session) {
    return data.session.access_token
  }

  const result = await supabase.auth.signInAnonymously()

  if (result.error) throw result.error

  if (!result.data.session) {
    throw new Error('Unable to create guest session')
  }

  return result.data.session.access_token
}

export function getAccessToken(): Promise<string> {
  if (!pendingSession) {
    pendingSession = initializeSession().finally(() => {
      pendingSession = null
    })
  }

  return pendingSession
}
