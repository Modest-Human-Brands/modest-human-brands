<script setup lang="ts">
import { Form, useForm } from 'notform'
import { z } from 'zod'

definePageMeta({
  layout: 'navigation',
  middleware: ['auth'],
})

const isCreating = ref(false)
const form = useForm({
  schema: z.object({
    title: z.string().trim().min(1),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  }),
  initialValues: { title: '', slug: '' },
})

function generateSlug(title: string) {
  form.values.slug = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
}

async function handleCreatePolicy() {
  const checked = await form.validate()
  if (checked.issues) return
  isCreating.value = true
  try {
    await $fetch('/api/compliance', {
      method: 'POST',
      body: checked.value,
    })
    await navigateTo(`/compliance/${checked.value.slug}`)
  } catch (error) {
    console.error('[Compliance] Policy creation failed:', error)
  } finally {
    isCreating.value = false
  }
}
</script>

<template>
  <div class="flex size-full items-center justify-center">
    <div class="max-w-md rounded-2xl bg-dark-500 p-6" @click.stop>
      <h3 class="mb-1 text-lg font-semi-bold text-white">Create Compliance Policy</h3>
      <p class="mb-5 text-xs text-light-500">Draft a new governing document in the system ledger.</p>

      <Form :form="form" class="flex flex-col gap-4" @submit.prevent="handleCreatePolicy">
        <div class="flex flex-col gap-1.5">
          <label class="text-[11px] font-semi-bold uppercase tracking-wider text-light-500">Document Title</label>
          <input
            v-model="form.values.title"
            type="text"
            placeholder="e.g. Service Level Agreement"
            required
            class="rounded-xl border border-white/10 bg-dark-500 px-4 py-2.5 text-sm text-white outline-none focus:border-accent-500"
            @input="generateSlug(form.values.title)" />
        </div>

        <div class="flex flex-col gap-1.5">
          <label class="text-[11px] font-semi-bold uppercase tracking-wider text-light-500">URL Slug</label>
          <input
            v-model="form.values.slug"
            type="text"
            placeholder="service-level-agreement"
            required
            pattern="^[a-z0-9]+(?:-[a-z0-9]+)*$"
            class="font-mono rounded-xl border border-white/10 bg-dark-500 px-4 py-2 text-xs text-light-400 outline-none focus:border-accent-500" />
        </div>

        <div class="mt-4 flex items-center justify-end gap-3">
          <button type="button" class="px-4 py-2 text-xs text-light-500 hover:text-white">Cancel</button>
          <button type="submit" :disabled="isCreating" class="rounded-xl bg-accent-500 px-5 py-2.5 text-xs font-semi-bold text-white disabled:opacity-50">
            {{ isCreating ? 'Creating...' : 'Initialize Document' }}
          </button>
        </div>
      </Form>
    </div>
  </div>
</template>
