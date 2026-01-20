import type { ReviewPayload } from '~/types/review.types'

export const ReviewService = {
  createReview(id: number, payload: ReviewPayload) {
    return useApi<any>(`v1/_c/products/${id}/reviews`, {
      method: 'POST',
      body: payload
    })
  },
  getPendingReviews(params: any = {}) {
    return useApi<any[]>(`v1/_c/reviews/pending`, {
      query: params
    })
  },
  getMyReviews(params: any = {}) {
    return useApi<any>(`v1/_c/reviews/my`, {
      query: params
    })
  }
}
