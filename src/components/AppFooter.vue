<script setup lang="ts">
import { scrollToTarget } from '@/composables/useSmoothScroll';

const links = [
  { label: 'Trang chủ', href: '#hero' },
  { label: 'Dịch vụ', href: '#services' },
  { label: 'Công trình', href: '#projects' },
  { label: 'Gói dịch vụ', href: '#packages' },
  { label: 'Quy trình', href: '#process' },
  { label: 'Liên hệ', href: '#booking' },
];
</script>

<template>
  <footer class="border-t border-white/10 bg-[#050505] pb-24 pt-14 lg:pb-14">
    <div class="mx-auto max-w-[1280px] px-5 sm:px-8">
      <div class="grid grid-cols-1 gap-10 md:grid-cols-12">
        <div class="md:col-span-5">
          <img
            src="/assets/aistudio/4e3beb37ce934ecd1782_4db3626d.jpg"
            alt="Lâm Thức Sound & Light — 076.937.3467 - 087.963.5979"
            referrerpolicy="no-referrer"
            class="h-24 w-auto object-contain mix-blend-lighten"
          />
          <p class="mt-3 max-w-sm text-sm leading-relaxed text-[#A1A1AA]">
            Lâm Thức Sound & Light — Đơn vị thiết kế, cung cấp và thi công hệ thống âm thanh – ánh sáng sân khấu, trần sao LED và khung truss cho tiệc cưới, sinh nhật và sự kiện.
          </p>
        </div>

        <div class="md:col-span-3">
          <p class="text-xs font-semibold text-[#F5F5F5]">Điều hướng</p>
          <ul class="mt-3 space-y-2.5 text-sm text-[#A1A1AA]">
            <li v-for="item in links" :key="item.href">
              <a
                :href="item.href"
                class="transition-colors hover:text-[#F5F5F5]"
                @click.prevent="scrollToTarget(item.href, item.href === '#hero' ? 0 : -72)"
              >
                {{ item.label }}
              </a>
            </li>
          </ul>
        </div>

        <div class="md:col-span-4">
          <p class="text-xs font-semibold text-[#F5F5F5]">Liên hệ đặt lịch</p>
          <div class="mt-3 space-y-2 text-sm text-[#A1A1AA]">
            <p>
              Hotline 1:
              <a href="tel:0769373467" class="font-mono text-[#F5F5F5] hover:text-[#F59E0B] tabular-nums">
                076.937.3467
              </a>
            </p>
            <p>
              Hotline 2:
              <a href="tel:0879635979" class="font-mono text-[#F5F5F5] hover:text-[#F59E0B] tabular-nums">
                087.963.5979
              </a>
            </p>
            <p>Hỗ trợ tư vấn & khảo sát: 08:00 – 22:00 (Thứ 2 – Chủ nhật)</p>
          </div>
        </div>
      </div>

      <div class="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-[#A1A1AA] sm:flex-row sm:items-center sm:justify-between">
        <p>© 2026 Lâm Thức Sound & Light. Bảo lưu mọi quyền.</p>
        <p>Âm thanh · Ánh sáng · Thi công Sân khấu Sự kiện</p>
      </div>
    </div>
  </footer>
</template>
