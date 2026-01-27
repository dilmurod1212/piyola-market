<template>
  <div class="flex flex-col min-h-screen max-md:bg-gray-50">
    <LayoutHeader class="max-md:hidden" />

    <div
      class="max-md:grow h-full md:min-h-screen max-md:pb-18"
    >
      <slot />
    </div>
    <div>
      <LayoutFooter class="max-md:hidden" />
      <LayoutMobileNavigation class="md:hidden" />
    </div>
  </div>
</template>
