<script setup lang="ts">
const props = defineProps<{
  activeSceneIndex: number;
}>();

const emit = defineEmits<{
  selectScene: [index: number];
}>();

const items = [
  { index: 0, label: 'Sân khấu' },
  { index: 1, label: 'Sinh nhật' },
  { index: 2, label: 'Cưới hỏi' },
  { index: 3, label: 'Sự kiện' },
];
</script>

<template>
  <!-- Ultra-Minimal Right-Edge Vertical Chapter Rail (44px Touch Hitboxes, Zero Viewport Clutter) -->
  <nav
    class="flex flex-col items-center gap-1"
    aria-label="Điều hướng chương câu chuyện sân khấu"
  >
    <button
      v-for="item in items"
      :key="item.index"
      type="button"
      class="group flex h-11 w-9 items-center justify-end pr-1 transition-transform duration-150 active:scale-95 cursor-pointer"
      :aria-label="`Chuyển đến ${item.label}`"
      :aria-current="props.activeSceneIndex === item.index ? 'step' : undefined"
      @click="emit('selectScene', item.index)"
    >
      <span
        class="block rounded-full transition-all duration-300"
        :class="
          props.activeSceneIndex === item.index
            ? 'h-7 w-[3px] bg-[#F59E0B]'
            : 'h-2.5 w-[2px] bg-white/35 group-active:bg-white/70'
        "
      />
    </button>
  </nav>
</template>
