import type { LocaleText } from './core.types'

export interface Region {
  id: number
  name: LocaleText
  soato: string
  created_at: string
  updated_at: string
}

export interface District {
  id: number
  region_id: number
  name: LocaleText
  soato: string
  created_at: string
  updated_at: string
}

export interface PaymentProvider {
  id: number
  logo: string
  name: LocaleText
  code: string
  status: boolean
  created_at: string
  updated_at: string
  type: 'online_payment' | 'installment'
  commissions: []
}

export interface IApiResponse<T> {
  total: number
  from: number
  per_page: number
  data: T[]
  last_page: number

}

export interface IAvatars {
  dove: string
  panda: string
  eagle: string
  fullMoonFace: string
  newMoonFace: string
  bear: string
  hamster: string
  alien: string
  babyChick: string
  collision: string
  fire: string
}
export type IAvatar = keyof IAvatars

export interface IFilterData {
  brand_id: number[]
  attributes: number[]
  min_price: string | undefined
  max_price: string | undefined
  sort?: 'popular' | 'price_asc' | 'price_desc' | 'newest' | ''
}
