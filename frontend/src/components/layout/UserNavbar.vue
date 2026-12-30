<template>
  <div class="fixed top-4 left-0 w-full z-50 px-4 sm:px-6 flex justify-center pointer-events-none">
    <header class="pointer-events-auto flex items-center justify-between px-4 sm:px-6 rounded-full w-full max-w-[1040px] h-[64px] bg-white/90 backdrop-blur-md border border-[#1A3C6E]/[0.08] shadow-[0_10px_32px_rgba(0,38,83,0.08)] nav-dropdown-area">
      <!-- Brand -->
      <router-link to="/" class="flex items-center gap-2.5 group shrink-0">
        <div class="w-9 h-9 rounded-xl bg-[#1A3C6E] flex items-center justify-center shadow-sm transition-transform duration-200 group-hover:scale-105">
          <svg class="w-5 h-5" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <path d="M16 5L4 11.5L16 18L26 12.58V20H28V11.5L16 5ZM8 17.67V22.67L16 27L24 22.67V17.67L16 22L8 17.67Z" fill="#ffffff"/>
          </svg>
        </div>
        <div class="flex flex-col leading-none">
          <span class="text-lg sm:text-xl font-extrabold tracking-tight text-primary">CLASSINFY</span>
          <span class="text-[9px] font-bold tracking-[0.18em] text-secondary/80 uppercase hidden sm:block">UNESA Kampus 5</span>
        </div>
      </router-link>

      <!-- Desktop Navigation -->
      <nav class="hidden md:flex items-center gap-1 font-semibold text-sm">
        <router-link
          to="/"
          class="px-4 py-2 rounded-full transition-all duration-200"
          :class="route.path === '/' ? 'bg-primary-container text-white shadow-sm' : 'text-primary-container/80 hover:text-primary hover:bg-surface-container-low'"
        >
          Monitoring
        </router-link>

        <router-link
          v-if="authStore.isAuthenticated"
          to="/dashboard"
          class="px-4 py-2 rounded-full transition-all duration-200"
          :class="route.path === '/dashboard' ? 'bg-primary-container text-white shadow-sm' : 'text-primary-container/80 hover:text-primary hover:bg-surface-container-low'"
        >
          Dashboard
        </router-link>

        <router-link
          v-if="authStore.isAuthenticated && authStore.isAdmin"
          to="/admin/dashboard"
          class="px-4 py-2 rounded-full transition-all duration-200"
          :class="route.path.startsWith('/admin') ? 'bg-primary-container text-white shadow-sm' : 'text-primary-container/80 hover:text-primary hover:bg-surface-container-low'"
        >
          Admin Panel
        </router-link>
        <router-link
          v-else
          to="/peminjaman"
          class="px-4 py-2 rounded-full transition-all duration-200"
          :class="route.path === '/peminjaman' ? 'bg-primary-container text-white shadow-sm' : 'text-primary-container/80 hover:text-primary hover:bg-surface-container-low'"
        >
          Peminjaman
        </router-link>

        <router-link
          to="/team"
          class="px-4 py-2 rounded-full transition-all duration-200"
          :class="route.path === '/team' ? 'bg-primary-container text-white shadow-sm' : 'text-primary-container/80 hover:text-primary hover:bg-surface-container-low'"
        >
          Tentang
        </router-link>
      </nav>

      <!-- Actions -->
      <div class="flex items-center gap-2 sm:gap-3">
        <template v-if="authStore.isAuthenticated">
          <router-link to="/notifikasi" class="relative p-2 text-primary-container/80 hover:text-primary hover:bg-surface-container-low rounded-full transition-colors" title="Notifikasi">
            <span class="material-symbols-outlined text-[20px] block">notifications</span>
            <span v-if="unreadCount > 0" class="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 bg-red-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center border border-white">{{ unreadCount }}</span>
          </router-link>
          <router-link to="/chat" class="relative p-2 text-primary-container/80 hover:text-primary hover:bg-surface-container-low rounded-full transition-colors" title="Chat dengan Admin">
            <span class="material-symbols-outlined text-[20px] block">chat</span>
            <span v-if="unreadChatsCount > 0" class="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 bg-red-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center border border-white">{{ unreadChatsCount }}</span>
          </router-link>

          <div class="text-right hidden lg:block pl-1">
            <p class="text-[10px] font-extrabold text-primary leading-none uppercase tracking-wider">{{ authStore.user?.role?.name || 'User' }}</p>
            <p class="text-[11px] text-slate-500 font-medium truncate max-w-[120px]">{{ authStore.user?.username || '' }}</p>
          </div>

          <div class="relative">
            <button
              @click="toggleProfileDropdown"
              class="w-9 h-9 rounded-full bg-primary-container flex items-center justify-center text-white font-bold text-xs shadow-sm cursor-pointer hover:scale-105 transition-transform bg-cover bg-center border-2 border-white"
              :style="authStore.user?.profilePicture ? `background-image: url(${API_URL}${authStore.user.profilePicture})` : ''"
              aria-label="Menu Profil"
            >
              {{ !authStore.user?.profilePicture ? initials : '' }}
            </button>

            <div v-if="showProfileDropdown" class="absolute top-12 right-0 w-56 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-50 animate-modal-in">
              <div class="p-4 border-b border-slate-100 bg-slate-50">
                <p class="font-bold text-slate-900 text-sm truncate">{{ authStore.user?.username }}</p>
                <p class="text-xs text-slate-500 truncate">{{ authStore.user?.email }}</p>
              </div>
              <div class="p-2 space-y-0.5">
                <button @click="openProfileModal" class="w-full text-left px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-xl transition-colors flex items-center gap-2.5 font-medium cursor-pointer">
                  <span class="material-symbols-outlined text-[18px]">person</span>
                  Pengaturan Profil
                </button>
                <router-link to="/riwayat" @click="showProfileDropdown = false" class="w-full text-left px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-xl transition-colors flex items-center gap-2.5 font-medium">
                  <span class="material-symbols-outlined text-[18px]">history</span>
                  Riwayat Peminjaman
                </router-link>
                <button @click="handleLogout" class="w-full text-left px-3.5 py-2 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-colors flex items-center gap-2.5 font-medium cursor-pointer">
                  <span class="material-symbols-outlined text-[18px]">logout</span>
                  Keluar
                </button>
              </div>
            </div>
          </div>
        </template>

        <button
          v-else
          @click="router.push('/auth/login')"
          class="hidden sm:inline-flex items-center gap-1.5 bg-primary-container text-white px-5 py-2 rounded-full text-sm font-bold hover:bg-primary transition-colors shadow-sm cursor-pointer"
        >
          <span>Masuk</span>
          <span class="material-symbols-outlined text-[16px]">arrow_forward</span>
        </button>

        <!-- Mobile Menu Button -->
        <button
          @click="mobileMenuOpen = !mobileMenuOpen"
          class="md:hidden p-2 rounded-full text-primary-container hover:bg-surface-container-low transition-colors cursor-pointer"
          aria-label="Toggle Menu"
        >
          <span class="material-symbols-outlined text-[22px] block">{{ mobileMenuOpen ? 'close' : 'menu' }}</span>
        </button>
      </div>
    </header>

    <!-- Mobile Dropdown Drawer -->
    <div
      v-if="mobileMenuOpen"
      class="pointer-events-auto md:hidden fixed top-[88px] left-4 right-4 bg-white rounded-3xl shadow-2xl border border-slate-100 p-4 z-40 animate-modal-in nav-dropdown-area"
    >
      <nav class="flex flex-col gap-1 text-sm font-semibold">
        <router-link to="/" @click="mobileMenuOpen = false" class="px-4 py-3 rounded-2xl transition-colors" :class="route.path === '/' ? 'bg-primary-container text-white' : 'text-primary-container hover:bg-slate-50'">Monitoring Ruang</router-link>
        <router-link v-if="authStore.isAuthenticated" to="/dashboard" @click="mobileMenuOpen = false" class="px-4 py-3 rounded-2xl transition-colors" :class="route.path === '/dashboard' ? 'bg-primary-container text-white' : 'text-primary-container hover:bg-slate-50'">Dashboard</router-link>
        <router-link v-if="authStore.isAuthenticated && authStore.isAdmin" to="/admin/dashboard" @click="mobileMenuOpen = false" class="px-4 py-3 rounded-2xl transition-colors" :class="route.path.startsWith('/admin') ? 'bg-primary-container text-white' : 'text-primary-container hover:bg-slate-50'">Admin Panel</router-link>
        <router-link v-else to="/peminjaman" @click="mobileMenuOpen = false" class="px-4 py-3 rounded-2xl transition-colors" :class="route.path === '/peminjaman' ? 'bg-primary-container text-white' : 'text-primary-container hover:bg-slate-50'">Ajukan Peminjaman</router-link>
        <router-link to="/team" @click="mobileMenuOpen = false" class="px-4 py-3 rounded-2xl transition-colors" :class="route.path === '/team' ? 'bg-primary-container text-white' : 'text-primary-container hover:bg-slate-50'">Tentang &amp; Tim</router-link>
        <router-link v-if="!authStore.isAuthenticated" to="/auth/login" @click="mobileMenuOpen = false" class="mt-2 px-4 py-3 rounded-2xl bg-primary-container text-white text-center font-bold">Masuk ke Akun</router-link>
      </nav>
    </div>
  </div>

  <!-- Profile Modal -->
  <Teleport to="body">
    <div v-if="showProfileModal" class="fixed inset-0 bg-primary/25 backdrop-blur-sm z-[9999] flex items-center justify-center p-4" @click.self="showProfileModal = false">
      <div class="bg-white w-full max-w-[560px] rounded-3xl shadow-2xl overflow-hidden flex flex-col relative animate-modal-in border border-slate-100">
        <button @click="showProfileModal = false" class="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors cursor-pointer z-10">
          <span class="material-symbols-outlined">close</span>
        </button>

        <div class="px-7 pt-7 pb-5 border-b border-slate-100">
          <h2 class="text-xl font-extrabold text-primary tracking-tight">Profil Pengguna</h2>
          <div class="flex items-center gap-2 mt-1">
            <span class="text-xs text-slate-500 font-medium">Peran:</span>
            <span class="text-secondary font-bold text-[10px] tracking-wider uppercase bg-secondary-fixed px-2.5 py-0.5 rounded-full">{{ authStore.user?.role?.name || 'Mahasiswa' }}</span>
          </div>
        </div>

        <div class="px-7 py-6 space-y-6">
          <div class="flex flex-col sm:flex-row gap-6 items-start">
            <div class="relative shrink-0">
              <div
                class="w-20 h-20 rounded-2xl bg-surface-container-low flex items-center justify-center text-primary font-extrabold text-3xl border-2 border-slate-100 bg-cover bg-center"
                :style="profilePreview ? `background-image: url(${profilePreview})` : (authStore.user?.profilePicture ? `background-image: url(${API_URL}${authStore.user.profilePicture})` : '')"
              >
                {{ (!profilePreview && !authStore.user?.profilePicture) ? initials : '' }}
              </div>
              <label class="absolute -bottom-2 -right-2 bg-primary text-white p-1.5 rounded-full shadow-md cursor-pointer hover:scale-110 transition-transform border-2 border-white flex items-center justify-center">
                <span class="material-symbols-outlined text-[15px]">edit</span>
                <input type="file" class="hidden" accept="image/*" @change="onFileSelected" />
              </label>
            </div>
            <div class="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
              <div>
                <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Nama Lengkap</p>
                <p class="text-slate-900 font-semibold text-sm">{{ authStore.user?.username }}</p>
              </div>
              <div>
                <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Status</p>
                <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-green-50 text-green-700 font-bold text-[10px] uppercase">
                  <span class="w-1.5 h-1.5 rounded-full bg-green-500"></span>Aktif
                </span>
              </div>
              <div class="sm:col-span-2">
                <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Email</p>
                <p class="text-slate-900 font-semibold text-sm break-all">{{ authStore.user?.email }}</p>
              </div>
            </div>
          </div>

          <div v-if="selectedFile" class="flex justify-end pt-4 border-t border-slate-100">
            <button @click="saveProfile" :disabled="isUploading" class="px-5 py-2.5 rounded-xl text-sm font-bold bg-primary text-white hover:bg-primary-container transition-colors shadow-sm disabled:opacity-50 cursor-pointer flex items-center gap-2">
              <span>{{ isUploading ? 'Menyimpan...' : 'Simpan Foto Profil' }}</span>
              <span v-if="!isUploading" class="material-symbols-outlined text-[16px]">save</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import axios from 'axios'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const API_URL = (import.meta.env.VITE_API_URL ?? '') || (import.meta.env.DEV ? 'http://localhost:3000' : '')

