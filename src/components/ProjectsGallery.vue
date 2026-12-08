<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Images,
  SlidersHorizontal,
  X,
} from 'lucide-vue-next';
import { PROJECT_CASES } from '@/data/catalog';
import { EventCategory, type ProjectCase } from '@/types/stage';
import { useQuoteEstimator } from '@/composables/useQuoteEstimator';
import { useToast } from '@/composables/useToast';
import { scrollToTarget } from '@/composables/useSmoothScroll';

gsap.registerPlugin(ScrollTrigger);

const { applyProjectPreset } = useQuoteEstimator();
const { pushToast } = useToast();

const sectionRef = ref<HTMLElement | null>(null);
const activeFilter = ref<EventCategory>(EventCategory.ALL);
const selectedProject = ref<ProjectCase | null>(null);
const activePhotoIndex = ref(0);
const failedImages = ref<Record<string, boolean>>({});

const filterTabs: Array<{ id: EventCategory; label: string }> = [
  { id: EventCategory.ALL, label: 'Tất cả công trình' },
  { id: EventCategory.WEDDING, label: 'Cưới hỏi' },
  { id: EventCategory.BIRTHDAY, label: 'Tiệc rạp · Thiết bị' },
  { id: EventCategory.CORPORATE, label: 'Sự kiện · Doanh nghiệp' },
];

const filteredProjects = computed(() => {
  if (activeFilter.value === EventCategory.ALL) return PROJECT_CASES;
  return PROJECT_CASES.filter((item) => item.category === activeFilter.value);
});

interface FlatPhotoItem {
  src: string;
  project: ProjectCase;
  photoIndex: number;
}

const allRealPhotos = computed<FlatPhotoItem[]>(() => {
  const seen = new Set<string>();
  const list: FlatPhotoItem[] = [];
  for (const project of filteredProjects.value) {
    const photos = project.gallery && project.gallery.length > 0 ? project.gallery : [project.image];
    photos.forEach((src, idx) => {
      if (!seen.has(src)) {
        seen.add(src);
        list.push({ src, project, photoIndex: idx });
      }
    });
  }
  return list;
});

function openProjectAtPhoto(project: ProjectCase, photoIdx: number): void {
  selectedProject.value = project;
  activePhotoIndex.value = photoIdx;
}

const modalGallery = computed<string[]>(() => {
  if (!selectedProject.value) return [];
  if (selectedProject.value.gallery && selectedProject.value.gallery.length > 0) {
    return selectedProject.value.gallery;
  }
  return [selectedProject.value.image];
});

const activeModalImage = computed(() => {
  return modalGallery.value[activePhotoIndex.value] ?? selectedProject.value?.image ?? '';
});

watch(selectedProject, () => {
  activePhotoIndex.value = 0;
});

function openProject(project: ProjectCase): void {
  selectedProject.value = project;
  activePhotoIndex.value = 0;
}

function stepModalPhoto(delta: number): void {
  const count = modalGallery.value.length;
  if (count <= 1) return;
  activePhotoIndex.value = (activePhotoIndex.value + delta + count) % count;
}

function handleImageError(key: string): void {
  failedImages.value = { ...failedImages.value, [key]: true };
}

function applyProjectToQuote(project: ProjectCase): void {
  applyProjectPreset(
    project.recommendedPackageId,
    project.tableCount,
    project.lightingThemeId,
    project.category
  );
  selectedProject.value = null;
  pushToast(
    'Đã áp dụng cấu hình công trình',
    `Đã cập nhật quy mô ${project.tableCount} bàn và tông ánh sáng tương ứng vào bảng dự toán.`,
    'success'
  );
  scrollToTarget('#packages');
}

function handleKeydown(e: KeyboardEvent): void {
  if (!selectedProject.value) return;
  if (e.key === 'Escape') {
    selectedProject.value = null;
  } else if (e.key === 'ArrowRight') {
    stepModalPhoto(1);
  } else if (e.key === 'ArrowLeft') {
    stepModalPhoto(-1);
  }
}

