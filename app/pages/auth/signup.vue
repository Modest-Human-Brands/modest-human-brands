<script setup lang="ts">
import { Form, useForm } from 'notform'

definePageMeta({
  middleware: ['guest'],
})

const form = useForm({
  schema: userFormSchema,
  initialValues: {
    name: '',
    dob: '',
    gender: 'male',
    phone: '',
    organizationId: '',
  },
})

const orgForm = useForm({
  schema: organizationFormSchema,
  initialValues: {
    name: '',
    foundedYear: new Date().getFullYear(),
    invites: [],
  },
})

const isCreatingOrg = computed(() => form.values.organizationId === 'create-new')
const invalid = computed(() => !userFormSchema.safeParse(form.values).success)
const inviteEmail = ref('')

const { data: organizations } = useFetch('/api/organization', {
  method: 'GET',
})

const errorOf = (path: keyof UserFormData) => form.field(path).errors[0]?.message
const orgErrorOf = (path: keyof OrganizationFormData) => orgForm.field(path).errors[0]?.message

function addInvite() {
  if (inviteEmail.value && inviteEmail.value.includes('@')) {
    orgForm.values.invites = [...(orgForm.values.invites || []), inviteEmail.value]
    inviteEmail.value = ''
  }
}

function removeInvite(index: number) {
  orgForm.values.invites = orgForm.values.invites?.filter((_, i) => i !== index)
}

const { status, execute } = useFetch('/api/user', {
  method: 'POST',
  body: computed(() => ({
    ...form.values,
    ...(isCreatingOrg.value && { organization: orgForm.values }),
  })),
  immediate: false,
  watch: false,
})

async function onSubmit() {
  const checked = await form.validate()

  if (isCreatingOrg.value) {
    const orgChecked = await orgForm.validate()
    if (orgChecked.issues) return
  }

  if (checked.issues || status.value === 'pending') return

  await execute()

  if (status.value === 'success') {
    await navigateTo('/dashboard')
  }
}
</script>

