<script setup lang="ts">
import gsap from 'gsap'
import Draggable from 'gsap/Draggable'

gsap.registerPlugin(Draggable)

// Props & Emits
const props = withDefaults(defineProps<{
  modelValue?: boolean
  hue?: number
  bounce?: boolean
  bubble?: boolean
  disabled?: boolean
  width?: number
  height?: number
}>(), {
  modelValue: false,
  hue: 144,
  bounce: true,
  bubble: true,
  disabled: false,
  width: 68,
  height: 30
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

// Refs
const toggleRef = ref<HTMLButtonElement | null>(null)
let draggableInstance: Draggable[] | null = null
let isDragging = false

// Computed
const isPressed = computed(() => props.modelValue)
const complete = computed(() => props.modelValue ? 100 : 0)

// Toggle state function
const toggleState = () => {
  if (props.disabled) return

  const toggle = toggleRef.value
  if (!toggle) return

  const pressed = toggle.matches('[aria-pressed=true]')

  // Active holatiga transition bilan o'tish
  toggle.dataset.active = 'true'

  gsap.timeline({
    onComplete: () => {
      toggle.dataset.active = 'false'
      toggle.dataset.pressed = 'false'
      toggle.setAttribute('aria-pressed', String(!pressed))
      emit('update:modelValue', !pressed)
    }
  }).to(toggle, {
    '--complete': pressed ? 0 : 100,
    'duration': 0.2,
    'delay': props.bounce && props.bubble ? 0.25 : 0.1,
    'ease': 'power2.out'
  })
}

// Watch modelValue changes from parent
watch(() => props.modelValue, (newVal) => {
  const toggle = toggleRef.value
  if (!toggle) return

  toggle.setAttribute('aria-pressed', String(newVal))
  gsap.set(toggle, { '--complete': newVal ? 100 : 0 })
}, { immediate: true })

onMounted(() => {
  const toggle = toggleRef.value
  if (!toggle) return

  // Set initial state
  toggle.setAttribute('aria-pressed', String(props.modelValue))
  gsap.set(toggle, { '--complete': complete.value })

  const proxy = document.createElement('div')

  draggableInstance = Draggable.create(proxy, {
    allowContextMenu: true,
    handle: toggle,
    onDragStart() {
      if (props.disabled) return

      isDragging = true

      const bounds = toggle.getBoundingClientRect()
      const pressed = toggle.matches('[aria-pressed=true]')

      this.dragBounds = pressed
        ? bounds.left - this.pointerX
        : bounds.left + bounds.width - this.pointerX

      toggle.dataset.active = 'true'
    },
    onDrag() {
      if (props.disabled) return

      const pressed = toggle.matches('[aria-pressed=true]')
      const dragged = this.x - this.startX

      const complete = gsap.utils.clamp(
        0,
        100,
        pressed
          ? gsap.utils.mapRange(this.dragBounds, 0, 0, 100, dragged)
          : gsap.utils.mapRange(0, this.dragBounds, 0, 100, dragged)
      )

      this.complete = complete

      gsap.set(toggle, {
        '--complete': complete,
        '--delta': Math.min(Math.abs(this.deltaX), 12)
      })
    },
    onDragEnd() {
      if (props.disabled) return

      gsap.fromTo(
        toggle,
        { '--complete': this.complete },
        {
          '--complete': this.complete >= 50 ? 100 : 0,
          'duration': 0.15,
          'onComplete': () => {
            toggle.dataset.active = 'false'
            const newValue = this.complete >= 50
            toggle.setAttribute('aria-pressed', String(newValue))
            emit('update:modelValue', newValue)
            isDragging = false
          }
        }
      )
    },
    onPress() {
      if (props.disabled) return
      this.__pressTime = Date.now()
      isDragging = false
    },
    onRelease() {
      if (props.disabled) return

      this.__releaseTime = Date.now()
      gsap.set(toggle, { '--delta': 0 })

      // Agar drag qilingan bo'lsa, onDragEnd o'zi handle qiladi
      if (isDragging) return

      // Tez click bo'lsa toggle qilamiz
      if (this.__releaseTime - this.__pressTime <= 150) {
        toggleState()
      } else {
        // Click emas, lekin drag ham emas - active ni o'chiramiz
        toggle.dataset.active = 'false'
      }
    }
  })

  // Keyboard support
  toggle.addEventListener('keydown', (e) => {
    if (props.disabled) return
    if (e.key === 'Enter') toggleState()
    if (e.key === ' ') e.preventDefault()
  })

  toggle.addEventListener('keyup', (e) => {
    if (props.disabled) return
    if (e.key === ' ') toggleState()
  })
})

onBeforeUnmount(() => {
  draggableInstance?.forEach(d => d.kill())
})
</script>

<template>
  <button
    ref="toggleRef"
    name="glass-toggle"
    :aria-label="$attrs['aria-label'] || 'toggle'"
    :aria-pressed="isPressed"
    :disabled="disabled"
    :data-bounce="bounce"
    class="liquid-toggle"
    :style="{
      '--hue': hue,
      '--complete': complete,
      '--width': width,
      '--height': height
    }"
  >
    <!-- Knockout backdrop -->
    <div class="knockout">
      <div class="indicator indicator--masked">
        <div class="mask" />
      </div>
    </div>

    <!-- Liquid indicator -->
    <div class="indicator__liquid">
      <div class="shadow" />
      <div class="wrapper">
        <div class="liquids">
          <div class="liquid__shadow" />
          <div class="liquid__track" />
        </div>
      </div>
      <div class="cover" />
    </div>
  </button>
</template>

<style scoped>
:root {
  --transition: 0.2s;
  --ease: ease-out;
}

[data-pressed=true] .liquid__track {
  min-height: calc(var(--height, 60) / 2 * 1px);
}

[data-bounce='true']:has(:is(button:active, [data-pressed="true"])) {
  --transition: 0.6s;
  --ease: linear(
    0 0%,
    0.6091 3.69%,
    1.0259 7.24%,
    1.1733 9.05%,
    1.283 10.92%,
    1.3562 12.87%,
    1.3948 14.95%,
    1.4014 16.03%,
    1.3999 17.16%,
    1.3731 19.64%,
    1.3202 22.27%,
    1.1394 29.39%,
    1.0582 33.17%,
    0.9943 37.45%,
    0.9734 39.64%,
    0.9593 41.92%,
    0.9505 45.08%,
    0.9517 48.7%,
    0.9924 63.02%,
    1.0046 71.2%,
    1.0061 78.24%,
    1 100%
  );
}

.liquid-toggle {
  --unchecked: #E9E9EA;
  --checked: hsl(
    var(--hue, 144),
    calc((8 + (var(--complete) / 100 * (92))) * 1%),
    calc((81 - (var(--complete) / 100 * (81 - 43))) * 1%)
  );
  --control: hsl(300, 100%, 100%);
  --border: calc(var(--height, 60) / 12 * 1px);
  height: calc(var(--height, 60) * 1px);
  width: calc(var(--width, 140) * 1px);
  border-radius: 100px;
  border: 0;
  padding: 0;
  cursor: pointer;
  position: relative;
  overflow: visible;
  container-type: inline-size;
  background: transparent;
  transition: all var(--transition) var(--ease);
  outline-offset: 2px;
}

.liquid-toggle:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.liquid-toggle:focus-visible {
  outline: 4px solid color-mix(in oklch, var(--checked), transparent 50%);
}

.liquid-toggle:active:not(:disabled) {
  outline: none;
}

.liquid-toggle[data-active='true']:focus-visible {
  outline: 4px solid #fff;
}

.indicator {
  border-radius: 100px;
  pointer-events: none;
  height: 100%;
  width: 100%;
  background: var(--checked);
  position: absolute;
  top: 50%;
  scale: 1;
  left: 50%;
  translate: -50% -50%;
}

.knockout {
  height: calc(var(--height, 60) * 1px);
  width: calc(var(--width, 140) * 1px);
  border-radius: 100px;
  position: absolute;
  inset: 0;
  will-change: filter, scale;
  transform: translate3d(0, 0, 0);
}

.indicator--masked {
  background: var(--checked);
  z-index: 12;
  height: 100%;
  width: 100%;
  translate: -50% -50%;
  container-type: inline-size;
}

.indicator--masked .mask {
  position: absolute;
  height: calc(100% - (2 * var(--border)));
  width: calc(60% - (2 * var(--border)));
  top: 50%;
  background: #fff;
  left: var(--border);
  border-radius: 100px;
  translate: calc(
    (var(--complete) / 100) * (100cqi - 60cqi - (0 * var(--border)))
  ) -50%;
  transition-property: height, width, margin, scale;
  transition-duration: var(--transition);
  transition-timing-function: var(--ease);
  will-change: height, width, margin;
}

.wrapper {
  position: absolute;
  inset: 0;
  border-radius: 100px;
  clip-path: inset(0 0 0 0 round 100px);
  filter: blur(calc(var(--height, 60) / 10 * 1px));
  transition: filter var(--transition) var(--ease);
}

.liquids {
  position: absolute;
  inset: 0;
  transform: translate3d(0, 0, 0);
  border-radius: 100px;
  overflow: hidden;
}

.liquid__shadow {
  position: absolute;
  inset: 0;
  box-shadow:
    inset 0px 0px calc(var(--height, 60) / 20 * 1px) calc(var(--height, 60) / 15 * 1px) var(--checked),
    inset calc(((var(--complete) / 100) * calc(var(--height, 60) / 7.5 * 1px)) + calc(var(--height, 60) / -15 * 1px)) 0px calc(var(--height, 60) / 20 * 1px) calc(var(--height, 60) / 15 * 1px) var(--checked);
  border-radius: 100px;
}

.liquid__track {
  content: '';
  height: calc((var(--height, 60) * 1px) - (0 * var(--border)));
  width: calc((var(--width, 140) * 1px) - (0 * var(--border)));
  background: var(--checked);
  border-radius: 100px;
  position: absolute;
  top: 50%;
  left: 0;
  transition-property: height, width, filter, left, background;
  transition-duration: var(--transition);
  transition-timing-function: var(--ease);
  translate: calc(
    (var(--complete) / 100) * (100cqi - 100% - (6 * var(--border)))
  ) -50%;
}

[aria-pressed='true']:not([data-active='true']) .liquid__track {
  left: calc(var(--border) * 6);
}

.indicator__liquid {
  position: absolute;
  height: calc(100% - (2 * var(--border)));
  width: calc(60% - (2 * var(--border)));
  container-type: inline-size;
  top: 50%;
  background: #fff;
  left: var(--border);
  border-radius: 100px;
  translate: calc(
    (var(--complete) / 100) * (100cqi - 100% - (2 * var(--border)))
  ) -50%;
  transition-property: scale;
  transition-duration: var(--transition);
  transition-timing-function: var(--ease);
}

.indicator__liquid .shadow {
  opacity: 0;
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 100px;
  box-shadow:
    calc(var(--height, 60) / 60 * 1px) calc(var(--height, 60) / -60 * 1px) calc(var(--height, 60) / 30 * 1px) hsl(0 0% 100% / 0.5) inset,
    0px calc(var(--height, 60) / -60 * 1px) calc(var(--height, 60) / 30 * 1px) hsl(0 0% 100% / 0.5) inset,
    calc(var(--height, 60) / -60 * 1px) calc(var(--height, 60) / -60 * 1px) calc(var(--height, 60) / 30 * 1px) hsl(0 0% 100% / 0.5) inset,
    calc(var(--height, 60) / 60 * 1px) calc(var(--height, 60) / 60 * 1px) calc(var(--height, 60) / 30 * 1px) hsl(0 0% 30% / 0.5) inset,
    calc(var(--height, 60) / -7.5 * 1px) calc(var(--height, 60) / 15 * 1px) calc(var(--height, 60) / 6 * 1px) calc(var(--height, 60) / -10 * 1px) hsl(0 0% 30% / 0.25) inset,
    calc(var(--height, 60) / -60 * 1px) calc(var(--height, 60) / 60 * 1px) calc(var(--height, 60) / 10 * 1px) hsl(0 0% 30% / 0.25) inset,
    calc(var(--height, 60) / -60 * 1px) calc(var(--height, 60) / -60 * 1px) calc(var(--height, 60) / 7.5 * 1px) hsl(0 0% 60% / 0.15),
    calc(var(--height, 60) / 60 * 1px) calc(var(--height, 60) / 60 * 1px) calc(var(--height, 60) / 30 * 1px) hsl(0 0% 30% / 0.15),
    calc(var(--height, 60) / 30 * 1px) calc(var(--height, 60) / 30 * 1px) calc(var(--height, 60) / 10 * 1px) hsl(0 0% 30% / 0.15),
    calc(var(--height, 60) / -30 * 1px) calc(var(--height, 60) / -60 * 1px) calc(var(--height, 60) / 30 * 1px) hsl(0 0% 100% / 0.25) inset,
    calc(var(--height, 60) / 20 * 1px) calc(var(--height, 60) / 10 * 1px) calc(var(--height, 60) / 3.75 * 1px) calc(var(--height, 60) / -10 * 1px) hsl(0 0% 30% / 0.5);
  z-index: 20;
  transition: opacity var(--transition) var(--ease);
}

.indicator__liquid .cover {
  content: '';
  position: absolute;
  inset: 0;
  background: white;
  border-radius: 100px;
  transition: all var(--transition) var(--ease);
}

/* Active state transitions */
[data-active='true'] .indicator--masked .mask,
.liquid-toggle:active:not(:disabled) .indicator--masked .mask {
  height: calc((100% - (2 * var(--border))) * (1.65 - (var(--delta, 0) * 0.025)));
  width: calc((60% - (2 * var(--border))) * (1.65 + (var(--delta, 0) * 0.025)));
  margin-left: calc((60% - (2 * var(--border))) * ((.65 + (var(--delta, 0) * 0.025)) * -0.5));
}

[data-active='true'] .indicator__liquid,
.liquid-toggle:active:not(:disabled) .indicator__liquid {
  scale: calc(1.65 + (var(--delta, 0) * 0.025)) calc(1.65 - (var(--delta, 0) * 0.025));
}

[data-active='true'] .wrapper,
.liquid-toggle:active:not(:disabled) .wrapper {
  filter: blur(0px);
}

[data-active='true'] .indicator__liquid .shadow,
.liquid-toggle:active:not(:disabled) .indicator__liquid .shadow {
  opacity: 1;
}

[data-active='true'] .indicator__liquid .cover,
.liquid-toggle:active:not(:disabled) .indicator__liquid .cover {
  opacity: 0;
}

[data-active='true'] .indicator__liquid .liquid__track,
.liquid-toggle:active:not(:disabled) .indicator__liquid .liquid__track {
  left: calc(var(--border) * 3);
  height: calc((var(--height, 60) * 1px) - (6 * var(--border)));
}
</style>
