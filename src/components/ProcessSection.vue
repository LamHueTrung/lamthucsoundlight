<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROCESS_STEPS } from '@/data/catalog';

gsap.registerPlugin(ScrollTrigger);

const sectionRef = ref<HTMLElement | null>(null);
let ctx: gsap.Context | null = null;

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!sectionRef.value) return;

  ctx = gsap.context(() => {
    gsap.from('.process-card', {
      opacity: 0,
      y: 20,
      duration: 0.6,
      stagger: 0.08,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: sectionRef.value,
        start: 'top 80%',
        once: true,
      },
    });
  }, sectionRef.value);
});

onUnmounted(() => {
  ctx?.revert();
});
</script>

<template>
  <section
    id="process"
    ref="sectionRef"
    class="border-t border-white/10 bg-[#09090B]/55 py-20 sm:py-28"
  >
    <div class="mx-auto max-w-[1280px] px-5 sm:px-8">
      <div class="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div class="max-w-xl">
          <p class="text-xs font-medium tracking-[0.14em] text-[#F59E0B]">
            04 · Quy trình Triển khai
          </p>
          <h2 class="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-[#F5F5F5]">
            Đúng tiến độ, gọn dây dẫn và không phát sinh ẩn
          </h2>
        </div>

        <p class="max-w-md text-sm leading-relaxed text-[#A1A1AA]">
          Mọi công trình đều có mốc bàn giao kỹ thuật rõ ràng trước giờ đón khách, đảm bảo không gian sân khấu sẵn sàng kiểm tra âm thanh và ánh sáng từ sớm.
        </p>
      </div>

      <div class="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
        <div
          v-for="step in PROCESS_STEPS"
          :key="step.number"
          class="process-card flex flex-col justify-between bg-[#111114] p-6 sm:p-7"
        >
          <div>
            <div class="flex items-center justify-between gap-2">
              <span class="font-mono text-xs font-semibold text-[#F59E0B] tabular-nums">
                Bước {{ step.number }}
              </span>
              <span class="text-xs text-[#A1A1AA]">{{ step.timing }}</span>
            </div>

            <h3 class="mt-4 text-lg font-semibold leading-snug text-[#F5F5F5]">
              {{ step.title }}
            </h3>

            <p class="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
              {{ step.description }}
            </p>
          </div>

          <div class="mt-6 border-t border-white/10 pt-4 text-xs text-[#F5F5F5]/85">
            <span class="text-[#A1A1AA]">Bàn giao: </span>{{ step.deliverable }}
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
