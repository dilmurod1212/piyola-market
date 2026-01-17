<template>
  <div class="rounded-3xl bg-white shadow dark:bg-neutral-800 space-y-6 p-5">
    <!-- CATEGORIES -->
    <div>
      <USkeleton class="h-5 w-24 mb-4" />
      <div class="space-y-3">
        <div v-for="i in 5" :key="i" class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <USkeleton class="h-4 w-4 rounded" />
            <USkeleton class="h-4 w-32" />
          </div>
          <USkeleton class="h-5 w-5 rounded-full" />
        </div>
      </div>
    </div>

    <!-- BRANDS -->
    <div>
      <USkeleton class="h-5 w-16 mb-4" />
      <div class="space-y-3">
        <div v-for="i in 5" :key="i" class="flex items-center gap-2">
          <USkeleton class="h-4 w-4 rounded" />
          <USkeleton class="h-4 w-24" />
        </div>
      </div>
    </div>

    <!-- PRICE -->
    <div>
      <USkeleton class="h-5 w-12 mb-4" />
      <div class="flex items-center gap-2">
        <USkeleton class="h-8 w-full rounded-md" />
        <span class="text-neutral-400">-</span>
        <USkeleton class="h-8 w-full rounded-md" />
      </div>
    </div>
  </div>
</template>