<template>
  <main class="flex min-h-dvh w-full items-center justify-center p-5">
    <section class="flex w-full max-w-2xl flex-col gap-6 rounded-2xl bg-dark-500 p-6 shadow-xl ring-1 ring-dark-600" aria-labelledby="signup-heading">
      <header>
        <h1 id="signup-heading" class="text-xl text-white">Sign up</h1>
        <p class="mt-1 text-light-600">Fill out the form to apply as a user</p>
      </header>
      <Form :form="form" class="flex flex-col gap-5" novalidate @submit.prevent="onSubmit">
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <!-- Name -->
          <div class="flex flex-col gap-3">
            <label for="name" class="font-medium text-sm text-light-600 after:ml-1 after:text-alert-500 after:content-['*']">Full name</label>
            <input
              id="name"
              v-model="form.values.name"
              v-bind="form.field('name').events"
              type="text"
              autocomplete="name"
              placeholder="Your full name"
              class="w-full rounded-lg bg-transparent px-4 py-3 text-light-600 ring-2 ring-dark-600 placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-accent-400 focus:ring-offset-0"
              :aria-invalid="errorOf('name') ? 'true' : 'false'" />
            <p v-if="errorOf('name')" class="text-xs text-alert-500">{{ errorOf('name') }}</p>
          </div>
          <!-- DOB -->
          <div class="flex flex-col gap-3">
            <label for="dob" class="font-medium text-sm text-light-600 after:ml-1 after:text-alert-500 after:content-['*']">Date of birth</label>
            <input
              id="dob"
              v-model="form.values.dob"
              v-bind="form.field('dob').events"
              type="date"
              placeholder="YYYY-MM-DD"
              class="w-full rounded-lg bg-transparent px-4 py-3 text-light-600 ring-2 ring-dark-600 placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-accent-400 focus:ring-offset-0"
              :aria-invalid="errorOf('dob') ? 'true' : 'false'" />
            <p v-if="errorOf('dob')" class="text-xs text-alert-500">{{ errorOf('dob') }}</p>
          </div>
          <!-- Gender -->
          <div class="flex flex-col gap-3">
            <label class="font-medium text-sm text-light-600 after:ml-1 after:text-alert-500 after:content-['*']">Gender</label>
            <div class="mt-2 flex gap-3">
              <label class="inline-flex items-center gap-2">
                <input v-model="form.values.gender" v-bind="form.field('gender').events" type="radio" value="male" />
                <span class="text-sm">Male</span>
              </label>
              <label class="inline-flex items-center gap-2">
                <input v-model="form.values.gender" v-bind="form.field('gender').events" type="radio" value="female" />
                <span class="text-sm">Female</span>
              </label>
              <label class="inline-flex items-center gap-2">
                <input v-model="form.values.gender" v-bind="form.field('gender').events" type="radio" value="other" />
                <span class="text-sm">Other</span>
              </label>
            </div>
            <p v-if="errorOf('gender')" class="text-xs text-alert-500">{{ errorOf('gender') }}</p>
          </div>
          <!-- Phone -->
          <div class="flex flex-col gap-3">
            <label for="phone" class="font-medium text-sm text-light-600 after:ml-1 after:text-alert-500 after:content-['*']">Phone</label>
            <input
              id="phone"
              v-model="form.values.phone"
              v-bind="form.field('phone').events"
              type="tel"
              inputmode="tel"
              placeholder="9876543210"
              class="w-full rounded-lg bg-transparent px-4 py-3 text-light-600 ring-2 ring-dark-600 placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-accent-400 focus:ring-offset-0"
              :aria-invalid="errorOf('phone') ? 'true' : 'false'" />
            <p v-if="errorOf('phone')" class="text-xs text-alert-500">{{ errorOf('phone') }}</p>
          </div>
          <!-- Organization -->
          <div class="col-span-full flex flex-col gap-3">
            <label for="organization" class="font-medium text-sm text-light-600 after:ml-1 after:text-alert-500 after:content-['*']"> Organization </label>
            <div class="relative">
              <select
                id="organization"
                v-model="form.values.organizationId"
                v-bind="form.field('organizationId').events"
                class="w-full appearance-none rounded-lg bg-dark-500 px-4 py-3 pr-10 text-light-600 ring-2 ring-dark-600 transition focus:outline-none focus:ring-2 focus:ring-accent-400"
                :class="errorOf('organizationId') ? 'ring-alert-500' : 'ring-dark-600'"
                :aria-invalid="errorOf('organizationId') ? 'true' : 'false'">
                <option value="" disabled class="bg-dark-500 text-white/60">Select an organization</option>
                <option v-for="org in organizations" :key="org.id" :value="org.id" class="bg-dark-500 text-white">
                  {{ org.name }}
                </option>
                <option value="create-new" class="bg-dark-500 text-accent-400">+ Create new organization</option>
              </select>
              <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                <NuxtIcon name="local:chevron-bold" class="rotate-90 text-xl text-white/60" />
              </div>
            </div>
            <p v-if="errorOf('organizationId')" class="text-xs text-alert-500">
              {{ errorOf('organizationId') }}
            </p>
          </div>
          <!-- Organization Creation (Notion-style) -->
          <Transition
            enter-active-class="transition-all duration-300 ease-out"
            enter-from-class="opacity-0 max-h-0"
            enter-to-class="opacity-100 max-h-[600px]"
            leave-active-class="transition-all duration-300 ease-in"
            leave-from-class="opacity-100 max-h-[600px]"
            leave-to-class="opacity-0 max-h-0">
            <div v-if="isCreatingOrg" class="col-span-full flex flex-col gap-5">
              <!-- Organization Name -->
              <div class="flex flex-col gap-3">
                <label for="org-name" class="font-medium text-sm text-light-600 after:ml-1 after:text-alert-500 after:content-['*']"> Organization name </label>
                <input
                  id="org-name"
                  v-model="orgForm.values.name"
                  v-bind="orgForm.field('name').events"
                  type="text"
                  placeholder="Acme Corp"
                  class="w-full rounded-lg bg-transparent px-4 py-3 text-light-600 ring-2 ring-dark-600 placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-accent-400 focus:ring-offset-0"
                  :aria-invalid="orgErrorOf('name') ? 'true' : 'false'" />
                <p v-if="orgErrorOf('name')" class="text-xs text-alert-500">
                  {{ orgErrorOf('name') }}
                </p>
              </div>
              <!-- Founded Year -->
              <div class="flex flex-col gap-3">
                <label for="founded-year" class="font-medium text-sm text-light-600 after:ml-1 after:text-alert-500 after:content-['*']"> Founded year </label>
                <input
                  id="founded-year"
                  v-model="orgForm.values.foundedYear"
                  v-bind="orgForm.field('foundedYear').events"
                  type="number"
                  min="1900"
                  :max="new Date().getFullYear()"
                  placeholder="2020"
                  class="w-full rounded-lg bg-transparent px-4 py-3 text-light-600 ring-2 ring-dark-600 placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-accent-400 focus:ring-offset-0"
                  :aria-invalid="orgErrorOf('foundedYear') ? 'true' : 'false'" />
                <p v-if="orgErrorOf('foundedYear')" class="text-xs text-alert-500">
                  {{ orgErrorOf('foundedYear') }}
                </p>
              </div>
              <!-- Invite Members -->
              <div class="flex flex-col gap-3">
                <label for="invite-email" class="font-medium text-sm text-light-600">
                  Invite team members
                  <span class="ml-1 text-xs text-white/60">(optional)</span>
                </label>

                <div class="flex gap-2">
                  <input
                    id="invite-email"
                    v-model="inviteEmail"
                    type="email"
                    placeholder="colleague@example.com"
                    class="w-full rounded-lg bg-transparent px-4 py-3 text-light-600 ring-2 ring-dark-600 placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-accent-400 focus:ring-offset-0"
                    @keydown.enter.prevent="addInvite" />
                  <button
                    type="button"
                    class="font-medium rounded-lg bg-accent-400/10 px-4 py-2.5 text-sm text-accent-400 ring-2 ring-accent-400/30 transition hover:bg-accent-400/20"
                    @click="addInvite">
                    Add
                  </button>
                </div>

                <div v-if="orgForm.values.invites && orgForm.values.invites.length > 0" class="mt-2 flex gap-2">
                  <div
                    v-for="(email, index) in orgForm.values.invites"
                    :key="email"
                    class="group flex items-center gap-2 rounded-lg bg-accent-400/10 px-3 py-1.5 text-sm text-accent-400 ring-1 ring-accent-400/30">
                    <span>{{ email }}</span>
                    <button type="button" class="text-accent-400/60 transition hover:text-alert-500" @click="removeInvite(index)">
                      <NuxtIcon name="local:cross" class="text-base" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </Transition>
        </div>
        <!-- Actions -->
        <button
          type="submit"
          :disabled="invalid"
          class="font-medium flex w-full items-center justify-center gap-1.5 rounded-lg py-3 text-base transition-all disabled:cursor-not-allowed disabled:opacity-60"
          :class="!invalid ? 'bg-white text-black' : 'bg-black text-white'">
          <NuxtIcon v-if="status === 'pending'" name="local:loader" class="text-[24px]" />Submit
        </button>
      </Form>
    </section>
  </main>
</template>
