export interface ReviewPayload {
  score: number
  comment?: string
  images?: string[]
}

export interface IReviewProduct {
  id: number
  name: {
    uz: string
    ru: string
    en: string
  }
  main_image: string
  short_description: {
    uz: string
    ru: string
    en: string
  }
}

export interface IReviewResponse {
  id: number
  user_id: number
  product_id: number
  order_id: number
  score: number
  comment: string
  images: string[]
  is_active: false
  created_at: string
  updated_at: string
  product: IReviewProduct
}
