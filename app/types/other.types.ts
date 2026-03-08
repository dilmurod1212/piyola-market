import type { LocaleText, PaginatedResponse } from '~/types/core.types'

export interface Banner {
  id: number
  title: LocaleText
  image: string
  url: string
  type: 'site_main' | 'site_ad' | string
  is_active: boolean
  created_at: string
  updated_at: string
  starts_at: string
  expires_at: string
}
export type BannersResponse = PaginatedResponse<Banner>

export interface Category {
  id: number
  name: LocaleText
  slug: string
  image: string
  parent_id?: number | null
  children?: Category[]
  is_active: boolean
}

export interface Brand {
  id: number
  name: string
  slug: string
  image: string
  is_active: boolean
  order: number
}
export interface IAddress {
  id: number
  user_id: number
  name: string
  created_at: string
  updated_at: string
  district_id: number
  region_id: number
}
