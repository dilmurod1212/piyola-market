<template>
  <div class="flex flex-col gap-10 animate-pulse">
    <!-- Top Section: Gallery + Info -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-12">
      <!-- Left: Gallery (6 cols) -->
      <div class="lg:col-span-6 xl:col-span-7 flex flex-col-reverse md:flex-row gap-4 h-[500px] md:h-[600px]">
        <!-- Thumbs Skel -->
        <div class="hidden md:flex flex-col gap-3 w-[80px]">
          <div v-for="i in 4" :key="i" class="w-full h-[95px] rounded-[16px] bg-neutral-200 dark:bg-neutral-800" />
        </div>
        <!-- Main Image Skel -->
        <div class="flex-1 rounded-[30px] bg-neutral-200 dark:bg-neutral-800 h-full" />
      </div>

      <!-- Right: Info (6 cols) -->
      <div class="lg:col-span-6 xl:col-span-5 flex flex-col gap-6">
        <!-- Title & Rating -->
        <div class="space-y-3">
          <div class="h-8 w-3/4 bg-neutral-200 dark:bg-neutral-800 rounded-md" />
          <div class="h-5 w-1/3 bg-neutral-200 dark:bg-neutral-800 rounded-md" />
        </div>

        <!-- Variants: Color -->
        <div class="space-y-3">
          <div class="h-4 w-20 bg-neutral-200 dark:bg-neutral-800 rounded-md" />
          <div class="flex gap-3">
            <div v-for="i in 3" :key="i" class="w-16 h-20 rounded-[12px] bg-neutral-200 dark:bg-neutral-800" />
          </div>
        </div>

        <!-- Variants: Size -->
        <div class="space-y-3">
          <div class="h-4 w-20 bg-neutral-200 dark:bg-neutral-800 rounded-md" />
          <div class="flex gap-3">
            <div v-for="i in 4" :key="i" class="w-12 h-9 rounded-full bg-neutral-200 dark:bg-neutral-800" />
          </div>
        </div>

        <!-- Price Block -->
        <div class="p-5 rounded-[24px] bg-neutral-50 dark:bg-neutral-800/50 flex flex-col gap-4 border border-transparent">
          <div class="h-4 w-10 bg-neutral-200 dark:bg-neutral-700 rounded-md" />
          <div class="h-10 w-1/2 bg-neutral-200 dark:bg-neutral-700 rounded-md" />
          
          <!-- Installment -->
          <div class="h-24 w-full bg-white dark:bg-neutral-800 rounded-[16px] border border-neutral-100 dark:border-neutral-700" />

          <div class="grid grid-cols-2 gap-3 mt-2">
             <div class="h-12 w-full bg-neutral-200 dark:bg-neutral-700 rounded-[14px]" />
             <div class="h-12 w-full bg-neutral-200 dark:bg-neutral-700 rounded-[14px]" />
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom: Reviews/Specs -->
    <div class="grid grid-cols-1 gap-10">
      <div class="h-8 w-40 bg-neutral-200 dark:bg-neutral-800 rounded-md" />
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
         <div v-for="i in 3" :key="i" class="h-40 rounded-[16px] bg-neutral-200 dark:bg-neutral-800" />
      </div>
    </div>
  </div>
</template>