const notifications = ref([])
const showProfileDropdown = ref(false)
const showProfileModal = ref(false)
const mobileMenuOpen = ref(false)
const selectedFile = ref(null)
const profilePreview = ref(null)
const isUploading = ref(false)

const initials = computed(() => {
  if (!authStore.user?.username) return 'U'
  return authStore.user.username.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
})

const unreadCount = computed(() => notifications.value.filter(n => !n.isRead && n.title !== 'Pesan Baru dari Admin').length)
const unreadChatsCount = computed(() => notifications.value.filter(n => !n.isRead && n.title === 'Pesan Baru dari Admin').length)

const fetchNotifications = async () => {
  if (!authStore.isAuthenticated) return
  try {
    const res = await axios.get(`${API_URL}/api/notifications`, { headers: authStore.getAuthHeaders() })
    notifications.value = res.data.data || []
  } catch (error) {
    if (error.response?.status === 401 || error.response?.status === 403) {
      authStore.logout()
    }
  }
}

const toggleProfileDropdown = () => {
  showProfileDropdown.value = !showProfileDropdown.value
}

const closeDropdowns = (e) => {
  if (!e.target.closest('.nav-dropdown-area')) {
    showProfileDropdown.value = false
    mobileMenuOpen.value = false
  }
}

const handleKeydown = (e) => {
  if (e.key === 'Escape') {
    showProfileDropdown.value = false
    showProfileModal.value = false
    mobileMenuOpen.value = false
  }
}

