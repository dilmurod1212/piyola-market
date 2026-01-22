export interface AuthResponse {
  message: string
  status: boolean
}

export interface VerifyResponse {
  access_token: string
  user: User
}

export interface UserResponse {
  user: User
  permissions: string[]
}

export interface User {
  id: number
  name: string | undefined
  email: string | undefined
  avatar: string | undefined
  is_active: boolean
  phone: string | undefined
  email_verified_at: string | null
  created_at: string
  updated_at: string
  address: string | undefined
  region_id: number | null
  district_id: number | null
  login_type: LoginType
  region: IRegion | null
  district: IDistrict | null
  avatar_icon: string | null
  avatar_bg_color: string | null
  gender: 'male' | 'female' | undefined
  birth: string | undefined
}

/* ===== Supporting types ===== */

export type LoginType = 'email' | 'phone' | 'google' | 'facebook'

export interface IRegion {
  id: number
  name: string
}

export interface IDistrict {
  id: number
  name: string
}
