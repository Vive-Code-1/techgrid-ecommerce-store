import { createContext, useContext } from 'react'
import type { User, Session } from '@supabase/supabase-js'
import type { Profile } from './types'

export interface AuthStore {
  user: User | null
  session: Session | null
  profile: Profile | null
  isLoading: boolean
  isAdmin: boolean
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthStore>({
  user: null,
  session: null,
  profile: null,
  isLoading: true,
  isAdmin: false,
  signOut: async () => {},
})

export const useAuth = () => useContext(AuthContext)
