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
  name: string
  code: string // 'click', 'payme', 'uzum', 'installment'
  logo: string
  is_active: boolean
}
