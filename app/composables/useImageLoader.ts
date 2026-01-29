export const useImageLoader = () => {
  const isLoaded = ref(false)
  const onLoad = () => isLoaded.value = true

  return { isLoaded, onLoad }
}
