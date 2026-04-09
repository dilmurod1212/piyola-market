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

interface IReviewBase {
  id: number
  user_id: number
  product_id: number
  order_id: number
  score: number
  comment: string
  images: string[]
  is_active: boolean
  created_at: string
  updated_at: string
  fake_avatar: string
  fake_name: string
  is_pinned: boolean
  replies: {
    id: string
    parent_id: number
    comment: string
    created_at: string
    user: {
      name: string
      avatar: string | null
    }
  }[]
  reply: string
}
export interface IReviewResponse extends IReviewBase {
  product: IReviewProduct
}

export interface IProductReview extends IReviewBase {
  user: {
    id: number
    name: string
    phone: string
    avatar: string | null
  }
}
