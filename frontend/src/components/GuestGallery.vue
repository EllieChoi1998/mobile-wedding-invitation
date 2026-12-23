<template>
  <section class="guest-gallery section section--white">
    <FloatingPetals section="guest-gallery" />
    <div class="guest-gallery__top">
      <div class="section__divider" />
      <p class="section__eyebrow">{{ t.guestGallery.eyebrow }}</p>
    </div>

    <div class="guest-gallery__body">
      <div class="guest-gallery__inner">
        <h2 class="section__title">{{ t.guestGallery.title }}</h2>
        <p class="section__desc">{{ t.guestGallery.desc }}</p>

        <div class="guest-gallery__upload">
          <p class="guest-gallery__closed">{{ t.guestGallery.uploadClosed }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { useLocale } from '../composables/useLocale'
import FloatingPetals from './FloatingPetals.vue'

const { t } = useLocale()
</script>

<style scoped>
.guest-gallery {
  display: flex;
  flex-direction: column;
}

.guest-gallery__top {
  flex-shrink: 0;
  text-align: center;
}

.guest-gallery__body {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 0;
}

.guest-gallery__inner {
  width: 100%;
  text-align: center;
}

.guest-gallery__inner .section__title {
  margin-bottom: 0.5rem;
}

.guest-gallery__inner .section__desc {
  margin-bottom: 1.25rem;
}

.guest-gallery__upload {
  text-align: center;
}

.guest-gallery__closed {
  margin: 0;
  padding: 1rem;
  font-size: 0.875rem;
  line-height: 1.6;
  color: var(--color-text-muted);
  text-align: center;
  background: var(--color-accent, #fff0f3);
  border-radius: 8px;
}
</style>
