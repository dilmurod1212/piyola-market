import type { UserPayload } from '~/types/user.types'

export const UserService = {
  updateUser(payload: UserPayload) {
    return useApi<any>(`v1/auth/me`, {
      method: 'PUT',
      body: payload
    })
  }
}
