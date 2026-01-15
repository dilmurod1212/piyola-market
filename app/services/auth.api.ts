import type { AuthResponse, VerifyResponse, UserResponse } from '~/types/auth.types'

export const AuthService = {
  hasAccount(phone: string) {
    return useApi<AuthResponse>('/v1/has-account', {
      method: 'POST',
      body: { contact: phone }
    })
  },
  sendCode(phone: string) {
    return useApi<AuthResponse>('/v1/auth/send-code', {
      method: 'POST',
      body: { contact: phone }
    })
  },
  login(phone: string, code: string) {
    return useApi<{ access_token: string }>('/v1/auth/login-otp', {
      method: 'POST',
      body: { contact: phone, code }
    })
  },
  register(phone: string, code: string) {
    return useApi<{ access_token: string }>('/v1/register', {
      method: 'POST',
      body: { phone, code }
    })
  },
  getMe() {
    return useApi<UserResponse>('/v1/auth/me', {})
  }
}
