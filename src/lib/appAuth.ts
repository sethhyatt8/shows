import { supabase } from './supabase'

/**
 * Editing needs a real Supabase sign-in. The database rules in
 * supabase/lock-show-reviews.sql decide who may save; the UI only reflects it.
 */

/** Calls back with the current state right away, then on every change. */
export function onSignedInChange(
  callback: (signedIn: boolean) => void,
): () => void {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session !== null)
  })
  return () => data.subscription.unsubscribe()
}

export async function isSignedIn(): Promise<boolean> {
  const { data } = await supabase.auth.getSession()
  return data.session !== null
}

/** Returns a message to show, or null when the sign-in worked. */
export async function signIn(
  email: string,
  password: string,
): Promise<string | null> {
  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  })
  if (!error) return null
  if (error.code === 'invalid_credentials') return 'Wrong email or password.'
  return `Could not sign in: ${error.message}`
}

/** Signs out on this device only. */
export async function signOut(): Promise<void> {
  await supabase.auth.signOut({ scope: 'local' })
}
