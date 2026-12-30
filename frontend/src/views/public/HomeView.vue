<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { useAuthStore } from '../../stores/auth'
import UserNavbar from '../../components/layout/UserNavbar.vue'

const router = useRouter()
const authStore = useAuthStore()
const API_URL = (import.meta.env.VITE_API_URL ?? '') || (import.meta.env.DEV ? 'http://localhost:3000' : '')

const NOTION_PM_URL = 'https://app.notion.com/p/CLASSINFY-Project-Dashboard-9e98f7ea2e3382e9b8bc015df88cdd1a'
const UNESA_SOURCE_URL = 'https://kampusunesamagetan.unesa.ac.id/page/penggunaan-ruang-perkuliahan'

if (!authStore.isAuthenticated) {
  authStore.loadFromStorage()
}

function getTodayWib() {
  return new Date().toLocaleDateString('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
}

function getDayFromDateStr(dateStr) {
  if (!dateStr) return new Date().getDay()
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay()
}

const isLoading = ref(true)
const errorMsg = ref('')
const monitoringData = ref([])
const timeSlots = ref([])
const timeSlotMeta = ref([])
const dayName = ref('')
const dateString = ref('')
const semester = ref('Gasal 2026/2027')
const serverTimeWib = ref('')
const summary = ref({ totalRooms: 0, emptySlots: 0, usedSlots: 0, pendingSlots: 0, onlineSlots: 0 })

const todayWib = getTodayWib()
const selectedDate = ref(todayWib)
const selectedDay = ref(String(getDayFromDateStr(todayWib)))
const selectedBuilding = ref('all')
const activeStatusFilter = ref('all')
const searchQuery = ref('')

// Slot Detail Modal
const activeModal = ref(null)

const statusConfig = {
  dipakai:     { card: 'bg-emerald-50/90 border-emerald-200/80 hover:border-emerald-400', dot: 'bg-emerald-600', text: 'text-emerald-800', badge: 'bg-emerald-100 text-emerald-800', label: 'Dipakai' },
  terjadwal:   { card: 'bg-slate-100/90 border-slate-200 hover:border-slate-400', dot: 'bg-slate-500', text: 'text-slate-700', badge: 'bg-slate-200/70 text-slate-700', label: 'Terjadwal' },
  online:      { card: 'bg-blue-50/90 border-blue-200 hover:border-blue-400', dot: 'bg-blue-600', text: 'text-blue-800', badge: 'bg-blue-100 text-blue-800', label: 'Online' },
  ditunda:     { card: 'bg-orange-50/90 border-orange-200 hover:border-orange-400', dot: 'bg-orange-500', text: 'text-orange-800', badge: 'bg-orange-100 text-orange-800', label: 'Ditunda' },
  dibatalkan:  { card: 'bg-rose-50/90 border-rose-200 hover:border-rose-400', dot: 'bg-rose-600', text: 'text-rose-800', badge: 'bg-rose-100 text-rose-800', label: 'Dibatalkan' },
  pending:     { card: 'bg-violet-50/90 border-violet-200 hover:border-violet-400', dot: 'bg-violet-600', text: 'text-violet-800', badge: 'bg-violet-100 text-violet-800', label: 'Pending' },
  maintenance: { card: 'bg-rose-50/90 border-rose-200', dot: 'bg-rose-600', text: 'text-rose-800', badge: 'bg-rose-100 text-rose-800', label: 'Maintenance' },
}

const legendItems = [
  { key: 'all', label: 'Semua', dot: 'bg-primary' },
  { key: 'kosong', label: 'Kosong', dot: 'bg-slate-300' },
  { key: 'dipakai', label: 'Dipakai', dot: 'bg-emerald-600' },
  { key: 'terjadwal', label: 'Terjadwal', dot: 'bg-slate-500' },
  { key: 'online', label: 'Online', dot: 'bg-blue-600' },
  { key: 'pending', label: 'Menunggu', dot: 'bg-violet-600' },
  { key: 'dibatalkan', label: 'Dibatalkan', dot: 'bg-rose-600' },
]

const dayOptions = [
  { label: 'Senin', value: '1' },
  { label: 'Selasa', value: '2' },
  { label: 'Rabu', value: '3' },
  { label: 'Kamis', value: '4' },
  { label: 'Jumat', value: '5' },
  { label: 'Sabtu', value: '6' },
  { label: 'Minggu', value: '0' },
]

const buildingOptions = [
  { label: 'Semua Gedung', value: 'all' },
  { label: 'Gedung MG1', value: 'MG1' },
  { label: 'Gedung MG2', value: 'MG2' },
  { label: 'Lab / Khusus', value: 'LAB' },
]

const isTodaySelected = computed(() => selectedDate.value === todayWib)

const activeSlotIdx = computed(() => {
  if (!isTodaySelected.value || !serverTimeWib.value || !timeSlotMeta.value.length) return -1
  const [ch, cm] = serverTimeWib.value.split(':').map(Number)
  const nowMin = ch * 60 + cm
  return timeSlotMeta.value.findIndex((s) => {
    const [sh, sm] = s.start.split(':').map(Number)
    const [eh, em] = s.end.split(':').map(Number)
    return nowMin >= sh * 60 + sm && nowMin < eh * 60 + em
  })
})

const filteredRooms = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return monitoringData.value.filter((room) => {
    if (selectedBuilding.value === 'MG1' && !room.code.startsWith('MG1')) return false
    if (selectedBuilding.value === 'MG2' && !room.code.startsWith('MG2')) return false
    if (selectedBuilding.value === 'LAB' && !room.name.toLowerCase().includes('lab')) return false

    if (activeStatusFilter.value !== 'all') {
      const hasStatus = room.slots.some((s) => s.status === activeStatusFilter.value)
      if (!hasStatus) return false
    }

    if (!q) return true
    return (
      room.code.toLowerCase().includes(q) ||
      room.name.toLowerCase().includes(q) ||
      (room.location || '').toLowerCase().includes(q) ||
      room.slots.some((s) => s.title && s.title.toLowerCase().includes(q))
    )
  })
})

