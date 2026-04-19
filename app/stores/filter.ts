import { defineStore } from 'pinia'
import type { IFilterData } from '~/types/common.types'

const useFilterStore = defineStore('filter', () => {
  const route = useRoute()
  const router = useRouter()
  const arrayKeys = ['brand_id', 'attributes']

  const state = reactive<IFilterData>({
    brand_id: [],
    attributes: [],
    min_price: undefined,
    max_price: undefined,
    sort: ''
  })

  onMounted(() => {
    setFilters()
  })
  watch(state, () => {
    nextTick(() => {
      setQueries()
    })
  }, { flush: 'post' })

  const setQueries = async () => {
    const newQuery = { ...route.query }
    const data = state
    for (const key of Object.keys(data)) {
      const typedKey = key as keyof IFilterData
      const item = data[typedKey]

      if (Array.isArray(item) && arrayKeys.includes(key)) {
        newQuery[typedKey] = item?.length ? item?.join(',') : undefined
      } else {
        newQuery[typedKey] = item ? item : undefined
      }
    }

    await router.replace({ query: newQuery })
  }
  const setFilters = () => {
    const params = route.query
    Object.keys(params).forEach((key) => {
      if (Object.hasOwn(state, key) && !!params[key]) {
        if (arrayKeys.includes(key)) state[key] = params[key].split(',').map(v => Number(v))
        else state[key] = params[key]
      }
    })
  }
  const applyFilters = (data: IFilterData) => {
    state.attributes = data.attributes
    state.min_price = data.min_price
    state.max_price = data.max_price
    state.brand_id = data.brand_id

    const params = { ...state, brand_id: state.brand_id?.length ? state.brand_id?.join(',') : undefined, attributes: state.attributes?.length ? state.attributes?.join(',') : undefined }
    router.replace({ query: params })
  }
  const clearFilters = async () => {
    await router.replace({ query: {} })
    state.brand_id = []
    state.attributes = []
    state.min_price = undefined
    state.max_price = undefined
    state.sort = ''
  }

  return {
    state,
    applyFilters,
    clearFilters,
    setFilters,
    setQueries
  }
})
export default useFilterStore
