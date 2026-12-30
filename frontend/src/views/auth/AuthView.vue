<template>
  <div class="bg-grid font-body text-on-surface min-h-screen flex flex-col justify-between">
    <!-- TopNavBar -->
    <div class="w-full px-4 sm:px-6 pt-5 flex justify-center">
      <nav class="w-full max-w-[960px] bg-white/90 backdrop-blur-md rounded-full px-4 sm:px-6 h-[64px] flex items-center justify-between shadow-[0_10px_32px_rgba(0,38,83,0.08)] border border-[#1A3C6E]/[0.08]">
        <router-link to="/" class="flex items-center gap-2.5">
          <div class="w-9 h-9 rounded-xl bg-[#1A3C6E] flex items-center justify-center shadow-sm">
            <svg class="w-5 h-5" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <path d="M16 5L4 11.5L16 18L26 12.58V20H28V11.5L16 5ZM8 17.67V22.67L16 27L24 22.67V17.67L16 22L8 17.67Z" fill="#ffffff"/>
            </svg>
          </div>
          <span class="text-lg sm:text-xl font-extrabold tracking-tight text-primary">CLASSINFY</span>
        </router-link>
        <div class="flex items-center gap-3 sm:gap-5">
          <router-link to="/" class="hidden sm:inline text-sm font-semibold text-slate-600 hover:text-primary transition-colors">Monitoring</router-link>
          <button
            @click="router.push(isLogin ? '/auth/register' : '/auth/login')"
            class="bg-primary-container hover:bg-primary text-white px-5 py-2 rounded-full font-bold text-xs sm:text-sm transition-colors cursor-pointer"
          >
            {{ isLogin ? 'Daftar' : 'Masuk' }}
          </button>
        </div>
      </nav>
    </div>

    <!-- Main Content -->
    <main class="flex-1 flex items-center justify-center px-4 py-12">
      <div class="w-full max-w-[460px] bg-white rounded-[28px] p-7 sm:p-9 shadow-[0_20px_50px_rgba(0,38,83,0.1)] border border-[#1A3C6E]/[0.08]">
        <!-- Header -->
        <div class="text-center mb-7">
          <div class="inline-flex items-center justify-center w-14 h-14 bg-primary-container rounded-2xl mb-4 shadow-md">
            <span class="material-symbols-outlined text-white text-3xl" style="font-variation-settings: 'FILL' 1;">{{ isLogin ? 'school' : 'person_add' }}</span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-primary">{{ isLogin ? 'Masuk ke CLASSINFY' : 'Daftar Akun Baru' }}</h1>
          <p class="text-sm text-slate-500 font-medium mt-1.5">{{ isLogin ? 'Monitoring & peminjaman ruang Kampus UNESA 5' : 'Akun baru diverifikasi oleh administrator sebelum aktif' }}</p>
        </div>

        <!-- Quick Demo Accounts (Login only) -->
        <div v-if="isLogin" class="mb-6 p-3.5 rounded-2xl bg-surface-container-low/80 border border-primary/10">
          <div class="flex items-center justify-between mb-2">
            <span class="text-[10px] font-extrabold uppercase tracking-[0.16em] text-secondary">Coba Akun Demo (1 Klik)</span>
            <span class="text-[10px] font-mono text-slate-400">pw: password123</span>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            <button
              v-for="d in demoAccounts"
              :key="d.email"
              type="button"
              @click="fillDemo(d.email)"
              class="py-1.5 px-2 rounded-xl bg-white border border-slate-200/80 hover:border-primary hover:bg-primary hover:text-white text-[11px] font-bold text-primary transition-all cursor-pointer"
            >
              {{ d.label }}
            </button>
          </div>
        </div>

        <!-- Role Pills (Register only) -->
        <div v-if="!isLogin" class="flex flex-wrap justify-center gap-2 mb-6">
          <button
            v-for="role in roleOptions"
            :key="role.id"
            type="button"
            @click="selectedRoleId = role.id"
            :class="[
              'px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors flex items-center gap-1.5 cursor-pointer',
              selectedRoleId === role.id
                ? 'bg-primary text-white border-primary shadow-sm'
                : 'bg-surface-container-low text-primary border-transparent hover:bg-surface-container-high'
            ]"
          >
            <span class="material-symbols-outlined text-[15px]">{{ role.icon }}</span>
            {{ role.label }}
          </button>
        </div>

        <!-- Form -->
        <form @submit.prevent="handleSubmit" class="space-y-4">
          <div v-if="!isLogin">
            <label class="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Username / Nama Lengkap</label>
            <div class="relative">
              <input
                v-model="username"
                :disabled="isLoading"
                required
                class="w-full px-4 py-3 bg-surface-container-low/80 border border-transparent focus:border-secondary/40 focus:bg-white rounded-xl text-sm text-on-surface placeholder:text-slate-400 focus:ring-2 focus:ring-secondary/15 transition-all outline-none"
                placeholder="Nama lengkap Anda"
                type="text"
              />
              <span class="material-symbols-outlined absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">person</span>
            </div>
          </div>

          <div v-if="!isLogin && selectedRoleId !== 1" class="grid grid-cols-2 gap-3">
            <div :class="selectedRoleId === 3 ? 'col-span-2' : 'col-span-1'">
              <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Prodi</label>
              <select v-model="selectedProdiId" class="w-full px-3 py-3 bg-surface-container-low/80 border-none rounded-xl text-sm text-on-surface focus:ring-2 focus:ring-secondary/15 outline-none cursor-pointer">
                <option value="" disabled>Pilih Prodi</option>
                <option v-for="p in prodis" :key="p.id" :value="p.id">{{ p.name }}</option>
              </select>
            </div>
            <div v-if="selectedRoleId === 4">
              <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Matkul</label>
              <select v-model="singleSelectedMatkulId" class="w-full px-3 py-3 bg-surface-container-low/80 border-none rounded-xl text-sm text-on-surface focus:ring-2 focus:ring-secondary/15 outline-none cursor-pointer">
                <option value="" disabled>Pilih Matkul</option>
                <option v-for="m in filteredMatkuls" :key="m.id" :value="m.id">{{ m.name }}</option>
              </select>
            </div>
            <div v-if="selectedRoleId === 3" class="col-span-2">
              <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Matkul yang Diampu</label>
              <div v-if="filteredMatkuls.length === 0" class="text-xs text-slate-400 italic">Silakan pilih prodi terlebih dahulu.</div>
              <div v-else class="flex flex-wrap gap-1.5 max-h-[130px] overflow-y-auto p-2 border border-slate-100 rounded-xl bg-slate-50">
                <button
                  v-for="m in filteredMatkuls"
                  :key="m.id"
                  @click="toggleMatkul(m.id)"
                  type="button"
                  :class="[
                    'px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer',
                    selectedMatkulIds.includes(m.id)
                      ? 'bg-primary text-white border-primary'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-primary/40'
                  ]"
                >
                  {{ m.name }}
                </button>
              </div>
            </div>
            <div v-if="selectedRoleId === 4 || selectedRoleId === 2" :class="selectedRoleId === 4 ? 'col-span-2' : 'col-span-1'">
              <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Kelas</label>
              <select v-model="selectedKelasId" class="w-full px-3 py-3 bg-surface-container-low/80 border-none rounded-xl text-sm text-on-surface focus:ring-2 focus:ring-secondary/15 outline-none cursor-pointer">
                <option value="">Pilih Kelas</option>
                <option v-for="k in filteredKelas" :key="k.id" :value="k.id">{{ k.name }}</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Email</label>
            <div class="relative">
              <input
                v-model="email"
                :disabled="isLoading"
                required
                :class="['w-full px-4 py-3 bg-surface-container-low/80 border rounded-xl text-sm text-on-surface placeholder:text-slate-400 transition-all outline-none', errorMsg ? 'border-rose-300 ring-2 ring-rose-100' : 'border-transparent focus:border-secondary/40 focus:bg-white focus:ring-2 focus:ring-secondary/15']"
                placeholder="nama@classinfy.ac.id"
                type="email"
              />
              <span :class="['material-symbols-outlined absolute right-3.5 top-1/2 -translate-y-1/2 text-[18px]', errorMsg ? 'text-rose-500' : 'text-slate-400']">mail</span>
            </div>
          </div>

          <div>
            <label class="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Password</label>
            <div class="relative">
              <input
                v-model="password"
                :disabled="isLoading"
                required
                :class="['w-full px-4 py-3 bg-surface-container-low/80 border rounded-xl text-sm text-on-surface placeholder:text-slate-400 transition-all outline-none', errorMsg ? 'border-rose-300 ring-2 ring-rose-100' : 'border-transparent focus:border-secondary/40 focus:bg-white focus:ring-2 focus:ring-secondary/15']"
                placeholder="••••••••"
                :type="showPassword ? 'text' : 'password'"
              />
              <button
                type="button"
                @click="showPassword = !showPassword"
                class="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors cursor-pointer"
                aria-label="Tampilkan password"
              >
                <span class="material-symbols-outlined text-[18px]">{{ showPassword ? 'visibility_off' : 'visibility' }}</span>
              </button>
            </div>
          </div>

          <button
            :disabled="isLoading"
            :class="[
              'w-full py-3.5 rounded-xl font-bold text-sm tracking-wide transition-all uppercase flex items-center justify-center gap-2 mt-2',
              isLoading
                ? 'bg-slate-200 text-slate-500 cursor-wait'
                : 'bg-primary-container hover:bg-primary text-white shadow-md hover:-translate-y-0.5 active:translate-y-0 cursor-pointer'
            ]"
            type="submit"
          >
            <span v-if="isLoading" class="material-symbols-outlined animate-spin text-[18px]">sync</span>
            <span>{{ isLoading ? 'Memproses...' : (isLogin ? 'Masuk' : 'Daftar Akun') }}</span>
          </button>
        </form>

        <!-- Messages -->
        <div v-if="errorMsg" class="mt-4 flex items-center gap-2 text-rose-700 font-semibold text-xs bg-rose-50 border border-rose-200 rounded-xl py-3 px-3.5">
          <span class="material-symbols-outlined text-[18px] shrink-0">error</span>
          <span>{{ errorMsg }}</span>
        </div>
        <div v-if="successMsg" class="mt-4 flex items-center gap-2 text-emerald-700 font-semibold text-xs bg-emerald-50 border border-emerald-200 rounded-xl py-3 px-3.5">
          <span class="material-symbols-outlined text-[18px] shrink-0">check_circle</span>
          <span>{{ successMsg }}</span>
        </div>

        <div class="text-center space-y-3 mt-6 pt-5 border-t border-slate-100">
          <p v-if="isLogin" class="text-xs text-slate-500">
            Belum punya akun?
            <button @click="router.push('/auth/register')" type="button" class="font-bold text-primary hover:underline ml-1 cursor-pointer">Daftar Sekarang</button>
          </p>
          <p v-else class="text-xs text-slate-500">
            Sudah punya akun?
            <button @click="router.push('/auth/login')" type="button" class="font-bold text-primary hover:underline ml-1 cursor-pointer">Masuk di Sini</button>
          </p>
          <router-link to="/" class="inline-flex items-center gap-1.5 text-xs font-bold text-secondary hover:text-primary transition-colors">
            <span class="material-symbols-outlined text-[16px]">arrow_back</span>
            Kembali ke Monitoring
          </router-link>
        </div>
      </div>
    </main>

    <footer class="py-6 text-center text-[11px] font-medium text-slate-400">
      © 2026 CLASSINFY — Kampus UNESA 5 Magetan
    </footer>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import axios from 'axios'