const kpiCards = computed(() => [
  { label: 'Total Ruangan', value: summary.value.totalRooms || monitoringData.value.length, icon: 'meeting_room', accent: 'text-primary bg-primary/5' },
  { label: 'Slot Kosong', value: summary.value.emptySlots, icon: 'event_available', accent: 'text-emerald-700 bg-emerald-50' },
  { label: 'Terpakai / Terjadwal', value: summary.value.usedSlots, icon: 'schedule', accent: 'text-secondary bg-blue-50' },
  { label: 'Menunggu / Online', value: (summary.value.pendingSlots || 0) + (summary.value.onlineSlots || 0), icon: 'pending_actions', accent: 'text-violet-700 bg-violet-50' },
])

function isDimmed(status) {
  return activeStatusFilter.value !== 'all' && status !== activeStatusFilter.value
}

function getNextDateForDay(dayNum) {
  const baseStr = getTodayWib()
  const [y, m, d] = baseStr.split('-').map(Number)
  const base = new Date(Date.UTC(y, m - 1, d))
  let diff = dayNum - base.getUTCDay()
  if (diff < 0) diff += 7
  base.setUTCDate(base.getUTCDate() + diff)
  return base.toISOString().split('T')[0]
}

function onDayFilterChange(e) {
  const val = e.target.value
  selectedDay.value = val
  selectedDate.value = getNextDateForDay(parseInt(val, 10))
  fetchMonitoring()
}

function onDateChange(e) {
  selectedDate.value = e.target.value
  selectedDay.value = String(getDayFromDateStr(e.target.value))
  fetchMonitoring()
}

function resetToToday() {
  const t = getTodayWib()
  selectedDate.value = t
  selectedDay.value = String(getDayFromDateStr(t))
  selectedBuilding.value = 'all'
  activeStatusFilter.value = 'all'
  searchQuery.value = ''
  fetchMonitoring()
}

function goToDashboard() {
  router.push(authStore.isAdmin ? '/admin/dashboard' : '/dashboard')
}

function goToPeminjaman(query = {}) {
  if (authStore.isAuthenticated) {
    router.push({ path: '/peminjaman', query })
  } else {
    router.push({ path: '/auth/login', query: { redirect: '/peminjaman' } })
  }
}

function openSlotModal(room, slot, idx) {
  const meta = timeSlotMeta.value[idx] || {}
  activeModal.value = {
    room,
    slot,
    label: timeSlots.value[idx] || '',
    start: slot.start || meta.start || '08:00',
    end: slot.end || meta.end || '10:00',
  }
}

function bookFromModal() {
  if (!activeModal.value) return
  const { room, start, end } = activeModal.value
  activeModal.value = null
  goToPeminjaman({
    roomId: room.id,
    date: selectedDate.value,
    startTime: start,
    endTime: end,
  })
}