let ctx: gsap.Context | null = null;

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!sectionRef.value) return;

  ctx = gsap.context(() => {
    gsap.from('.project-reveal', {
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
  window.removeEventListener('keydown', handleKeydown);
  ctx?.revert();
});
</script>

<template>
  <section
    id="projects"
    ref="sectionRef"
    class="border-t border-white/10 bg-[#09090B]/75 py-16 sm:py-24"
  >
    <div class="mx-auto max-w-[1280px] px-5 sm:px-8">
      <!-- Header + Interactive Filter Controls -->
      <div class="project-reveal flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div class="max-w-xl">
          <p class="text-xs font-medium tracking-[0.14em] text-[#F59E0B]">
            02 · Công trình Thực tế
          </p>
          <h2 class="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-[#F5F5F5]">
            Hình ảnh thi công thực tế của Lâm Thức Sound & Light
          </h2>
          <p class="mt-2.5 text-sm leading-relaxed text-[#A1A1AA]">
            Toàn bộ hình ảnh chụp trực tiếp tại các tiệc cưới, sân khấu rạp, sự kiện thương hiệu và khu vực kỹ thuật vận hành thực tế.
          </p>
        </div>

        <div
          class="flex items-center gap-1 overflow-x-auto rounded-xl border border-white/10 bg-[#111114] p-1"
          role="tablist"
          aria-label="Lọc công trình theo loại sự kiện"
        >
          <button
            v-for="tab in filterTabs"
            :key="tab.id"
            type="button"
            role="tab"
            :aria-selected="activeFilter === tab.id"
            class="h-9 rounded-lg px-3.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer"
            :class="
              activeFilter === tab.id
                ? 'bg-[#16161A] text-[#F5F5F5] border border-white/10'
                : 'text-[#A1A1AA] hover:text-[#F5F5F5]'
            "
            @click="activeFilter = tab.id"
          >
            {{ tab.label }}
          </button>
        </div>
      </div>

      <!-- 3-Column Desktop / 2-Column Tablet / Clean 1-Column Mobile Real Photography Grid -->
      <div class="project-reveal mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        <article
          v-for="project in filteredProjects"
          :key="project.id"
          class="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#111114] transition-transform duration-200 hover:-translate-y-0.5 hover:border-white/20"
        >
          <!-- Real Event Photography 4:3 with Resilient Fallback -->
          <button
            type="button"
            class="relative aspect-[4/3] w-full overflow-hidden bg-[#16161A] text-left cursor-pointer"
            @click="openProject(project)"
          >
            <img
              v-if="!failedImages[project.id]"
              :src="project.image"
              :alt="project.title"
              referrerpolicy="no-referrer"
              loading="lazy"
              class="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
              @error="handleImageError(project.id)"
            />
            <div
              v-else
              class="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#16161A] to-[#09090B] p-6 text-center"
            >
              <SlidersHorizontal class="h-8 w-8 text-[#F59E0B]/70" />
              <p class="mt-3 text-sm font-medium text-[#F5F5F5]">{{ project.title }}</p>
              <p class="mt-1 text-xs text-[#A1A1AA]">{{ project.location }}</p>
            </div>

            <div
              class="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/75 via-transparent to-transparent"
            />
          </button>

          <!-- Clean Unboxed Metadata & Card Copy -->
          <div class="flex flex-1 flex-col justify-between p-5 sm:p-6">
            <div>
              <div class="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#A1A1AA]">
                <span class="text-[#F59E0B]">{{ project.categoryLabel }}</span>
                <span aria-hidden="true">·</span>
                <span class="font-mono tabular-nums">{{ project.tableCount }} bàn</span>
                <template v-if="project.gallery && project.gallery.length > 1">
                  <span aria-hidden="true">·</span>
                  <span class="inline-flex items-center gap-1 font-mono tabular-nums text-[#F5F5F5]/80">
                    <Images class="h-3 w-3 text-[#F59E0B]" />
                    {{ project.gallery.length }} ảnh
                  </span>
                </template>
              </div>

              <h3 class="mt-2.5 text-base sm:text-lg font-semibold leading-snug text-[#F5F5F5]">
                {{ project.title }}
              </h3>

              <p class="mt-2 text-xs sm:text-sm leading-relaxed text-[#A1A1AA]">
                {{ project.summary }}
              </p>
            </div>

            <div class="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <button
                type="button"
                class="inline-flex items-center gap-1 text-xs font-medium text-[#F5F5F5] transition-colors hover:text-[#F59E0B] cursor-pointer"
                @click="openProject(project)"
              >
                <span>Xem bộ ảnh & thiết bị</span>
                <ArrowUpRight class="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                class="inline-flex h-9 items-center rounded-lg border border-white/10 bg-[#16161A] px-3 text-xs font-medium text-[#F5F5F5] transition-colors hover:border-[#F59E0B]/60 hover:text-[#F59E0B] whitespace-nowrap cursor-pointer"
                @click="applyProjectToQuote(project)"
              >
                Áp dụng cấu hình
              </button>
            </div>
          </div>
        </article>
      </div>
    </div>

    <!-- FULL-BLEED EDGE-TO-EDGE REAL PHOTOGRAPHY WALL (ALL 16+ REAL PHOTOS) -->
    <div class="mt-14 w-full">
      <div class="mx-auto mb-5 flex max-w-[1280px] items-end justify-between px-5 sm:px-8">
        <div>
          <p class="font-mono text-xs font-medium tracking-[0.16em] text-[#F59E0B] tabular-nums">
            THƯ VIỆN TRÀN VIỀN · {{ allRealPhotos.length }} ẢNH THỰC TẾ
          </p>
          <h3 class="mt-1.5 text-xl sm:text-2xl font-semibold text-[#F5F5F5]">
            Khoảnh khắc sân khấu &amp; thiết bị thi công thực tế
          </h3>
        </div>
        <span class="hidden sm:inline-block text-xs text-[#A1A1AA]">
          Bấm vào từng ảnh để xem phóng to
        </span>
      </div>

      <div class="grid w-full grid-cols-2 gap-1.5 px-1.5 sm:grid-cols-3 sm:gap-2 sm:px-2 lg:grid-cols-4">
        <button
          v-for="(item, idx) in allRealPhotos"
          :key="item.src"
          type="button"
          class="group relative aspect-[4/3] w-full overflow-hidden bg-[#111114] text-left cursor-pointer"
          :class="idx === 0 || idx === 5 ? 'sm:col-span-2 sm:aspect-[16/9]' : ''"
          @click="openProjectAtPhoto(item.project, item.photoIndex)"
        >
          <img
            :src="item.src"
            :alt="item.project.title"
            referrerpolicy="no-referrer"
            loading="lazy"
            class="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
          />
          <div
            class="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/85 via-transparent to-transparent opacity-80 transition-opacity duration-200 group-hover:opacity-100"
          />
          <div class="pointer-events-none absolute inset-x-0 bottom-0 p-3 sm:p-4">
            <p class="text-[10px] font-medium uppercase tracking-wider text-[#F59E0B]">
              {{ item.project.categoryLabel }}
            </p>
            <p class="mt-0.5 line-clamp-1 text-xs sm:text-sm font-medium text-[#F5F5F5]">
              {{ item.project.title }}
            </p>
          </div>
        </button>
      </div>
    </div>

    <!-- Project Real Photo Lightbox & Specification Modal -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="selectedProject"
          class="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          :aria-label="selectedProject.title"
          @click.self="selectedProject = null"
        >
          <div class="max-h-[92svh] w-full max-w-3xl overflow-y-auto rounded-xl border border-white/15 bg-[#111114] shadow-2xl">
            <!-- Active High-Res Real Photograph Viewer -->
            <div class="relative aspect-[4/3] sm:aspect-[16/10] w-full overflow-hidden bg-[#09090B]">
              <img
                :src="activeModalImage"
                :alt="`${selectedProject.title} — ảnh thực tế ${activePhotoIndex + 1}`"
                referrerpolicy="no-referrer"
                class="h-full w-full object-contain bg-[#09090B]"
              />

              <!-- Close Button -->
              <button
                type="button"
                class="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-[#09090B]/85 text-[#F5F5F5] transition-colors hover:bg-[#16161A] cursor-pointer"
                aria-label="Đóng chi tiết công trình"
                @click="selectedProject = null"
              >
                <X class="h-4 w-4" />
              </button>

              <!-- Prev / Next Gallery Arrows -->
              <template v-if="modalGallery.length > 1">
                <button
                  type="button"
                  class="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-[#09090B]/80 text-[#F5F5F5] transition-colors hover:border-[#F59E0B]/60 cursor-pointer"
                  aria-label="Ảnh trước"
                  @click="stepModalPhoto(-1)"
                >
                  <ChevronLeft class="h-5 w-5" />
                </button>
                <button
                  type="button"
                  class="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-[#09090B]/80 text-[#F5F5F5] transition-colors hover:border-[#F59E0B]/60 cursor-pointer"
                  aria-label="Ảnh tiếp theo"
                  @click="stepModalPhoto(1)"
                >
                  <ChevronRight class="h-5 w-5" />
                </button>
                <div class="absolute bottom-3 right-3 rounded-md bg-[#09090B]/80 px-2.5 py-1 font-mono text-xs text-[#F5F5F5] tabular-nums">
                  {{ activePhotoIndex + 1 }} / {{ modalGallery.length }}
                </div>
              </template>
            </div>

            <!-- Interactive Real Photo Thumbnail Strip -->
            <div
              v-if="modalGallery.length > 1"
              class="flex gap-2 overflow-x-auto border-y border-white/10 bg-[#09090B] px-4 py-3"
            >
              <button
                v-for="(src, idx) in modalGallery"
                :key="src"
                type="button"
                class="relative h-14 w-20 shrink-0 overflow-hidden rounded-md border transition-all cursor-pointer"
                :class="
                  activePhotoIndex === idx
                    ? 'border-[#F59E0B] opacity-100'
                    : 'border-white/10 opacity-55 hover:opacity-90'
                "
                :aria-label="`Xem ảnh thực tế số ${idx + 1}`"
                @click="activePhotoIndex = idx"
              >
                <img
                  :src="src"
                  :alt="`Ảnh thu nhỏ ${idx + 1}`"
                  referrerpolicy="no-referrer"
                  class="h-full w-full object-cover"
                />
              </button>
            </div>

            <div class="p-5 sm:p-7">
              <div class="flex flex-wrap items-center gap-2 text-xs text-[#A1A1AA]">
                <span class="text-[#F59E0B]">{{ selectedProject.categoryLabel }}</span>
                <span aria-hidden="true">·</span>
                <span>{{ selectedProject.location }}</span>
                <span aria-hidden="true">·</span>
                <span class="font-mono tabular-nums">{{ selectedProject.tableCount }} bàn</span>
              </div>

              <h3 class="mt-2 text-xl sm:text-2xl font-semibold text-[#F5F5F5]">
                {{ selectedProject.title }}
              </h3>

              <p class="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                {{ selectedProject.summary }}
              </p>

              <div class="mt-6 grid grid-cols-1 gap-6 border-t border-white/10 pt-6 sm:grid-cols-2">
                <div>
                  <h4 class="text-xs font-semibold uppercase tracking-wider text-[#F5F5F5]">
                    Thiết bị đã triển khai
                  </h4>
                  <ul class="mt-3 space-y-2">
                    <li
                      v-for="(eq, idx) in selectedProject.equipmentUsed"
                      :key="idx"
                      class="flex items-start gap-2 text-xs leading-relaxed text-[#A1A1AA]"
                    >
                      <Check class="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />
                      <span>{{ eq }}</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 class="text-xs font-semibold uppercase tracking-wider text-[#F5F5F5]">
                    Điểm nhấn vận hành
                  </h4>
                  <ul class="mt-3 space-y-2">
                    <li
                      v-for="(item, idx) in selectedProject.highlights"
                      :key="idx"
                      class="flex items-start gap-2 text-xs leading-relaxed text-[#A1A1AA]"
                    >
                      <Check class="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A1A1AA]" />
                      <span>{{ item }}</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div class="mt-7 flex flex-wrap items-center justify-end gap-3 border-t border-white/10 pt-5">
                <button
                  type="button"
                  class="h-11 rounded-lg border border-white/10 px-4 text-sm font-medium text-[#A1A1AA] transition-colors hover:bg-[#16161A] hover:text-[#F5F5F5] cursor-pointer"
                  @click="selectedProject = null"
                >
                  Đóng
                </button>
                <button
                  type="button"
                  class="h-11 rounded-lg bg-[#F59E0B] px-5 text-sm font-semibold text-[#09090B] transition-colors hover:bg-[#D97706] cursor-pointer"
                  @click="applyProjectToQuote(selectedProject)"
                >
                  Áp dụng cấu hình này vào dự toán
                </button>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </section>
</template>
