<template>
  <div class="rounded-[20px] p-4 bg-secondary-50 flex gap-4 transition-colors">
    <div class="pt-1">
      <USkeleton class="w-6 h-6 rounded" />
    </div>
    <div class="flex gap-3 flex-1 overflow-hidden">
      <USkeleton class="w-[100px] h-[133px] rounded-xl shrink-0" />
      <div class="flex flex-col justify-between flex-1 min-w-0">
        <div class="space-y-2">
          <div class="flex justify-between items-start gap-4">
            <div class="space-y-2 flex-1">
              <USkeleton class="h-4 w-[90%] rounded" />
              <USkeleton class="h-4 w-[60%] rounded" />
            </div>
            <div class="flex gap-2 shrink-0">
              <USkeleton class="w-8 h-8 rounded-lg" />
              <USkeleton class="w-8 h-8 rounded-lg" />
            </div>
          </div>
          <div class="flex gap-4">
            <USkeleton class="h-3 w-16 rounded" />
            <USkeleton class="h-3 w-16 rounded" />
          </div>
        </div>
        <div class="flex items-center justify-between md:justify-end gap-6 pt-2">
          <USkeleton class="h-6 w-32 rounded" />
          <USkeleton class="h-10 w-[120px] rounded-xl" />
        </div>
      </div>
    </div>
  </div>
</template>
