<template>
  <section class="guestbook section section--accent">
    <SectionCornerPatterns
      :show-bottom-left="false"
      top-right-placement="header"
      top-right-flower="1"
    />
    <SectionHeader :eyebrow="t.guestbook.eyebrow" :title="t.guestbook.title" />

    <button type="button" class="btn-outline guestbook__view" @click="viewModalOpen = true">
      {{ t.guestbook.viewOpen }}
    </button>

    <GuestbookViewModal
      :open="viewModalOpen"
      :messages="messages"
      @close="viewModalOpen = false"
    />
  </section>
</template>

<script setup>
import { ref } from 'vue'
import { useInvitationContent } from '../composables/useInvitationContent'
import messages from '../data/guestbook.json'
import GuestbookViewModal from './GuestbookViewModal.vue'
import SectionCornerPatterns from './SectionCornerPatterns.vue'
import SectionHeader from './SectionHeader.vue'

const { t } = useInvitationContent()
const viewModalOpen = ref(false)
</script>

<style scoped>
.invitation > .guestbook.section {
  min-height: 0;
}

.guestbook :deep(.section-corner-patterns__tr) {
  top: calc(4.75rem * var(--inv-ratio) - 80px * var(--inv-ratio));
  right: calc(-0.5rem * var(--inv-ratio) + 300px * var(--inv-ratio));
  transform: scale(0.8);
  transform-origin: top right;
}

.guestbook__view {
  width: 100%;
}
</style>
