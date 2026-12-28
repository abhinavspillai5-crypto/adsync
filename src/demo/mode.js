import { isSupabaseConfigured } from '../lib/supabase.js'

// One app: people sign in and see their own workspace, which starts with a few samples (samples.js).
// The old sample demo is not linked anywhere. It still opens when the address has ?demo in it, and it is what a build
// without Supabase shows. In demo mode no account data is read, so demo and real data can never be mixed on screen.
export const DEMO = !isSupabaseConfigured || new URLSearchParams(window.location.search).has('demo')
