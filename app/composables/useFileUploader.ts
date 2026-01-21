import type { Ref } from 'vue'

interface UploadOptions {
  file?: File
  url?: string
  onProgress?: (progress: number) => void
  onSuccess?: (response: any) => void
  onError?: (error: Error) => void
}

interface UploadResponse {
  success: boolean
  data?: any
  error?: string
}

export const useFileUploader = () => {
  const isUploading = ref(false)
  const progress = ref(0)
  const error = ref<string | null>(null)
  const uploadedData = ref<any>(null)

  /**
   * URL dan File obyektini yaratish
   */
  async function createFileFromUrl(url: string): Promise<File> {
    try {
      const response = await fetch(url)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const blob = await response.blob()
      const fileName = url.split('/').pop() || 'file'
      const file = new File([blob], fileName, { type: blob.type })

      return file
    } catch (err) {
      throw new Error(`Faylni yuklashda xatolik: ${err instanceof Error ? err.message : 'Noma\'lum xatolik'}`)
    }
  }

  /**
   * Faylni serverga yuklash
   */
  async function uploadFile(options: UploadOptions): Promise<UploadResponse> {
    const { file, url, onProgress, onSuccess, onError } = options

    // Reset state
    isUploading.value = true
    progress.value = 0
    error.value = null
    uploadedData.value = null

    try {
      let fileToUpload: File

      // Agar URL berilgan bo'lsa, faylni yaratish
      if (url) {
        fileToUpload = await createFileFromUrl(url)
      }
      // Agar File berilgan bo'lsa, uni ishlatish
      else if (file) {
        fileToUpload = file
      }
      // Agar hech narsa berilmagan bo'lsa
      else {
        throw new Error('File yoki URL talab qilinadi')
      }

      // FormData yaratish
      const formData = new FormData()
      formData.append('file', fileToUpload)
      const token = useCookie('auth_token')
      // Upload qilish
      const response = await useApi('/v1/upload', {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token.value}`
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            )
            progress.value = percentCompleted
            onProgress?.(percentCompleted)
          }
        }
      })

      // Success
      uploadedData.value = response
      onSuccess?.(response)

      return {
        success: true,
        data: response
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Faylni yuklashda xatolik yuz berdi'
      error.value = errorMessage
      onError?.(err instanceof Error ? err : new Error(errorMessage))

      return {
        success: false,
        error: errorMessage
      }
    } finally {
      isUploading.value = false
    }
  }

  /**
   * Bir nechta fayllarni yuklash
   */
  async function uploadMultipleFiles(
    files: File[],
    onProgress?: (fileIndex: number, progress: number) => void
  ): Promise<UploadResponse[]> {
    const results: UploadResponse[] = []

    for (let i = 0; i < files.length; i++) {
      const result = await uploadFile({
        file: files[i],
        onProgress: prog => onProgress?.(i, prog)
      })
      results.push(result)
    }

    return results
  }

  /**
   * State ni reset qilish
   */
  function reset() {
    isUploading.value = false
    progress.value = 0
    error.value = null
    uploadedData.value = null
  }

  return {
    // State
    isUploading: readonly(isUploading),
    progress: readonly(progress),
    error: readonly(error),
    uploadedData: readonly(uploadedData),

    // Methods
    uploadFile,
    uploadMultipleFiles,
    createFileFromUrl,
    reset
  }
}

// Type export
export type { UploadOptions, UploadResponse }
