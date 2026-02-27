<script setup lang="ts">
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { ShoppingBag, LogOut, Zap } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'

const auth   = useAuthStore()
const router = useRouter()
const route  = useRoute()

const nav = [
  { to: '/products', label: 'Products', icon: ShoppingBag },
] as const

const isActive = (path: string) => route.path.startsWith(path)

function handleLogout(): void {
  auth.logout()
  toast.info('Signed out')
  router.push('/login')
}
</script>

<template>
  <div class="flex h-screen overflow-hidden bg-background">
    <!-- Sidebar -->
    <aside class="flex w-56 flex-col border-r bg-card">
      <!-- Logo -->
      <div class="flex h-14 items-center gap-2.5 border-b px-4">
        <div class="flex h-7 w-7 items-center justify-center rounded-md bg-primary">
          <Zap class="h-4 w-4 text-primary-foreground" />
        </div>
        <span class="text-sm font-semibold">Admin Panel</span>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 space-y-1 p-2 pt-3">
        <RouterLink
          v-for="item in nav"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors"
          :class="isActive(item.to)
            ? 'bg-secondary text-foreground'
            : 'text-muted-foreground hover:bg-accent hover:text-foreground'"
        >
          <component :is="item.icon" class="h-4 w-4" />
          {{ item.label }}
        </RouterLink>
      </nav>

      <!-- User info -->
      <div class="border-t p-2">
        <div class="flex items-center gap-3 rounded-md px-3 py-2">
          <div class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold uppercase">
            {{ auth.user?.name?.[0] ?? 'U' }}
          </div>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium">{{ auth.user?.name ?? 'User' }}</p>
            <p class="truncate text-xs text-muted-foreground">{{ auth.user?.email ?? '' }}</p>
          </div>
          <button
            class="shrink-0 text-muted-foreground transition-colors hover:text-foreground"
            title="Sign out"
            @click="handleLogout"
          >
            <LogOut class="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>

    <!-- Page -->
    <main class="flex flex-1 flex-col overflow-hidden">
      <RouterView />
    </main>
  </div>
</template>
