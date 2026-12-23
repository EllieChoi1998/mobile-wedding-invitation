<template>
  <div class="admin">
    <header class="admin__header">
      <h1 class="admin__title">관리자 대시보드</h1>
      <div v-if="authenticated && data" class="admin__header-actions">
        <button type="button" class="admin__mode-btn" @click="showReadonlyNotice">
          데이터 삭제
        </button>
        <button type="button" class="admin__logout" @click="logout">
          로그아웃
        </button>
      </div>
      <button v-else-if="authenticated" type="button" class="admin__logout" @click="logout">
        로그아웃
      </button>
    </header>

    <div v-if="!authenticated" class="admin__login">
      <p class="admin__login-desc">비밀번호를 입력하세요</p>
      <form class="admin__login-form" @submit.prevent="login">
        <input
          v-model="passwordInput"
          type="password"
          class="admin__input"
          placeholder="비밀번호"
          autocomplete="current-password"
        />
        <button type="submit" class="admin__btn" :disabled="loading">
          {{ loading ? '확인 중…' : '확인' }}
        </button>
      </form>
      <p v-if="loginError" class="admin__error">{{ loginError }}</p>
    </div>

    <div v-else-if="loading" class="admin__status">데이터 불러오는 중…</div>
    <p v-else-if="loadError" class="admin__error">{{ loadError }}</p>

    <template v-else-if="data">
      <section class="admin__filters">
        <p class="admin__filters-label">측 필터</p>
        <div class="admin__filter-tabs" role="group" aria-label="신랑측 / 신부측 필터">
          <button
            type="button"
            class="admin__filter-tab"
            :class="{ 'admin__filter-tab--active': sideFilter === 'all' }"
            @click="sideFilter = 'all'"
          >
            전체
          </button>
          <button
            type="button"
            class="admin__filter-tab"
            :class="{ 'admin__filter-tab--active': sideFilter === 'groom' }"
            @click="setSideFilter('groom')"
          >
            신랑측
          </button>
          <button
            type="button"
            class="admin__filter-tab"
            :class="{ 'admin__filter-tab--active': sideFilter === 'bride' }"
            @click="setSideFilter('bride')"
          >
            신부측
          </button>
        </div>
      </section>

      <section class="admin__summary">
        <div class="admin__card">
          <h2 class="admin__card-title">RSVP</h2>
          <p class="admin__stat">전체 <strong>{{ filteredRsvpSummary.total }}</strong></p>
          <p class="admin__stat admin__stat--yes">
            참석 <strong>{{ filteredRsvpSummary.attending }}</strong>
          </p>
          <p class="admin__stat admin__stat--no">
            불참 <strong>{{ filteredRsvpSummary.notAttending }}</strong>
          </p>
        </div>
        <div class="admin__card">
          <h2 class="admin__card-title">방명록</h2>
          <p class="admin__stat">전체 <strong>{{ filteredGuestbookBySide.length }}</strong></p>
        </div>
        <div class="admin__card">
          <h2 class="admin__card-title">사진</h2>
          <p v-if="sideFilter === 'all' || sideFilter === 'groom'" class="admin__stat">
            신랑 <strong>{{ data.summary.photos.groom }}</strong>
          </p>
          <p v-if="sideFilter === 'all' || sideFilter === 'bride'" class="admin__stat">
            신부 <strong>{{ data.summary.photos.bride }}</strong>
          </p>
        </div>
      </section>

      <section class="admin__section admin__settings">
        <h2 class="admin__section-title">설정</h2>
        <div class="admin__settings-card">
          <div class="admin__settings-row">
            <div>
              <p class="admin__settings-label">게스트 사진 업로드</p>
              <p class="admin__settings-desc">
                {{ data.settings.photoUploadOpen ? '하객이 사진을 업로드할 수 있습니다.' : '업로드가 차단되어 있습니다.' }}
              </p>
            </div>
            <button
              type="button"
              class="admin__toggle"
              :class="{ 'admin__toggle--on': data.settings.photoUploadOpen }"
              @click="showReadonlyNotice"
            >
              {{ data.settings.photoUploadOpen ? '허용 중' : '차단 중' }}
            </button>
          </div>
          <div class="admin__settings-row">
            <div>
              <p class="admin__settings-label">방명록 작성</p>
              <p class="admin__settings-desc">
                {{ data.settings.guestbookOpen ? '하객이 방명록을 작성할 수 있습니다.' : '작성이 차단되어 있습니다.' }}
              </p>
            </div>
            <button
              type="button"
              class="admin__toggle"
              :class="{ 'admin__toggle--on': data.settings.guestbookOpen }"
              @click="showReadonlyNotice"
            >
              {{ data.settings.guestbookOpen ? '허용 중' : '차단 중' }}
            </button>
          </div>
          <div class="admin__settings-row">
            <div>
              <p class="admin__settings-label">RSVP 참석 의사</p>
              <p class="admin__settings-desc">
                {{ data.settings.rsvpOpen ? '하객이 참석 의사를 전달할 수 있습니다.' : '전달이 차단되어 있습니다.' }}
              </p>
            </div>
            <button
              type="button"
              class="admin__toggle"
              :class="{ 'admin__toggle--on': data.settings.rsvpOpen }"
              @click="showReadonlyNotice"
            >
              {{ data.settings.rsvpOpen ? '허용 중' : '차단 중' }}
            </button>
          </div>
        </div>
      </section>

      <section class="admin__section">
        <div class="admin__section-head">
          <h2 class="admin__section-title">
            RSVP 목록
            <span class="admin__count">({{ filteredRsvps.length }})</span>
          </h2>
          <div class="admin__section-actions">
            <button
              type="button"
              class="admin__bulk-btn admin__bulk-btn--primary"
              :disabled="filteredRsvps.length === 0"
              @click="downloadRsvpExcel"
            >
              엑셀 다운로드
            </button>
          </div>
        </div>
        <div class="admin__toolbar">
          <input
            v-model="rsvpSearch"
            type="search"
            class="admin__search"
            placeholder="참석자 이름 검색"
            aria-label="참석자 이름 검색"
          />
          <label class="admin__dup-toggle">
            <input v-model="rsvpDuplicatesOnly" type="checkbox" />
            중복 이름만 보기
            <span v-if="duplicateRsvpCount > 0" class="admin__dup-count">
              ({{ duplicateRsvpCount }})
            </span>
          </label>
        </div>
        <div v-if="data.rsvps.length === 0" class="admin__empty">등록된 RSVP가 없습니다</div>
        <div v-else-if="filteredRsvps.length === 0" class="admin__empty">
          조건에 맞는 RSVP가 없습니다
        </div>
        <div v-else class="admin__table-wrap">
          <table class="admin__table">
            <thead>
              <tr>
                <th>이름</th>
                <th>측</th>
                <th>참석</th>
                <th>제출 시각</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="rsvp in filteredRsvps"
                :key="rsvp.rsvpId"
                :class="{ 'admin__row--duplicate': duplicateRsvpIds.has(rsvp.rsvpId) }"
              >
                <td>
                  {{ rsvp.guestName }}
                  <span
                    v-if="duplicateRsvpIds.has(rsvp.rsvpId)"
                    class="admin__dup-badge"
                    title="동일 측에서 중복된 이름이 포함된 항목"
                  >
                    중복
                  </span>
                </td>
                <td>{{ sideLabel(rsvp.side) }}</td>
                <td>
                  <span
                    class="admin__badge"
                    :class="rsvp.attending ? 'admin__badge--yes' : 'admin__badge--no'"
                  >
                    {{ rsvp.attending ? '참석' : '불참' }}
                  </span>
                </td>
                <td>{{ formatDate(rsvp.createdAt) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="admin__section">
        <div class="admin__section-head">
          <h2 class="admin__section-title">
            방명록
            <span class="admin__count">({{ filteredGuestbook.length }})</span>
          </h2>
        </div>
        <div class="admin__toolbar">
          <input
            v-model="guestbookSearch"
            type="search"
            class="admin__search"
            placeholder="작성자 이름 검색"
            aria-label="작성자 이름 검색"
          />
        </div>
        <div v-if="data.guestbook.length === 0" class="admin__empty">등록된 방명록이 없습니다</div>
        <div v-else-if="filteredGuestbook.length === 0" class="admin__empty">
          조건에 맞는 방명록이 없습니다
        </div>
        <div v-else class="admin__table-wrap">
          <table class="admin__table">
            <thead>
              <tr>
                <th>작성자</th>
                <th>메시지</th>
                <th>측</th>
                <th>작성 시각</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="msg in filteredGuestbook"
                :key="msg.messageId"
              >
                <td>{{ msg.authorName }}</td>
                <td class="admin__message">{{ msg.message }}</td>
                <td>{{ msg.side ? sideLabel(msg.side) : '-' }}</td>
                <td>{{ formatDate(msg.createdAt) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="admin__section">
        <div class="admin__section-head">
          <h2 class="admin__section-title">사진</h2>
        </div>
        <div class="admin__photo-tabs">
          <button
            v-if="sideFilter === 'all' || sideFilter === 'groom'"
            type="button"
            class="admin__tab"
            :class="{ 'admin__tab--active': photoTab === 'groom' }"
            @click="photoTab = 'groom'"
          >
            신랑 ({{ data.photos.groom.length }})
          </button>
          <button
            v-if="sideFilter === 'all' || sideFilter === 'bride'"
            type="button"
            class="admin__tab"
            :class="{ 'admin__tab--active': photoTab === 'bride' }"
            @click="photoTab = 'bride'"
          >
            신부 ({{ data.photos.bride.length }})
          </button>
        </div>
        <div class="admin__empty">업로드된 사진이 없습니다</div>
      </section>
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { ARCHIVE_READONLY_MESSAGE, fetchAdminData } from '../api/admin'
import { downloadExcel } from '../utils/excelDownload'
import { findDuplicateRsvpIds } from '../utils/rsvpNames'

const STORAGE_KEY = 'adminPassword'

const authenticated = ref(false)
const passwordInput = ref('')
const loading = ref(false)
const loginError = ref('')
const loadError = ref('')
const data = ref(null)
const photoTab = ref('groom')

const sideFilter = ref('all')
const rsvpSearch = ref('')
const guestbookSearch = ref('')
const rsvpDuplicatesOnly = ref(false)

const rsvpsBySide = computed(() => {
  if (!data.value) return []
  if (sideFilter.value === 'all') return data.value.rsvps
  return data.value.rsvps.filter((rsvp) => rsvp.side === sideFilter.value)
})

const duplicateRsvpIds = computed(() => findDuplicateRsvpIds(rsvpsBySide.value))

const duplicateRsvpCount = computed(() => duplicateRsvpIds.value.size)

const filteredRsvps = computed(() => {
  const query = rsvpSearch.value.trim().toLowerCase()
  return rsvpsBySide.value.filter((rsvp) => {
    if (rsvpDuplicatesOnly.value && !duplicateRsvpIds.value.has(rsvp.rsvpId)) {
      return false
    }
    if (query && !rsvp.guestName?.toLowerCase().includes(query)) {
      return false
    }
    return true
  })
})

const filteredRsvpSummary = computed(() => {
  const list = rsvpsBySide.value
  return {
    total: list.length,
    attending: list.filter((r) => r.attending).length,
    notAttending: list.filter((r) => !r.attending).length,
  }
})

const filteredGuestbookBySide = computed(() => {
  if (!data.value) return []
  if (sideFilter.value === 'all') return data.value.guestbook
  return data.value.guestbook.filter((msg) => msg.side === sideFilter.value)
})

const filteredGuestbook = computed(() => {
  const query = guestbookSearch.value.trim().toLowerCase()
  if (!query) return filteredGuestbookBySide.value
  return filteredGuestbookBySide.value.filter((msg) =>
    msg.authorName?.toLowerCase().includes(query),
  )
})

watch(sideFilter, (side) => {
  if (side === 'groom' || side === 'bride') {
    photoTab.value = side
  }
})

function setSideFilter(side) {
  sideFilter.value = side
}

function downloadRsvpExcel() {
  const headers = ['이름', '측', '참석', '제출 시각']
  const rows = filteredRsvps.value.map((rsvp) => [
    rsvp.guestName,
    sideLabel(rsvp.side),
    rsvp.attending ? '참석' : '불참',
    formatDate(rsvp.createdAt),
  ])
  const stamp = new Date().toISOString().slice(0, 10)
  const sideSuffix =
    sideFilter.value === 'all' ? '전체' : sideFilter.value === 'groom' ? '신랑측' : '신부측'
  const dupSuffix = rsvpDuplicatesOnly.value ? '_중복' : ''
  downloadExcel(headers, rows, `참석자명단_${sideSuffix}${dupSuffix}_${stamp}`, '참석자')
}

function sideLabel(side) {
  return side === 'groom' ? '신랑' : '신부'
}

function formatDate(iso) {
  if (!iso) return '-'
  return new Date(iso).toLocaleString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function showReadonlyNotice() {
  window.alert(ARCHIVE_READONLY_MESSAGE)
}

async function loadData(password) {
  loading.value = true
  loadError.value = ''
  try {
    data.value = await fetchAdminData(password)
    authenticated.value = true
    sessionStorage.setItem(STORAGE_KEY, password)
  } catch (err) {
    loadError.value = err.message
    if (!authenticated.value) {
      loginError.value = err.message
    }
  } finally {
    loading.value = false
  }
}

async function login() {
  loginError.value = ''
  if (!passwordInput.value.trim()) {
    loginError.value = '비밀번호를 입력하세요'
    return
  }
  await loadData(passwordInput.value)
  if (authenticated.value) {
    passwordInput.value = ''
  }
}

function logout() {
  sessionStorage.removeItem(STORAGE_KEY)
  authenticated.value = false
  data.value = null
  passwordInput.value = ''
  loginError.value = ''
  loadError.value = ''
  sideFilter.value = 'all'
  rsvpSearch.value = ''
  guestbookSearch.value = ''
  rsvpDuplicatesOnly.value = false
}

onMounted(async () => {
  const saved = sessionStorage.getItem(STORAGE_KEY)
  if (saved) {
    await loadData(saved)
    if (!data.value) {
      sessionStorage.removeItem(STORAGE_KEY)
      authenticated.value = false
    }
  }
})
</script>

<style scoped>
.admin {
  max-width: 960px;
  margin: 0 auto;
  padding: 2rem 1.5rem 4rem;
  font-family: var(--font-serif, 'MaruBuri', Georgia, serif);
  color: var(--color-text, #4a4a4a);
  background: var(--color-bg, #fffbfc);
  min-height: 100vh;
}

.admin__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 2rem;
}

.admin__header-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.admin__title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  color: #333;
}

.admin__mode-btn {
  padding: 0.4rem 0.75rem;
  font-size: 0.85rem;
  color: #c0392b;
  background: #fff;
  border: 1px solid #e8b4b0;
  border-radius: 4px;
  cursor: pointer;
}

.admin__logout {
  padding: 0.4rem 0.75rem;
  font-size: 0.85rem;
  color: var(--color-text-muted, #888);
  background: transparent;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
}

.admin__logout:hover {
  border-color: var(--color-primary-dark, #e8899e);
  color: var(--color-primary-dark, #e8899e);
}

.admin__login {
  max-width: 320px;
  margin: 4rem auto;
  text-align: center;
}

.admin__login-desc {
  margin: 0 0 1rem;
  color: var(--color-text-muted, #888);
}

.admin__login-form {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.admin__input {
  padding: 0.65rem 0.85rem;
  font-size: 1rem;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.admin__btn {
  padding: 0.65rem;
  font-size: 1rem;
  color: #fff;
  background: var(--color-primary-dark, #e8899e);
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.admin__btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.admin__error {
  margin-top: 0.75rem;
  color: #c0392b;
  font-size: 0.9rem;
}

.admin__status,
.admin__empty {
  text-align: center;
  color: var(--color-text-muted, #888);
  padding: 2rem 0;
}

.admin__summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 1rem;
  margin-bottom: 2.5rem;
}

.admin__filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1rem;
  margin-bottom: 1.5rem;
  padding: 0.85rem 1rem;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgb(0 0 0 / 6%);
}

.admin__filters-label {
  margin: 0;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--color-text-muted, #888);
}

.admin__filter-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.admin__filter-tab {
  padding: 0.4rem 0.85rem;
  font-size: 0.85rem;
  color: var(--color-text-muted, #888);
  background: #fafafa;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
}

.admin__filter-tab--active {
  color: #fff;
  background: var(--color-primary-dark, #e8899e);
  border-color: var(--color-primary-dark, #e8899e);
}

.admin__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1rem;
  margin-bottom: 0.85rem;
}

.admin__search {
  flex: 1 1 180px;
  max-width: 280px;
  padding: 0.5rem 0.75rem;
  font-size: 0.9rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: #fff;
}

.admin__dup-toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.85rem;
  color: var(--color-text-muted, #888);
  cursor: pointer;
  user-select: none;
}

.admin__dup-count {
  color: #c0392b;
  font-weight: 600;
}

.admin__count {
  margin-left: 0.35rem;
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--color-text-muted, #888);
}

.admin__dup-badge {
  display: inline-block;
  margin-left: 0.35rem;
  padding: 0.1rem 0.4rem;
  font-size: 0.7rem;
  font-weight: 600;
  color: #8a5a00;
  background: #fff8e6;
  border: 1px solid #f0d78c;
  border-radius: 3px;
  vertical-align: middle;
}

.admin__row--duplicate {
  background: #fffdf5;
}

.admin__card {
  padding: 1.25rem;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgb(0 0 0 / 6%);
}

.admin__card-title {
  margin: 0 0 0.75rem;
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  color: var(--color-primary-dark, #e8899e);
}

.admin__stat {
  margin: 0.25rem 0;
  font-size: 0.95rem;
}

.admin__stat--yes strong {
  color: #27ae60;
}

.admin__stat--no strong {
  color: #c0392b;
}

.admin__section {
  margin-bottom: 2.5rem;
}

.admin__section-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.admin__section-head .admin__section-title {
  margin: 0;
}

.admin__section-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.admin__bulk-btn {
  padding: 0.35rem 0.7rem;
  font-size: 0.78rem;
  color: var(--color-text-muted, #888);
  background: #fff;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
}

.admin__bulk-btn:hover:not(:disabled) {
  border-color: var(--color-primary-dark, #e8899e);
  color: var(--color-primary-dark, #e8899e);
}

.admin__bulk-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.admin__bulk-btn--primary {
  color: #fff;
  background: var(--color-primary-dark, #e8899e);
  border-color: var(--color-primary-dark, #e8899e);
}

.admin__bulk-btn--primary:hover:not(:disabled) {
  color: #fff;
  background: var(--color-primary, #f4a7b9);
  border-color: var(--color-primary, #f4a7b9);
}

.admin__section-title {
  margin: 0 0 1rem;
  font-size: 1.1rem;
  font-weight: 600;
  color: #333;
}

.admin__settings-card {
  padding: 1.25rem;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgb(0 0 0 / 6%);
}

.admin__settings-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.admin__settings-row + .admin__settings-row {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #eee;
}

.admin__settings-label {
  margin: 0 0 0.25rem;
  font-size: 0.95rem;
  font-weight: 600;
  color: #333;
}

.admin__settings-desc {
  margin: 0;
  font-size: 0.8125rem;
  color: var(--color-text-muted, #888);
}

.admin__toggle {
  flex-shrink: 0;
  padding: 0.5rem 1rem;
  font-size: 0.85rem;
  color: #c0392b;
  background: #fdecea;
  border: 1px solid #e8b4b0;
  border-radius: 999px;
  cursor: pointer;
  white-space: nowrap;
}

.admin__toggle--on {
  color: #27ae60;
  background: #eafaf1;
  border-color: #a8dfc0;
}

.admin__toggle:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.admin__table-wrap {
  overflow-x: auto;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgb(0 0 0 / 6%);
}

.admin__table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}

.admin__table th,
.admin__table td {
  padding: 0.65rem 0.85rem;
  text-align: left;
  border-bottom: 1px solid #f0f0f0;
}

.admin__table th {
  font-weight: 600;
  font-size: 0.8rem;
  color: var(--color-text-muted, #888);
  background: #fafafa;
}

.admin--delete-mode .admin__table tbody tr {
  cursor: pointer;
}

.admin__message {
  max-width: 280px;
  word-break: break-word;
}

.admin__badge {
  display: inline-block;
  padding: 0.15rem 0.5rem;
  font-size: 0.8rem;
  border-radius: 4px;
}

.admin__badge--yes {
  color: #27ae60;
  background: #eafaf1;
}

.admin__badge--no {
  color: #c0392b;
  background: #fdecea;
}

.admin__photo-tabs {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.admin__tab {
  padding: 0.5rem 1rem;
  font-size: 0.9rem;
  color: var(--color-text-muted, #888);
  background: #fff;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
}

.admin__tab--active {
  color: #fff;
  background: var(--color-primary-dark, #e8899e);
  border-color: var(--color-primary-dark, #e8899e);
}

</style>
