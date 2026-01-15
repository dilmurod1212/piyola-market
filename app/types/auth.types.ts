export interface AuthResponse {
  message: string
  status: boolean
}

export interface User {
  id: number
  phone: string
  name: string | null
  last_name: string | null
}

export interface VerifyResponse {
  token: string
  user: User
}

export interface UserResponse {
  user: User
}
