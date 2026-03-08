export const useAvatarChecker = () => {
  const commonStore = useCommonStore()
  const { avatars } = storeToRefs(commonStore)
  type AvatarKey = keyof typeof avatars.value
  const checkAvatar = (name: AvatarKey): string => {
    if (!name) return ''
    if (Object.hasOwn(avatars.value, name)) return avatars.value[name]
    else return name
  }

  return { checkAvatar }
}
