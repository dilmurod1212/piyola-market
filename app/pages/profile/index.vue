<script setup lang="ts">
const localePath = useLocalePath()

definePageMeta({
  middleware: ['checker']
})
navigateTo(localePath('/profile/orders'))
</script>
