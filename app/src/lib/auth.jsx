import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from './supabase.js'

// Signing in and out, with real Supabase accounts.
const AuthContext = createContext(undefined)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined)

  useEffect(() => {
    let active = true

    supabase.auth.getSession().then(({ data }) => {
      if (active) setUser(data.session?.user ?? null)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  return <AuthContext.Provider value={user}>{children}</AuthContext.Provider>
}

// undefined while we check, null when signed out, the user when signed in.
export function useUser() {
  return useContext(AuthContext)
}

export async function signUp(email, password) {
  const { data, error } = await supabase.auth.signUp({ email, password })
  if (error) throw error
  if (!data.session) {
    throw new Error('Check your email to confirm your account, then sign in.')
  }
}

export async function signIn(email, password) {
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

// Turn Supabase's technical errors into short, friendly sentences.
export function authErrorMessage(error) {
  const message = (error?.message ?? '').toLowerCase()
  const code = (error?.code ?? '').toLowerCase()

  if (
    code === 'email_address_invalid' ||
    (message.includes('email address') && message.includes('invalid')) ||
    message.includes('unable to validate email')
  ) {
    return "That email address isn't accepted. Please use a real one you can open, like your school or Gmail address."
  }
  if (message.includes('error sending') && message.includes('email')) {
    return "We couldn't send the confirmation email. Ask your teacher, or use a different email address."
  }
  if (message.includes('database error saving new user')) {
    return "Your account couldn't be saved. Please try again in a minute."
  }
  if (message.includes('signups not allowed') || message.includes('signup is disabled')) {
    return 'New accounts are turned off for this app.'
  }
  if (message.includes('invalid login credentials')) {
    return "That email and password don't match. Check them and try again."
  }
  if (message.includes('already registered') || message.includes('already exists')) {
    return 'An account with this email already exists. Try signing in instead.'
  }
  if (message.includes('password should be at least') || message.includes('password is too short')) {
    return 'Your password needs at least 6 characters.'
  }
  if (message.includes('confirm your email') || message.includes('email not confirmed')) {
    return 'Please confirm your email first. Check your inbox for the link from Supabase.'
  }
  if (message.includes('rate limit') || message.includes('too many requests')) {
    return 'Too many tries. Please wait a minute and try again.'
  }
  if (message.includes('failed to fetch') || message.includes('network')) {
    return "Couldn't reach the server. Check your internet connection and try again."
  }

  return 'Something went wrong. Please try again.'
}
