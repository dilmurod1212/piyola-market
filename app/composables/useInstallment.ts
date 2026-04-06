// composables/useInstallment.ts

import type { ProductCalculation, CalculationPeriod } from '~/types/product.types'

// Har bir davr uchun foiz — backdan kelgan qiymatlarni shu yerga qo'ying
const COMMISSION_RATES: Record<number, number> = {
  6: 29,
  12: 44
}

const useInstallment = () => {
  const calculate = (baseAmount: number, period: number): CalculationPeriod => {
    const commission_percent = COMMISSION_RATES[period] ?? 0
    const commission_amount = Math.round(baseAmount * commission_percent / 100)
    const total_amount = baseAmount + commission_amount
    const monthly_payment = Math.round(total_amount / period)

    return {
      base_amount: baseAmount,
      commission_amount,
      commission_percent,
      monthly_payment,
      period,
      total_amount
    }
  }

  const getAll = (baseAmount: number): ProductCalculation => {
    const data = Object.keys(COMMISSION_RATES).map(period =>
      calculate(baseAmount, Number(period))
    )
    return {
      calculations: data
    }
  }

  return { calculate, getAll }
}
export default useInstallment
