import { ref, watch, onUnmounted } from 'vue'
import { useLocale } from './useLocale'
import { useSide } from './useSide'
import { useSubmissionClosedToast } from './useSubmissionClosedToast'

export function useRsvpForm() {
  const { t } = useLocale()
  const { side: pageSide } = useSide()
  const { show: showClosedToast } = useSubmissionClosedToast()

  const guestName = ref('')
  const rsvpSide = ref('')
  const attending = ref('')
  const validationMessage = ref('')

  let validationTimer

  watch(
    pageSide,
    (newSide) => {
      rsvpSide.value = newSide
    },
    { immediate: true },
  )

  function clearValidationTimer() {
    if (validationTimer) {
      clearTimeout(validationTimer)
      validationTimer = undefined
    }
  }

  function showValidation(message) {
    validationMessage.value = message
    clearValidationTimer()
    validationTimer = setTimeout(() => {
      validationMessage.value = ''
      validationTimer = undefined
    }, 3000)
  }

  function getValidationMessage() {
    if (!guestName.value.trim()) return t.value.rsvp.validationName
    if (!rsvpSide.value) return t.value.rsvp.validationSide
    if (!attending.value) return t.value.rsvp.validationAttending
    return ''
  }

  /** 접수 종료: 저장하지 않고 마감 안내만 표시 */
  function onSubmit() {
    const validation = getValidationMessage()
    if (validation) {
      showValidation(validation)
      return
    }

    showClosedToast(t.value.common.submissionClosed)
  }

  onUnmounted(clearValidationTimer)

  return {
    guestName,
    rsvpSide,
    attending,
    validationMessage,
    onSubmit,
    t,
  }
}
