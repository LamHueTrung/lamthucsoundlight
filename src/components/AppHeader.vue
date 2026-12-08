<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { Menu, Phone, X } from 'lucide-vue-next';
import { scrollToTarget } from '@/composables/useSmoothScroll';

interface NavLink {
  id: string;
  label: string;
  href: string;
}

const navLinks: NavLink[] = [
  { id: 'hero', label: 'Trang chủ', href: '#hero' },
  { id: 'services', label: 'Dịch vụ', href: '#services' },
  { id: 'projects', label: 'Công trình', href: '#projects' },
  { id: 'packages', label: 'Gói dịch vụ', href: '#packages' },
  { id: 'process', label: 'Quy trình', href: '#process' },
  { id: 'booking', label: 'Liên hệ', href: '#booking' },
];

const isScrolled = ref(false);
const activeSection = ref('hero');
const mobileMenuOpen = ref(false);

function handleScroll(): void {
  isScrolled.value = window.scrollY > 40;

  const viewportPivot = window.scrollY + window.innerHeight * 0.35;
  for (let i = navLinks.length - 1; i >= 0; i--) {
    const link = navLinks[i];
    const el = document.getElementById(link.id);
    if (el && el.offsetTop <= viewportPivot) {
      activeSection.value = link.id;
      break;
    }
  }
}

function navigateTo(href: string): void {
  mobileMenuOpen.value = false;
  scrollToTarget(href, href === '#hero' ? 0 : -72);
}

onMounted(() => {
  handleScroll();
  window.addEventListener('scroll', handleScroll, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll);
});
</script>

<template>
  <header
    class="fixed top-0 left-0 right-0 z-40 pt-safe transition-colors duration-200"
    :class="
      isScrolled || mobileMenuOpen
        ? 'bg-[#09090B]/88 backdrop-blur-md border-b border-white/10'
        : 'bg-transparent border-b border-transparent'
    "
  >
    <div class="mx-auto flex h-14 sm:h-16 max-w-[1280px] items-center justify-between gap-4 sm:gap-8 px-4 sm:px-8">
      <!-- Zone 1: Single-line Brand Wordmark -->
      <a
        href="#hero"
        class="text-sm sm:text-base font-semibold tracking-[0.12em] sm:tracking-[0.14em] text-[#F5F5F5] whitespace-nowrap shrink-0 transition-opacity hover:opacity-90"
        @click.prevent="navigateTo('#hero')"
      >
        LÂM THỨC SOUND & LIGHT
      </a>

      <!-- Zone 2: Concise single-line navigation links -->
      <nav aria-label="Điều hướng chính" class="hidden lg:flex items-center gap-7">
        <a
          v-for="item in navLinks"
          :key="item.id"
          :href="item.href"
          class="relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200"
          :class="
            activeSection === item.id
              ? 'text-[#F5F5F5]'
              : 'text-[#A1A1AA] hover:text-[#F5F5F5]'
          "
          @click.prevent="navigateTo(item.href)"
        >
          {{ item.label }}
          <span
            class="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#F59E0B] transition-transform duration-200 origin-left"
            :class="activeSection === item.id ? 'scale-x-100' : 'scale-x-0'"
          />
        </a>
      </nav>

      <!-- Zone 3: Single Primary Action & Mobile Drawer Trigger -->
      <div class="flex items-center gap-2 sm:gap-3 shrink-0">
        <a
          href="tel:0769373467"
          class="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-[#111114]/80 text-[#F59E0B] transition-transform duration-150 active:scale-95"
          aria-label="Gọi ngay 076.937.3467"
        >
          <Phone class="h-4 w-4" />
        </a>

        <button
          type="button"
          class="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#F59E0B] px-4 py-2 text-xs font-semibold tracking-wide text-[#09090B] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#D97706] cursor-pointer"
          @click="navigateTo('#packages')"
        >
          Dự toán ngay
        </button>

        <button
          type="button"
          class="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-[#111114]/80 text-[#F5F5F5] transition-colors hover:bg-[#16161A] active:scale-95 cursor-pointer"
          :aria-expanded="mobileMenuOpen"
          aria-label="Mở menu điều hướng"
          @click="mobileMenuOpen = !mobileMenuOpen"
        >
          <X v-if="mobileMenuOpen" class="h-5 w-5" />
          <Menu v-else class="h-5 w-5" />
        </button>
      </div>
    </div>

    <!-- Mobile Navigation Drawer -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div
        v-if="mobileMenuOpen"
        class="lg:hidden border-t border-white/10 bg-[#09090B]/96 backdrop-blur-xl px-5 pb-6 pt-3"
      >
        <nav class="flex flex-col" aria-label="Điều hướng di động">
          <a
            v-for="item in navLinks"
            :key="item.id"
            :href="item.href"
            class="flex h-12 items-center justify-between border-b border-white/[0.06] text-base font-medium transition-colors"
            :class="activeSection === item.id ? 'text-[#F59E0B]' : 'text-[#F5F5F5]'"
            @click.prevent="navigateTo(item.href)"
          >
            <span>{{ item.label }}</span>
            <span v-if="activeSection === item.id" class="text-xs text-[#F59E0B]">Đang xem</span>
          </a>
        </nav>

        <div class="mt-5 grid grid-cols-2 gap-2.5">
          <a
            href="tel:0769373467"
            class="flex h-11 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#111114] font-mono text-xs font-semibold text-[#F5F5F5] tabular-nums"
          >
            <Phone class="h-3.5 w-3.5 text-[#F59E0B]" />
            <span>076.937.3467</span>
          </a>
          <a
            href="tel:0879635979"
            class="flex h-11 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#111114] font-mono text-xs font-semibold text-[#F5F5F5] tabular-nums"
          >
            <Phone class="h-3.5 w-3.5 text-[#F59E0B]" />
            <span>087.963.5979</span>
          </a>
        </div>

        <button
          type="button"
          class="mt-3 flex h-12 w-full items-center justify-center rounded-lg bg-[#F59E0B] text-sm font-semibold text-[#09090B] transition-colors hover:bg-[#D97706] cursor-pointer"
          @click="navigateTo('#packages')"
        >
          Dự toán ngay
        </button>
      </div>
    </Transition>
  </header>
</template>