const handleLogout = () => {
  if (confirm('Apakah Anda yakin ingin keluar?')) {
    authStore.logout()
    showProfileDropdown.value = false
    router.push('/auth/login')
  }
}

const openProfileModal = () => {
  showProfileDropdown.value = false
  showProfileModal.value = true
  selectedFile.value = null
  profilePreview.value = null
}

const onFileSelected = (e) => {
  const file = e.target.files[0]
  if (file) {
    selectedFile.value = file
    profilePreview.value = URL.createObjectURL(file)
  }
}

const saveProfile = async () => {
  if (!selectedFile.value) return
  isUploading.value = true
  const formData = new FormData()
  formData.append('profilePicture', selectedFile.value)
  try {
    const res = await axios.post(`${API_URL}/api/auth/profile-picture`, formData, {
      headers: { ...authStore.getAuthHeaders(), 'Content-Type': 'multipart/form-data' },
    })
    if (res.data.success) {
      authStore.user.profilePicture = res.data.profilePicture
      localStorage.setItem('user', JSON.stringify(authStore.user))
    }
    showProfileModal.value = false
  } catch (error) {
    alert('Gagal mengunggah foto profil.')
  } finally {
    isUploading.value = false
  }
}

let pollInterval = null

onMounted(() => {
  fetchNotifications()
  pollInterval = setInterval(fetchNotifications, 15000)
  document.addEventListener('click', closeDropdowns)
  document.addEventListener('keydown', handleKeydown)
  window.addEventListener('refresh-notifications', fetchNotifications)
})

onUnmounted(() => {
  if (pollInterval) clearInterval(pollInterval)
  document.removeEventListener('click', closeDropdowns)
  document.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('refresh-notifications', fetchNotifications)
})
</script>
