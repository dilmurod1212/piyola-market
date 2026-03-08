<template>
  <button
    name="glass button"
    aria-label="glass-button"

    class="liquidGlass-wrapper button shrink-0 flex-center "
    :class="[`button-${size}`, { 'button-rounded': rounded }]"
  >
    <div class="liquidGlass-effect" />
    <div class="liquidGlass-tint" />
    <div class="liquidGlass-shine" />
    <!--    <div class="relative z-20 bg-red-300" /> -->
    <div
      class="relative inset-0 size-full z-40 "
      v-bind="$attrs"
    >
      <slot />
    </div>
  </button>
</template>

<script setup lang="ts">
defineEmits<{
  click: [e: MouseEvent]
}>()

const { size } = withDefaults(defineProps<{
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  disabled?: boolean
  rounded?: boolean
}>(), {
  size: 'md',
  disabled: false,
  rounded: false
})
</script>

<style scoped>
/* LIQUID GLASS STYLES */

.liquidGlass-wrapper {
  position: relative;
  display: flex;
  font-weight: 600;
  overflow: hidden;

  color: black;
  cursor: pointer;

  box-shadow: 0 6px 6px rgba(0, 0, 0, 0.2), 0 0 20px rgba(0, 0, 0, 0.1);

  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 2.2);
}

.liquidGlass-effect {
  position: absolute;
  z-index: 0;
  inset: 0;

  backdrop-filter: blur(1px);
  //filter: url(#glass-distortion);
  overflow: hidden;
  isolation: isolate;
}

.liquidGlass-tint {
  z-index: 10;
  position: absolute;
  inset: 0;
  background: rgba(255, 255, 255, 0.1);
}

.liquidGlass-shine {
  position: absolute;
  inset: 0;
  z-index: 2;

  overflow: hidden;
  box-shadow: inset 1px 1px 1px 0 rgba(255, 255, 255, 0.9),
  inset 2px 1px 0px 2px rgba(255, 255, 255, 0.6),
  inset 0 0 1px 1px rgba(255, 255, 255, 0.9),
  inset 0 -2px 2px 4px rgba(255, 255, 255, 0.6);
}

/* Default border-radius: 16px */

.button-xs,
.button-xs > div {
  border-radius: 16px;
}

.button-sm,
.button-sm > div {
  border-radius: 16px;
}

.button-md,
.button-md > div {
  border-radius: 16px;
}

.button-lg,
.button-lg > div {
  border-radius: 16px;
}

.button-xl,
.button-xl > div {
  border-radius: 16px;
}

/* rounded prop: override to 100% */

.button-rounded,
.button-rounded > div {
  border-radius: 100%;
}

/* Nuxt UI v4 size tokens */

.button-xs {
  padding: 0.25rem 0.5rem;        /* py-1 px-2 */
  font-size: 0.75rem;             /* text-xs */
  gap: 0.25rem;                   /* gap-1 */
}

.button-sm {
  padding: 0.375rem 0.625rem;     /* py-1.5 px-2.5 */
  font-size: 0.75rem;             /* text-xs */
  gap: 0.375rem;                  /* gap-1.5 */
}

.button-md {
  padding: 0.375rem 0.625rem;     /* py-1.5 px-2.5 */
  font-size: 0.875rem;            /* text-sm */
  gap: 0.375rem;                  /* gap-1.5 */
}

.button-lg {
  padding: 0.5rem 0.75rem;        /* py-2 px-3 */
  font-size: 0.875rem;            /* text-sm */
  gap: 0.5rem;                    /* gap-2 */
}

.button-xl {
  padding: 0.5rem 0.75rem;        /* py-2 px-3 */
  font-size: 1rem;                /* text-base */
  gap: 0.5rem;                    /* gap-2 */
}

.button:hover {
  opacity: 0.8;
}
.button:active{
  transform: scale(0.95);
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 2.2);
}
</style>
