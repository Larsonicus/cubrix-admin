<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { Eye, EyeOff, Zap } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { Button }  from '@/components/ui/button'
import { Input }   from '@/components/ui/input'
import { Label }   from '@/components/ui/label'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'

const router = useRouter()
const auth   = useAuthStore()

const login    = ref('')
const password = ref('')
const loading  = ref(false)
const errorMsg = ref('')
const showPwd  = ref(false)

async function handleSubmit(): Promise<void> {
  errorMsg.value = ''
  if (!login.value || !password.value) {
    errorMsg.value = 'Please fill in all fields'
    return
  }
  loading.value = true
  try {
    await auth.login({ login: login.value, password: password.value })
    toast.success('Welcome back!')
    router.push('/products')
  } catch (e: unknown) {
    errorMsg.value = (e as { message?: string }).message ?? 'Login failed'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="relative flex min-h-screen items-center justify-center bg-background">
    <div class="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border))_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] opacity-30" />

    <div class="relative w-full max-w-sm px-4">
      <Card>
        <CardHeader class="space-y-1 pb-4">
          <div class="mb-2 flex items-center gap-2">
            <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Zap class="h-4 w-4 text-primary-foreground" />
            </div>
            <span class="text-sm font-semibold text-muted-foreground">Admin Panel</span>
          </div>
          <CardTitle class="text-2xl">Sign in</CardTitle>
          <CardDescription>Enter your credentials to continue</CardDescription>
        </CardHeader>

        <CardContent>
          <form class="space-y-4" @submit.prevent="handleSubmit">
            <div
              v-if="errorMsg"
              class="rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {{ errorMsg }}
            </div>

            <div class="space-y-2">
              <Label for="login">Login</Label>
              <Input
                id="login"
                v-model="login"
                placeholder="admin"
                autocomplete="username"
                :disabled="loading"
              />
            </div>

            <div class="space-y-2">
              <Label for="password">Password</Label>
              <div class="relative">
                <Input
                  id="password"
                  v-model="password"
                  :type="showPwd ? 'text' : 'password'"
                  placeholder="••••••••"
                  autocomplete="current-password"
                  :disabled="loading"
                />
                <button
                  type="button"
                  class="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                  @click="showPwd = !showPwd"
                >
                  <EyeOff v-if="showPwd" class="h-4 w-4" />
                  <Eye v-else class="h-4 w-4" />
                </button>
              </div>
            </div>

            <Button type="submit" class="w-full" :loading="loading">
              {{ loading ? 'Signing in...' : 'Sign in' }}
            </Button>
          </form>
        </CardContent>

        <CardFooter class="border-t pt-4">
          <p class="w-full text-center text-xs text-muted-foreground">
            Demo: login <code class="font-mono font-medium">admin</code> / password
            <code class="font-mono font-medium">admin123</code>
          </p>
        </CardFooter>
      </Card>
    </div>
  </div>
</template>