function scrollToGrid() {
  document.getElementById('monitoring-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

async function fetchMonitoring() {
  isLoading.value = true
  errorMsg.value = ''
  try {
    const res = await axios.get(`${API_URL}/api/monitoring`, {
      params: { date: selectedDate.value },
    })
    monitoringData.value = res.data.data || []
    timeSlots.value = res.data.timeSlots || []
    timeSlotMeta.value = res.data.timeSlotMeta || []
    dayName.value = res.data.dayName || ''
    dateString.value = res.data.date || selectedDate.value
    semester.value = res.data.semester || 'Gasal 2026/2027'
    serverTimeWib.value = res.data.serverTimeWib || ''
    summary.value = res.data.summary || { totalRooms: monitoringData.value.length, emptySlots: 0, usedSlots: 0, pendingSlots: 0, onlineSlots: 0 }
  } catch (err) {
    errorMsg.value = 'Gagal memuat data monitoring dari server. Pastikan koneksi database aktif lalu coba lagi.'
    console.error(err)
  } finally {
    isLoading.value = false
  }
}

function shortFloor(location) {
  if (!location) return 'UNESA 5'
  return location.replace('Gedung ', '').replace('Lantai ', 'Lt.').replace(' · ', ' ')
}

onMounted(() => {
  fetchMonitoring()
})
</script>

<template>
  <div class="min-h-screen bg-grid text-on-background font-body">
    <UserNavbar />

    <main class="pt-28 sm:pt-32 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <!-- Hero Section -->
      <section class="relative text-center max-w-4xl mx-auto pt-4 pb-12 sm:pb-14">
        <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#1A3C6E]/10 shadow-xs text-[11px] font-bold tracking-[0.14em] uppercase text-secondary mb-6">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          Kampus UNESA 5 Magetan · {{ semester }}
        </div>

        <h1 class="text-4xl sm:text-5xl lg:text-[62px] font-extrabold text-primary tracking-[-0.035em] leading-[1.05] mb-5">
          Pantau &amp; Pinjam Ruang Kelas <span class="text-secondary">Tanpa Bentrok</span>
        </h1>

        <p class="text-on-surface-variant text-base sm:text-lg max-w-2xl mx-auto mb-8 leading-relaxed">
          Jadwal aktual 20 ruang kuliah &amp; laboratorium secara transparan, dilengkapi deteksi konflik otomatis dan prioritas kegiatan.
        </p>

        <div class="flex flex-wrap items-center justify-center gap-3">
          <button
            @click="authStore.isAdmin ? router.push('/admin/dashboard') : goToPeminjaman()"
            class="inline-flex items-center gap-2 bg-primary-container hover:bg-primary text-white px-7 py-3.5 rounded-full font-bold text-sm sm:text-base shadow-[0_12px_28px_rgba(26,60,110,0.22)] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
          >
            <span class="material-symbols-outlined text-[20px]">{{ authStore.isAdmin ? 'admin_panel_settings' : 'add_circle' }}</span>
            <span>{{ authStore.isAdmin ? 'Buka Admin Panel' : 'Ajukan Peminjaman' }}</span>
          </button>

          <button
            @click="scrollToGrid"
            class="inline-flex items-center gap-2 bg-white hover:bg-surface-container-low text-primary border border-[#1A3C6E]/15 px-6 py-3.5 rounded-full font-bold text-sm sm:text-base transition-colors cursor-pointer"
          >
            <span class="material-symbols-outlined text-[20px]">calendar_view_week</span>
            <span>Lihat Jadwal</span>
          </button>
        </div>
      </section>

      <!-- Live KPI Summary Cards -->
      <section class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <div
          v-for="card in kpiCards"
          :key="card.label"
          class="bg-white rounded-2xl p-4 sm:p-5 border border-[#1A3C6E]/[0.08] shadow-[0_6px_20px_rgba(0,38,83,0.04)] flex items-center gap-3.5"
        >
          <div :class="['w-11 h-11 rounded-xl flex items-center justify-center shrink-0', card.accent]">
            <span class="material-symbols-outlined text-[22px]">{{ card.icon }}</span>
          </div>
          <div class="min-w-0">
            <p class="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.1em] text-slate-400 truncate">{{ card.label }}</p>
            <p v-if="!isLoading && !errorMsg" class="text-xl sm:text-2xl font-extrabold text-primary leading-tight mt-0.5">{{ card.value }}</p>
            <div v-else class="h-6 w-12 rounded-md skeleton mt-1"></div>
          </div>
        </div>
      </section>

      <!-- Unified Monitoring Anchor -->
      <section id="monitoring-grid" class="scroll-mt-24 space-y-4">
        <!-- Filter Bar -->
        <div class="bg-white rounded-2xl p-4 border border-[#1A3C6E]/[0.08] shadow-[0_8px_28px_rgba(0,38,83,0.05)] space-y-3.5">
          <div class="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <!-- Search -->
            <div class="md:col-span-4 relative">
              <span class="absolute left-3.5 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400 text-[19px]">search</span>
              <input
                v-model="searchQuery"
                class="w-full pl-10 pr-9 py-2.5 bg-surface-container-low/80 rounded-xl border border-transparent focus:border-secondary/40 focus:bg-white focus:ring-2 focus:ring-secondary/15 font-medium text-sm outline-none transition-all"
                placeholder="Cari ruang, matkul, atau prodi..."
                type="text"
              />
              <button
                v-if="searchQuery"
                @click="searchQuery = ''"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="Hapus pencarian"
              >
                <span class="material-symbols-outlined text-[16px]">close</span>
              </button>
            </div>

            <!-- Date -->
            <div class="md:col-span-3 relative">
              <input
                type="date"
                :value="selectedDate"
                @change="onDateChange"
                class="w-full px-3.5 py-2.5 bg-surface-container-low/80 rounded-xl border border-transparent focus:border-secondary/40 focus:bg-white focus:ring-2 focus:ring-secondary/15 font-semibold text-sm text-primary outline-none transition-all"
              />
            </div>

            <!-- Day -->
            <div class="md:col-span-2">
              <select
                :value="selectedDay"
                @change="onDayFilterChange"
                class="w-full bg-surface-container-low/80 border border-transparent focus:border-secondary/40 focus:bg-white rounded-xl py-2.5 px-3 text-sm font-semibold text-primary focus:ring-2 focus:ring-secondary/15 outline-none cursor-pointer"
              >
                <option v-for="opt in dayOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
              </select>
            </div>

            <!-- Building -->
            <div class="md:col-span-2">
              <select
                v-model="selectedBuilding"
                class="w-full bg-surface-container-low/80 border border-transparent focus:border-secondary/40 focus:bg-white rounded-xl py-2.5 px-3 text-sm font-semibold text-primary focus:ring-2 focus:ring-secondary/15 outline-none cursor-pointer"
              >
                <option v-for="b in buildingOptions" :key="b.value" :value="b.value">{{ b.label }}</option>
              </select>
            </div>

            <!-- Today Reset -->
            <div class="md:col-span-1">
              <button
                @click="resetToToday"
                class="w-full py-2.5 px-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                :class="isTodaySelected && selectedBuilding === 'all' && activeStatusFilter === 'all' && !searchQuery ? 'bg-slate-100 text-slate-400' : 'bg-primary/5 text-primary hover:bg-primary hover:text-white'"
                title="Reset ke hari ini"
              >
                Hari Ini
              </button>
            </div>
          </div>

          <!-- Status Filter Chips & Date Meta -->
          <div class="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">Status:</span>
              <button
                v-for="item in legendItems"
                :key="item.key"
                @click="activeStatusFilter = item.key"
                :class="[
                  'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all cursor-pointer',
                  activeStatusFilter === item.key
                    ? 'bg-primary text-white border-primary shadow-xs'
                    : 'bg-slate-50 text-slate-600 border-slate-200/80 hover:border-primary/30'
                ]"
              >
                <span :class="['w-1.5 h-1.5 rounded-full', activeStatusFilter === item.key ? 'bg-white' : item.dot]"></span>
                {{ item.label }}
              </button>
            </div>

            <div v-if="dayName" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-low text-primary text-xs font-bold">
              <span class="material-symbols-outlined text-[15px]">today</span>
              <span>{{ dayName }}, {{ dateString }}</span>
              <span v-if="serverTimeWib && isTodaySelected" class="text-secondary/80 font-mono">· {{ serverTimeWib }} WIB</span>
            </div>
          </div>
        </div>

        <!-- Skeleton Loading State -->
        <div v-if="isLoading" class="bg-white rounded-3xl p-6 border border-[#1A3C6E]/[0.08] shadow-[0_8px_28px_rgba(0,38,83,0.05)] space-y-3">
          <div class="flex items-center justify-between pb-3 border-b border-slate-100">
            <div class="h-5 w-40 rounded-md skeleton"></div>
            <div class="h-5 w-24 rounded-md skeleton"></div>
          </div>
          <div v-for="i in 6" :key="i" class="grid grid-cols-6 gap-3">
            <div class="h-16 rounded-xl skeleton"></div>
            <div class="h-16 rounded-xl skeleton"></div>
            <div class="h-16 rounded-xl skeleton"></div>
            <div class="h-16 rounded-xl skeleton"></div>
            <div class="h-16 rounded-xl skeleton"></div>
            <div class="h-16 rounded-xl skeleton"></div>
          </div>
        </div>

        <!-- Error State -->
        <div v-else-if="errorMsg" class="bg-white rounded-3xl p-12 border border-rose-200 shadow-[0_8px_28px_rgba(185,28,28,0.06)] flex flex-col items-center justify-center text-center gap-3">
          <div class="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <span class="material-symbols-outlined text-2xl">cloud_off</span>
          </div>
          <h3 class="text-lg font-extrabold text-slate-900">Tidak Dapat Memuat Jadwal</h3>
          <p class="text-sm text-slate-500 max-w-md">{{ errorMsg }}</p>
          <button @click="fetchMonitoring" class="mt-2 bg-primary text-white px-6 py-2.5 rounded-full text-sm font-bold hover:bg-primary-container transition-colors cursor-pointer flex items-center gap-2">
            <span class="material-symbols-outlined text-[18px]">refresh</span>
            Coba Lagi
          </button>
        </div>

        <!-- Empty State -->
        <div v-else-if="filteredRooms.length === 0" class="bg-white rounded-3xl p-14 border border-[#1A3C6E]/[0.08] flex flex-col items-center justify-center text-center gap-3">
          <div class="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center">
            <span class="material-symbols-outlined text-2xl">meeting_room</span>
          </div>
          <p class="text-base font-bold text-primary">Tidak ada ruangan yang cocok</p>
          <p class="text-sm text-slate-500">Coba ubah kata kunci pencarian atau reset filter status.</p>
          <button @click="resetToToday" class="mt-1 px-5 py-2 rounded-full bg-surface-container-low text-primary text-xs font-bold hover:bg-surface-container cursor-pointer">
            Reset Filter
          </button>
        </div>

        <!-- Desktop Matrix Grid -->
        <div v-else class="hidden md:block bg-white rounded-3xl border border-[#1A3C6E]/[0.08] shadow-[0_12px_36px_rgba(0,38,83,0.06)] overflow-hidden">
          <div class="overflow-x-auto matrix-scroll">
            <table class="w-full min-w-[1160px] border-collapse">
              <thead>
                <tr class="bg-[#f8fafd] border-b border-slate-200/70">
                  <th class="px-5 py-4 text-left text-[11px] font-extrabold text-primary uppercase tracking-[0.14em] sticky left-0 bg-[#f8fafd] z-20 w-48 border-r border-slate-100">
                    Ruangan ({{ filteredRooms.length }})
                  </th>
                  <th
                    v-for="(slotLabel, idx) in timeSlots"
                    :key="slotLabel"
                    :class="[
                      'px-2 py-3.5 text-center text-[11px] font-bold tracking-tight transition-colors',
                      idx === activeSlotIdx ? 'bg-blue-50/90 text-secondary border-x border-blue-100' : 'text-slate-600'
                    ]"
                  >
                    <div class="flex flex-col items-center gap-1">
                      <span v-if="idx === activeSlotIdx" class="text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded-full bg-secondary text-white">Sekarang</span>
                      <span class="font-mono whitespace-nowrap">{{ slotLabel }}</span>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr
                  v-for="room in filteredRooms"
                  :key="room.code"
                  class="hover:bg-slate-50/70 transition-colors"
                >
                  <!-- Sticky Room Info -->
                  <td class="px-5 py-3 sticky left-0 bg-white z-10 border-r border-slate-100 align-middle">
                    <div class="font-extrabold text-primary text-sm tracking-tight leading-snug">{{ room.code }}</div>
                    <div class="text-[11px] font-medium text-slate-500 truncate max-w-[160px]">{{ room.name }}</div>
                    <div class="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-slate-400">
                      <span>{{ room.capacity }} kursi</span>
                      <span>·</span>
                      <span>{{ shortFloor(room.location) }}</span>
                    </div>
                  </td>

                  <!-- Time Slots -->
                  <td
                    v-for="(slot, idx) in room.slots"
                    :key="idx"
                    :class="['p-1.5 align-top min-w-[130px]', idx === activeSlotIdx ? 'bg-blue-50/30 border-x border-blue-100/70' : '']"
                  >
                    <!-- Kosong -->
                    <button
                      v-if="slot.status === 'kosong'"
                      @click="openSlotModal(room, slot, idx)"
                      :class="[
                        'w-full h-[84px] rounded-xl border border-dashed border-slate-200 bg-slate-50/70 hover:bg-emerald-50/70 hover:border-emerald-300 transition-all flex flex-col items-center justify-center gap-1 group cursor-pointer',
                        isDimmed('kosong') ? 'opacity-25' : ''
                      ]"
                    >
                      <span class="text-[10px] font-bold text-slate-400 group-hover:text-emerald-700 uppercase tracking-widest transition-colors">Kosong</span>
                      <span class="text-[9px] font-semibold text-emerald-700 opacity-0 group-hover:opacity-100 transition-opacity">+ Pinjam</span>
                    </button>

                    <!-- Occupied / Other Status -->
                    <button
                      v-else-if="statusConfig[slot.status]"
                      @click="openSlotModal(room, slot, idx)"
                      :class="[
                        'w-full h-[84px] rounded-xl border p-2.5 flex flex-col justify-between text-left transition-all cursor-pointer',
                        statusConfig[slot.status].card,
                        isDimmed(slot.status) ? 'opacity-25' : ''
                      ]"
                    >
                      <div class="flex items-center justify-between gap-1 w-full">
                        <span :class="['inline-flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-full', statusConfig[slot.status].badge]">
                          <span :class="['w-1.5 h-1.5 rounded-full', statusConfig[slot.status].dot]"></span>
                          {{ statusConfig[slot.status].label }}
                        </span>
                      </div>
                      <div class="text-[11px] font-bold text-slate-900 leading-tight line-clamp-2 w-full">
                        {{ slot.title }}
                      </div>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="px-5 py-3 bg-[#f8fafd] border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>Klik slot mana pun untuk melihat detail ruangan atau langsung mengajukan peminjaman.</span>
            <span class="font-medium">Sumber: <a :href="UNESA_SOURCE_URL" target="_blank" rel="noopener noreferrer" class="text-secondary hover:underline">Kampus UNESA 5</a></span>
          </div>
        </div>

        <!-- Mobile Stacked Room Cards -->
        <div v-if="!isLoading && !errorMsg && filteredRooms.length > 0" class="md:hidden space-y-3">
          <div
            v-for="room in filteredRooms"
            :key="room.code"
            class="bg-white rounded-2xl p-4 border border-[#1A3C6E]/[0.08] shadow-xs"
          >
            <div class="flex items-start justify-between gap-2 mb-3">
              <div>
                <h3 class="font-extrabold text-primary text-base leading-tight">{{ room.code }}</h3>
                <p class="text-xs text-slate-500">{{ room.name }} · {{ room.capacity }} kursi</p>
              </div>
              <span class="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full shrink-0">{{ shortFloor(room.location) }}</span>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <button
                v-for="(slot, idx) in room.slots"
                :key="idx"
                @click="openSlotModal(room, slot, idx)"
                class="p-2.5 rounded-xl border text-left transition-all cursor-pointer"
                :class="[
                  slot.status === 'kosong' ? 'bg-slate-50 border-dashed border-slate-200' : (statusConfig[slot.status]?.card || 'bg-slate-50 border-slate-200'),
                  isDimmed(slot.status) ? 'opacity-25' : ''
                ]"
              >
                <div class="flex items-center justify-between text-[10px] font-bold mb-1">
                  <span class="font-mono text-slate-500">{{ timeSlots[idx]?.replace(' - ', '-') }}</span>
                  <span v-if="slot.status === 'kosong'" class="text-emerald-700">Kosong</span>
                  <span v-else :class="statusConfig[slot.status]?.text">{{ statusConfig[slot.status]?.label }}</span>
                </div>
                <p class="text-[11px] font-semibold text-slate-800 truncate">
                  {{ slot.status === 'kosong' ? 'Tersedia dipinjam' : slot.title }}
                </p>
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>

    <!-- Slot Detail Modal -->
    <Teleport to="body">
      <div
        v-if="activeModal"
        class="fixed inset-0 z-[9999] bg-primary/30 backdrop-blur-sm flex items-center justify-center p-4"
        @click.self="activeModal = null"
      >
        <div class="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-slate-100 overflow-hidden animate-modal-in">
          <div class="px-6 pt-6 pb-4 border-b border-slate-100 flex items-start justify-between gap-4">
            <div>
              <p class="text-[10px] font-bold uppercase tracking-[0.18em] text-secondary">{{ activeModal.room.location }}</p>
              <h3 class="text-xl font-extrabold text-primary mt-0.5">{{ activeModal.room.code }}</h3>
              <p class="text-xs text-slate-500 font-medium">{{ activeModal.room.name }} · Kapasitas {{ activeModal.room.capacity }} orang</p>
            </div>
            <button @click="activeModal = null" class="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer">
              <span class="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          <div class="px-6 py-5 space-y-4">
            <div class="flex items-center justify-between bg-surface-container-low/80 rounded-2xl p-3.5">
              <div>
                <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Tanggal &amp; Jam</p>
                <p class="text-sm font-bold text-primary mt-0.5">{{ dayName }}, {{ dateString }}</p>
                <p class="text-xs font-mono text-secondary">{{ activeModal.slot.timeRange || activeModal.label }} WIB</p>
              </div>
              <span
                class="px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider"
                :class="activeModal.slot.status === 'kosong' ? 'bg-emerald-100 text-emerald-800' : (statusConfig[activeModal.slot.status]?.badge || 'bg-slate-100 text-slate-700')"
              >
                {{ activeModal.slot.status === 'kosong' ? 'Kosong' : (statusConfig[activeModal.slot.status]?.label || activeModal.slot.status) }}
              </span>
            </div>

            <div v-if="activeModal.slot.status !== 'kosong'">
              <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Kegiatan / Mata Kuliah</p>
              <p class="text-sm font-bold text-slate-900 leading-relaxed">{{ activeModal.slot.title }}</p>
              <p v-if="activeModal.slot.person && activeModal.slot.person !== '-'" class="text-xs text-slate-500 mt-1.5">
                {{ activeModal.slot.source === 'booking' ? 'Pemohon' : 'Semester' }}: <span class="font-semibold text-slate-700">{{ activeModal.slot.person }}</span>
              </p>
            </div>
            <div v-else class="text-sm text-slate-600 leading-relaxed">
              Ruangan tersedia pada slot waktu ini dan siap diajukan untuk perkuliahan pengganti, rapat, atau kegiatan kampus.
            </div>

            <div v-if="activeModal.room.facilities?.length">
              <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Fasilitas</p>
              <div class="flex flex-wrap gap-1.5">
                <span v-for="f in activeModal.room.facilities" :key="f" class="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[11px] font-semibold">
                  {{ f }}
                </span>
              </div>
            </div>
          </div>

          <div class="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button @click="activeModal = null" class="px-4 py-2 rounded-full text-xs font-bold text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer">
              Tutup
            </button>
            <button
              v-if="activeModal.slot.status === 'kosong' && !authStore.isAdmin"
              @click="bookFromModal"
              class="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-primary text-white text-xs font-bold hover:bg-primary-container transition-colors shadow-sm cursor-pointer"
            >
              <span class="material-symbols-outlined text-[16px]">add_circle</span>
              Pinjam Slot Ini
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Footer -->
    <footer class="w-full py-10 border-t border-[#1A3C6E]/[0.06] bg-white/60 px-4">
      <div class="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <div>
          © 2026 <span class="font-bold text-primary">CLASSINFY</span> — Kampus UNESA 5 Magetan · Data {{ semester }}
        </div>
        <div class="flex flex-wrap items-center justify-center gap-5 font-semibold">
          <a v-if="authStore.isAuthenticated" @click="goToDashboard" class="hover:text-secondary transition-colors cursor-pointer">Dashboard</a>
          <router-link to="/peminjaman" class="hover:text-secondary transition-colors">Peminjaman</router-link>
          <router-link to="/team" class="hover:text-secondary transition-colors">Tentang &amp; Tim</router-link>
          <a :href="NOTION_PM_URL" target="_blank" rel="noopener noreferrer" class="hover:text-secondary transition-colors">PM Dashboard (Notion)</a>
        </div>
      </div>
    </footer>
  </div>
</template>