const API_URL = (import.meta.env.VITE_API_URL ?? '') || (import.meta.env.DEV ? 'http://localhost:3000' : '')
const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const isLogin = computed(() => route.name !== 'register')

const demoAccounts = [
  { label: 'Admin', email: 'admin@classinfy.ac.id' },
  { label: 'Dosen', email: 'dosen@classinfy.ac.id' },
  { label: 'PJ MK', email: 'pj@classinfy.ac.id' },
  { label: 'Mahasiswa', email: 'mahasiswa@classinfy.ac.id' },
]

function fillDemo(demoEmail) {
  email.value = demoEmail
  password.value = 'password123'
  errorMsg.value = ''
}

const username = ref('')
const email = ref('')
const password = ref('')
const selectedRoleId = ref(2)
const selectedProdiId = ref('')
const selectedMatkulIds = ref([])
const singleSelectedMatkulId = ref('')
const selectedKelasId = ref('')

watch(selectedProdiId, () => {
  selectedMatkulIds.value = []
  singleSelectedMatkulId.value = ''
  selectedKelasId.value = ''
})

const toggleMatkul = (id) => {
  if (selectedMatkulIds.value.includes(id)) {
    selectedMatkulIds.value = selectedMatkulIds.value.filter(m => m !== id)
  } else {
    selectedMatkulIds.value.push(id)
  }
}

