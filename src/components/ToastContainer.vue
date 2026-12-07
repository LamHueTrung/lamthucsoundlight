<script setup lang="ts">
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-vue-next';
import { useToast } from '@/composables/useToast';

const { toasts, dismissToast } = useToast();
</script>

<template>
  <div
    class="pointer-events-none fixed bottom-20 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5 sm:bottom-6 sm:right-6"
    aria-live="polite"
  >
    <TransitionGroup
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 translate-y-2"
    >
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="obsidian-glass pointer-events-auto flex items-start gap-3 rounded-xl px-4 py-3.5 shadow-2xl"
      >
        <CheckCircle2
          v-if="toast.variant === 'success'"
          class="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]"
        />
        <AlertTriangle
          v-else-if="toast.variant === 'warning'"
          class="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
        />
        <Info v-else class="mt-0.5 h-4 w-4 shrink-0 text-[#A1A1AA]" />

        <div class="min-w-0 flex-1">
          <p class="text-sm font-medium text-[#F5F5F5]">{{ toast.title }}</p>
          <p v-if="toast.detail" class="mt-0.5 text-xs leading-relaxed text-[#A1A1AA]">
            {{ toast.detail }}
          </p>
        </div>

        <button
          type="button"
          class="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#A1A1AA] transition-colors hover:bg-white/10 hover:text-[#F5F5F5] cursor-pointer"
          aria-label="Đóng thông báo"
          @click="dismissToast(toast.id)"
        >
          <X class="h-3.5 w-3.5" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>
