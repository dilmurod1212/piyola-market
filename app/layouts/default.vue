<template>
  <div>
    <LayoutHeader />

    <div
      class="min-h-screen"
    >
      <slot />
    </div>

    <LayoutFooter />
    <AppAuthModal />
  </div>
</template>