const prodis = ref([])
const matkuls = ref([])
const kelasList = ref([])
const showPassword = ref(false)
const isLoading = ref(false)
const errorMsg = ref('')
const successMsg = ref('')

const fetchAkademik = async () => {
  try {
    const [pRes, mRes, kRes] = await Promise.all([
      axios.get(`${API_URL}/api/prodis`),
      axios.get(`${API_URL}/api/matkuls`),
      axios.get(`${API_URL}/api/kelas`),
    ])
    prodis.value = pRes.data.data || []
    matkuls.value = mRes.data.data || []
    kelasList.value = kRes.data.data || []
  } catch (e) {
    console.error('Gagal memuat data akademik')
  }
}

const filteredMatkuls = computed(() => (!selectedProdiId.value ? [] : matkuls.value.filter(m => m.prodiId === selectedProdiId.value)))
const filteredKelas = computed(() => (!selectedProdiId.value ? [] : kelasList.value.filter(k => k.prodiId === selectedProdiId.value)))

onMounted(() => {
  fetchAkademik()
})

const roleOptions = [
  { id: 2, label: 'Mahasiswa', icon: 'person' },
  { id: 4, label: 'PJ MK', icon: 'school' },
  { id: 3, label: 'Dosen', icon: 'corporate_fare' },
]

