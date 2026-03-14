export default defineAppConfig({
  ui: {
    toast: {
      slots: {
        root: 'relative group overflow-hidden bg-primary rounded-2xl p-4 flex gap-3 items-center',
        wrapper: 'w-0 flex-1 flex flex-col',
        title: 'text-sm font-medium text-white',
        description: 'text-sm text-gray-400',
        icon: 'shrink-0 size-6',
        avatar: 'shrink-0',
        avatarSize: '2xl',
        actions: 'flex gap-1.5 shrink-0',
        progress: 'hidden',
        close: 'p-0 my-auto h-max text-gray-400 hover:text-white'
      },
      variants: {
        color: {
          success: {
            root: '',
            icon: 'text-green-500'
          },
          warning: {
            root: '',
            icon: 'text-yellow-600'
          },
          error: {
            root: '',
            icon: 'text-red-500'
          }
        },
        orientation: {
          horizontal: {
            root: 'items-center',
            actions: 'items-center'
          },
          vertical: {
            root: 'items-center',
            actions: 'items-start mt-2.5'
          }
        },
        title: {
          true: {
            description: 'mt-1'
          }
        }
      },
      defaultVariants: {
        color: 'success'
      }
    },
    drawer: {
      compoundVariants: [
        {
          direction: 'bottom',
          inset: false,
          class: {
            content: 'inset-x-0 bottom-0 rounded-t-3xl'
          }
        }
      ]
    },
    button: {
      compoundVariants: [
        {
          color: 'neutral',
          variant: 'soft',
          class: 'text-default bg-[#EAEAEA] hover:bg-secondary-400 active:bg-secondary-500 focus:outline-none focus-visible:bg-accented/75 disabled:bg-elevated aria-disabled:bg-elevated'
        }

      ]
    },
    modal: {
      slots: {
        content: 'rounded-3xl! divide-none',
        title: 'text-2xl font-semibold',
        close: 'rounded-full bg-[#F4F4F4]'
      }
    },
    colors: {
      primary: 'tima'
    },
    container: {
      base: 'w-full max-w-(--ui-container) mx-auto '
    },
    fonts: {
      sans: ['Space Grotesk', 'sans-serif']
    }
  }
})
