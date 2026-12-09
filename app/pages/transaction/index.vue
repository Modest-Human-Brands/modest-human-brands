<script setup lang="ts">
definePageMeta({
  layout: 'navigation-header',
  middleware: ['auth'],
})
</script>

<template>
  <main class="flex size-full overflow-hidden bg-dark-400">
    <div class="flex flex-1 flex-col overflow-y-auto p-2 md:p-4">
      <div class="flex h-full flex-col items-center justify-center text-white/40">
        <NuxtIcon name="local:journal" class="mb-4 text-4xl opacity-50" />
        <p class="text-sm font-semi-bold">No transactions found.</p>
      </div>
    </div>
  </main>
</template>
