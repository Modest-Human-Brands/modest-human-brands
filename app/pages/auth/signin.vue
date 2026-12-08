<script setup lang="ts">
import { Form, useForm } from 'notform'

definePageMeta({
  middleware: ['guest'],
})

const { fetch: refreshSession } = useUserSession()

const form = useForm({ schema: emailFormSchema, initialValues: { email: '', otp: undefined } })
const invalid = computed(() => !emailFormSchema.safeParse(form.values).success)

function onOauthSignIn() {
  console.log('Google sign in requested')
}

const status = ref<'idle' | 'pending'>('idle')
const error = ref<{ message?: string } | null>(null)
const isOTPSent = ref(false)

async function onEmailSignIn() {
  const checked = await form.validate()
  if (checked.issues || status.value === 'pending') return

  status.value = 'pending'
  error.value = null

  try {
    const res = await $fetch('/auth/email', {
      method: 'POST',
      body: checked.value,
    })
    if (res.isSuccess && !checked.value.otp) isOTPSent.value = true

    await refreshSession()
    if (res.navigateTo) await navigateTo(res.navigateTo)
  } catch (err) {
    error.value = err.data || { message: err.message }
  } finally {
    status.value = 'idle'
  }
}
</script>

<template>
  <main class="flex min-h-dvh w-full items-center justify-center p-5">
    <section class="flex w-full max-w-md flex-col gap-5 rounded-2xl bg-dark-500 p-5 shadow-xl ring-1 ring-dark-600" aria-labelledby="login-heading">
      <header>
        <h1 id="login-heading" class="text-lg text-white">Welcome to Modest Human Brands</h1>
        <p class="mt-1 text-light-600 opacity-70">Log in to your account</p>
      </header>
      <!-- Google sign-in -->
      <!-- eslint-disable link-checker/valid-route -->
      <NuxtLink
        to="/auth/google"
        external
        class="focus:ring-yellow-300 flex w-full items-center justify-center gap-1.5 rounded-lg bg-white fill-black px-4 py-3 text-black shadow-sm transition-shadow hover:shadow focus:outline-none focus:ring-2 focus:ring-offset-1"
        aria-label="Sign in with Google"
        @click="onOauthSignIn">
        <!-- eslint-enable link-checker/valid-route -->
        <NuxtIcon name="local:google" class="text-[18px]" />
        <span class="font-medium text-sm">Sign in with Google</span>
      </NuxtLink>
      <div class="flex items-center gap-4 opacity-50">
        <span class="h-px grow bg-light-600"></span>
        <span class="text-xs text-light-600">or</span>
        <span class="h-px grow bg-light-600"></span>
      </div>
      <Form :form="form" class="flex flex-col gap-4" novalidate @submit.prevent="onEmailSignIn">
        <!-- email field -->
        <div class="flex flex-col gap-3">
          <label for="email" class="font-medium block text-sm text-light-600">Email</label>
          <input
            id="email"
            v-model="form.values.email"
            v-bind="form.field('email').events"
            type="email"
            autocomplete="email"
            placeholder="you@email.com"
            :disabled="isOTPSent"
            class="w-full rounded-lg bg-transparent px-4 py-3 text-light-600 ring-2 ring-dark-600 placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-accent-400 focus:ring-offset-0"
            :aria-invalid="invalid ? 'true' : 'false'" />
          <p v-if="form.field('email').errors.length" class="text-xs text-alert-500">{{ form.field('email').errors[0]?.message }}</p>
        </div>
        <!-- otp field -->
        <div v-if="isOTPSent" class="flex flex-col gap-3">
          <label for="otp" class="font-medium block text-sm text-light-600">OTP</label>
          <input
            id="otp"
            v-model="form.values.otp"
            v-bind="form.field('otp').events"
            type="text"
            class="w-full rounded-lg bg-transparent px-4 py-3 text-light-600 ring-2 ring-dark-600 placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-accent-400 focus:ring-offset-0"
            :aria-invalid="invalid ? 'true' : 'false'" />
          <p v-if="form.field('otp').errors.length || error" class="text-xs text-alert-500">
            {{ form.field('otp').errors[0]?.message || error?.message }}
          </p>
        </div>
        <!-- continue button -->
        <button
          type="submit"
          :disabled="invalid"
          class="font-medium flex w-full items-center justify-center gap-1.5 rounded-lg py-3 text-base transition-all disabled:cursor-not-allowed disabled:opacity-60"
          :class="!invalid ? 'bg-white text-black' : 'bg-black text-white'">
          <NuxtIcon v-if="status === 'pending'" name="local:loader" class="text-[24px]" />Continue with Email
        </button>
      </Form>
      <!-- subtle footer / link -->
      <div class="text-center text-xs text-white opacity-60">
        <!-- eslint-disable-next-line link-checker/valid-route -->
        By continuing, you agree to our <NuxtLink to="/terms" class="underline">Terms</NuxtLink> and
        <!-- eslint-disable-next-line link-checker/valid-route -->
        <NuxtLink to="/privacy" class="ml-1 underline">Privacy Policy</NuxtLink>.
      </div>
    </section>
  </main>
</template>