const handleSubmit = async () => {
  if (!email.value || !password.value) return
  isLoading.value = true
  errorMsg.value = ''
  successMsg.value = ''

  try {
    if (isLogin.value) {
      await authStore.login(email.value, password.value)
      successMsg.value = 'Login berhasil! Mengalihkan...'
      const redirect = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/') ? route.query.redirect : null
      setTimeout(() => {
        if (redirect) router.push(redirect)
        else router.push(authStore.isAdmin ? '/admin/dashboard' : '/dashboard')
      }, 500)
    } else {
      if (!username.value) {
        errorMsg.value = 'Username / Nama Lengkap wajib diisi'
        isLoading.value = false
        return
      }
      let finalMatkulIds
      if (selectedRoleId.value === 4 && singleSelectedMatkulId.value) finalMatkulIds = [singleSelectedMatkulId.value]
      else if (selectedRoleId.value === 3 && selectedMatkulIds.value.length) finalMatkulIds = selectedMatkulIds.value

      await axios.post(`${API_URL}/api/auth/register`, {
        username: username.value,
        email: email.value,
        password: password.value,
        roleId: selectedRoleId.value,
        prodiId: selectedProdiId.value || undefined,
        matkulIds: finalMatkulIds,
        kelasId: selectedKelasId.value || undefined,
      })

      successMsg.value = 'Registrasi berhasil! Mengalihkan ke halaman login...'
      setTimeout(() => router.push('/auth/login'), 1200)
    }
  } catch (error) {
    errorMsg.value = error.response?.data?.message || 'Terjadi kesalahan saat menghubungi server.'
  } finally {
    isLoading.value = false
  }
}
</script>
