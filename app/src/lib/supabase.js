import { createClient } from '@supabase/supabase-js'

// The two values come from app/.env. They are public on purpose: the database
// rules (row level security) are what keep each person's todos private.
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
)
