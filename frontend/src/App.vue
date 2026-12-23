<template>
  <MaintenanceScreen v-if="SITE_MAINTENANCE" />
  <template v-else>
    <RouterView />
    <IntroSplash v-if="showSplash" @complete="onSplashComplete" />
  </template>
</template>

<script setup>
import { provide, ref } from 'vue'
import { RouterView } from 'vue-router'
import IntroSplash from './components/IntroSplash.vue'
import MaintenanceScreen from './components/MaintenanceScreen.vue'
import { SITE_MAINTENANCE } from './config/site'

const showSplash = ref(true)
const invitationReady = ref(false)

provide('invitationReady', invitationReady)

function onSplashComplete() {
  showSplash.value = false
  invitationReady.value = true
}
</script>
