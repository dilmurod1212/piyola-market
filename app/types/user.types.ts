export interface UserPayload {
  name: string
  email: string
  phone: string
  address: string
  region_id?: number | null
  district_id?: number | null
  avatar?: string
}
