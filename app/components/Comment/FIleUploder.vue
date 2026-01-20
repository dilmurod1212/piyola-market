<script setup lang="ts">
import * as z from 'zod'
import { createObjectUrl } from '~/utils'

interface Props {
  maxFileSize?: number
  maxFiles?: number
  preview?: boolean
  accept?: string
  multiple?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  maxFiles: 6,
  maxFileSize: 10,
  preview: true,
  accept: 'image/*,video/*',
  multiple: true
})

const MAX_FILE_SIZE = props.maxFileSize * 1024 * 1024 // 2MB
const MAX_FILES = props.maxFiles // Maksimal fayllar soni
const ACCEPTED_FILE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'video/mp4',
  'video/webm',
  'video/quicktime', // .mov
  'video/x-msvideo' // .avi
]

const formatBytes = (bytes: number) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${Math.round(bytes / Math.pow(k, i) * 100) / 100} ${sizes[i]}`
}

const schema = z.object({
  files: z
    .array(
      z.instanceof(File, {
        message: 'Iltimos, fayl tanlang.'
      })
        .refine(file => file.size <= MAX_FILE_SIZE, {
          message: `Fayl hajmi juda katta. Iltimos, ${formatBytes(MAX_FILE_SIZE)} dan kichik fayl yuklang.`
        })
        .refine(file => ACCEPTED_FILE_TYPES.includes(file.type), {
          message: 'Iltimos, to\'g\'ri fayl formatini yuklang (rasm yoki video).'
        })
    )
    .max(MAX_FILES, {
      message: `Maksimal ${MAX_FILES} ta fayl yuklash mumkin.`
    })
    .optional()
})

type Schema = z.output<typeof schema>

// const state = reactive({
//   files: []
// })
const files = defineModel<File<Schema>>('files')

const toast = useToast()
const fileInputRef = ref<HTMLInputElement>()

function isVideo(file: File): boolean {
  return file.type.startsWith('video/')
}

function validateFile(file: File): { valid: boolean, error?: string } {
  // File type check
  if (!ACCEPTED_FILE_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: 'Iltimos, to\'g\'ri fayl formatini yuklang (rasm yoki video).'
    }
  }

  // File size check
  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: `Fayl hajmi juda katta. Iltimos, ${formatBytes(MAX_FILE_SIZE)} dan kichik fayl yuklang.`
    }
  }

  return { valid: true }
}

function handleFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const newFiles = Array.from(input.files || [])

  // Check max files limit
  const totalFiles = (files.value?.length || 0) + newFiles.length
  if (totalFiles > MAX_FILES) {
    toast.add({
      title: 'Xatolik',
      description: `Maksimal ${MAX_FILES} ta fayl yuklash mumkin.`,
      color: 'error'
    })
    return
  }

  // Validate and filter files
  let validFiles: File[] = []
  const errors: string[] = []

  newFiles.forEach((file) => {
    const validation = validateFile(file)
    if (validation.valid) {
      if (props.multiple)
        validFiles.push(file)
      else validFiles = [file]
    } else {
      errors.push(` ${validation.error}`)
    }
  })

  // Add valid files
  if (validFiles.length > 0) {
    if (props.multiple)
      files.value = [...(files.value || []), ...validFiles]
    else files.value = validFiles
  }

  // Show errors if any
  if (errors.length > 0) {
    toast.add({
      title: 'Fayl yuklashda xatolik',
      description: errors.join('\n'),
      color: 'error',
      duration: 4000
    })
  }

  // Reset input
  if (input) {
    input.value = ''
  }
}

function removeFile(index: number) {
  if (files.value) {
    // URL.revokeObjectURL ni chaqirish memory leak oldini oladi
    const file = files.value[index]
    if (file) {
      URL.revokeObjectURL(createObjectUrl(file))
    }
    files.value.splice(index, 1)
  }
}

function openFileDialog() {
  fileInputRef.value?.click()
}

// Component unmount bo'lganda barcha URL larni tozalash
onUnmounted(() => {
  if (files.value) {
    files.value.forEach((file) => {
      URL.revokeObjectURL(createObjectUrl(file))
    })
  }
})
</script>

<template>
  <UForm
    :schema="schema"
    :state="files"
    class="space-y-4 mt-2"
  >
    <UFormField name="files">
      <input
        ref="fileInputRef"
        type="file"
        :accept="accept"
        :multiple="multiple"
        class="hidden"
        @change="handleFileChange"
      >

      <div
        v-if="files && files.length > 0 && preview"
        class="flex flex-wrap gap-3 mb-4"
      >
        <div
          v-for="(file, index) in files"
          :key="`${file.name}-${index}`"
          class="relative"
        >
          <!-- Video preview -->
          <video
            v-if="isVideo(file)"
            :src="createObjectUrl(file)"
            autoplay
            class="h-[100px] w-[75px] rounded-lg object-cover bg-gray-50 flex-shrink-0"
            muted
          />
          <!-- Image preview -->
          <NuxtImg
            v-else
            :src="createObjectUrl(file)"
            class="h-[100px] w-[75px] rounded-lg object-cover bg-gray-50 flex-shrink-0"
          />

          <!-- Remove button -->
          <div class="absolute right-0 top-0 transform -translate-y-1/2 translate-x-1/2">
            <UButton
              icon="i-lucide-x"
              color="neutral"
              size="xs"
              class="rounded-full w-5 h-5 flex justify-center items-center hover:bg-red-500 transition-colors"
              :ui="{ leadingIcon: 'text-xs' }"
              @click="removeFile(index)"
            />
          </div>

          <!-- Video indicator -->
          <div
            v-if="isVideo(file)"
            class="absolute bottom-1 left-1 bg-gray-50 rounded-[6px] p-1 flex justify-center items-center"
          >
            <UIcon
              name="i-lucide-video"
              class="text-black text-xs"
            />
          </div>
        </div>
      </div>

      <div @click="openFileDialog">
        <slot />
      </div>
    </UFormField>
  </UForm>
</template>
