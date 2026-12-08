<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-vue-next';
import { SERVICES_LIST } from '@/data/catalog';
import { scrollToTarget } from '@/composables/useSmoothScroll';

gsap.registerPlugin(ScrollTrigger);

const sectionRef = ref<HTMLElement | null>(null);
const activeServiceId = ref(SERVICES_LIST[0].id);

const activeService = computed(() => {
  return SERVICES_LIST.find((s) => s.id === activeServiceId.value) ?? SERVICES_LIST[0];
});

let ctx: gsap.Context | null = null;

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!sectionRef.value) return;

  ctx = gsap.context(() => {
    gsap.from('.service-reveal', {
      opacity: 0,
      y: 20,
      duration: 0.65,
      stagger: 0.08,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: sectionRef.value,
        start: 'top 78%',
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
    id="services"
    ref="sectionRef"
    class="border-t border-white/10 bg-[#09090B]/55 py-20 sm:py-28"
  >
    <div class="mx-auto max-w-[1280px] px-5 sm:px-8">
      <!-- Editorial Section Header -->
      <div class="service-reveal flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div class="max-w-2xl">
          <p class="text-xs font-medium tracking-[0.14em] text-[#F59E0B]">
            01 · Dịch vụ & Cấu trúc Thiết bị
          </p>
          <h2 class="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-[#F5F5F5]">
            Thiết bị đồng bộ chuẩn sân khấu, không chắp vá
          </h2>
        </div>

        <p class="max-w-md text-sm leading-relaxed text-[#A1A1AA]">
          Mỗi hạng mục ánh sáng, khung truss, trần sao và tủ máy âm thanh đều được tính toán tải trọng, công suất phủ âm và lập trình DMX trước khi đưa đến rạp tiệc.
        </p>
      </div>

      <!-- 2-Column Interactive Architecture Breakdown -->
      <div class="service-reveal mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <!-- Left Navigation List -->
        <div class="lg:col-span-5 flex flex-col border-t border-white/10">
          <button
            v-for="service in SERVICES_LIST"
            :key="service.id"
            type="button"
            class="group flex w-full items-start gap-4 border-b border-white/10 px-4 py-5 text-left transition-colors duration-150 cursor-pointer"
            :class="
              activeServiceId === service.id
                ? 'bg-[#111114] text-[#F5F5F5]'
                : 'bg-transparent text-[#A1A1AA] hover:bg-[#111114]/60 hover:text-[#F5F5F5]'
            "
            @click="activeServiceId = service.id"
          >
            <span
              class="font-mono text-xs pt-1 tabular-nums transition-colors"
              :class="activeServiceId === service.id ? 'text-[#F59E0B]' : 'text-[#A1A1AA]'"
            >
              {{ service.index }}.
            </span>

            <div class="min-w-0 flex-1">
              <div class="text-base font-semibold leading-snug text-[#F5F5F5]">
                {{ service.title }}
              </div>
              <div class="mt-1 text-xs text-[#A1A1AA]">
                {{ service.subtitle }}
              </div>
            </div>

            <ArrowRight
              class="mt-1 h-4 w-4 shrink-0 transition-transform duration-150"
              :class="
                activeServiceId === service.id
                  ? 'translate-x-0.5 text-[#F59E0B]'
                  : 'text-white/25 group-hover:text-white/60'
              "
            />
          </button>
        </div>

        <!-- Right Specification Detail Panel -->
        <div class="lg:col-span-7 rounded-xl border border-white/10 bg-[#111114] p-6 sm:p-8">
          <div class="flex flex-wrap items-baseline justify-between gap-3 border-b border-white/10 pb-5">
            <div>
              <p class="font-mono text-xs text-[#F59E0B]">
                Hạng mục {{ activeService.index }} · Thông số kỹ thuật
              </p>
              <h3 class="mt-1.5 text-xl sm:text-2xl font-semibold text-[#F5F5F5]">
                {{ activeService.title }}
              </h3>
            </div>
          </div>

          <p class="mt-5 text-sm sm:text-base leading-relaxed text-[#A1A1AA]">
            {{ activeService.description }}
          </p>

          <!-- Clean Equipment Specification Table -->
          <div class="mt-7 divide-y divide-white/10 border-y border-white/10">
            <div
              v-for="(spec, idx) in activeService.specs"
              :key="idx"
              class="grid grid-cols-1 gap-2 py-4 sm:grid-cols-12 sm:items-start sm:gap-4"
            >
              <div class="sm:col-span-5">
                <div class="text-sm font-medium text-[#F5F5F5]">{{ spec.name }}</div>
                <div class="mt-0.5 font-mono text-xs text-[#F59E0B] tabular-nums">
                  {{ spec.quantity }}
                </div>
              </div>
              <div class="sm:col-span-7">
                <div class="font-mono text-xs text-[#F5F5F5]/90 tabular-nums">
                  {{ spec.powerOrSpec }}
                </div>
                <div class="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                  {{ spec.role }}
                </div>
              </div>
            </div>
          </div>

          <!-- Proof Metrics Strip Directly Adjacent to Capability Claim -->
          <div class="mt-7 grid grid-cols-3 gap-4">
            <div>
              <div class="font-mono text-lg sm:text-xl font-semibold text-[#F5F5F5] tabular-nums">
                180 phút
              </div>
              <div class="mt-1 text-xs text-[#A1A1AA]">Hoàn tất lắp đặt trước giờ G</div>
            </div>
            <div>
              <div class="font-mono text-lg sm:text-xl font-semibold text-[#F5F5F5] tabular-nums">
                100%
              </div>
              <div class="mt-1 text-xs text-[#A1A1AA]">Thiết bị kiểm định trước xuất kho</div>
            </div>
            <div>
              <div class="font-mono text-lg sm:text-xl font-semibold text-[#F5F5F5] tabular-nums">
                24/7
              </div>
              <div class="mt-1 text-xs text-[#A1A1AA]">Kỹ thuật viên trực suốt tiệc</div>
            </div>
          </div>

          <div class="mt-8 flex justify-end">
            <button
              type="button"
              class="inline-flex h-11 items-center gap-2 rounded-lg bg-[#16161A] border border-white/10 px-5 text-sm font-medium text-[#F5F5F5] transition-colors hover:border-[#F59E0B]/60 hover:text-[#F59E0B] cursor-pointer"
              @click="scrollToTarget('#packages')"
            >
              <span>Xem bảng giá gói dịch vụ</span>
              <ArrowRight class="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
