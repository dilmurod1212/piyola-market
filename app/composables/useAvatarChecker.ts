export const useAvatarChecker = () => {
  const commonStore = useCommonStore()
  const { avatars } = storeToRefs(commonStore)
  type AvatarKey = keyof typeof avatars.value
  const checkAvatar = (name: AvatarKey): string => {
    if (!name) return ''
    if (name.split('/images').length > 1) {
      return name.split('/images')[1] || name
    } else return name
  }

  return { checkAvatar }
}
