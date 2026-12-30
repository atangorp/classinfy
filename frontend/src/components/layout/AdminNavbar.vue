<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import axios from 'axios'
import { useAuthStore } from '../../stores/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const API_URL = (import.meta.env.VITE_API_URL ?? '') || (import.meta.env.DEV ? 'http://localhost:3000' : '')

const notifications = ref([])
const unreadCount = ref(0)
const unreadChatsCount = ref(0)
const unverifiedCount = ref(0)
const showProfileDropdown = ref(false)
const mobileMenuOpen = ref(false)

const navLinks = [
  { name: 'Dashboard', path: '/admin/dashboard' },
  { name: 'Fasilitas', path: '/admin/fasilitas' },
  { name: 'Akademik', path: '/admin/akademik' },
  { name: 'Permohonan', path: '/admin/permohonan' },
  { name: 'Users', path: '/admin/users' },
]

const logout = () => {
  authStore.logout()
  router.push('/auth/login')
}

const fetchNotifications = async () => {
  try {
    const [resUsers, resNotif] = await Promise.all([
      axios.get(`${API_URL}/api/users`, { headers: authStore.getAuthHeaders() }),
      axios.get(`${API_URL}/api/notifications`, { headers: authStore.getAuthHeaders() }),
    ])
    const users = resUsers.data.data || []
    unverifiedCount.value = users.filter(u => !u.isVerified).length
    notifications.value = resNotif.data.data || []
    unreadCount.value = notifications.value.filter(n => !n.isRead && n.title !== 'Pesan Chat Masuk').length
    unreadChatsCount.value = notifications.value.filter(n => !n.isRead && n.title === 'Pesan Chat Masuk').length
  } catch (error) {
    console.error('Failed fetching data for admin navbar', error)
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

let pollInterval = null

onMounted(() => {
  fetchNotifications()
  pollInterval = setInterval(fetchNotifications, 15000)
  document.addEventListener('click', closeDropdowns)
  window.addEventListener('refresh-notifications', fetchNotifications)
})

onUnmounted(() => {
  if (pollInterval) clearInterval(pollInterval)
  document.removeEventListener('click', closeDropdowns)
  window.removeEventListener('refresh-notifications', fetchNotifications)
})
</script>

<template>
  <div class="fixed top-4 inset-x-0 z-50 px-3 sm:px-6 flex justify-center pointer-events-none">
    <nav class="pointer-events-auto bg-white/90 backdrop-blur-md shadow-[0_10px_32px_rgba(0,38,83,0.08)] border border-[#1A3C6E]/[0.08] rounded-full px-3 sm:px-5 h-[64px] flex items-center gap-2 sm:gap-4 max-w-6xl w-full justify-between overflow-visible nav-dropdown-area">
      <!-- Logo -->
      <router-link to="/" class="flex items-center gap-2 shrink-0 group">
        <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#1A3C6E] flex items-center justify-center shadow-sm transition-transform group-hover:scale-105">
          <svg class="w-4 h-4 sm:w-5 sm:h-5" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <path d="M16 5L4 11.5L16 18L26 12.58V20H28V11.5L16 5ZM8 17.67V22.67L16 27L24 22.67V17.67L16 22L8 17.67Z" fill="#ffffff"/>
          </svg>
        </div>
        <div class="flex flex-col leading-none">
          <span class="text-base sm:text-lg font-extrabold tracking-tight text-[#1A3C6E]">CLASSINFY</span>
          <span class="text-[8px] font-bold tracking-[0.16em] text-secondary/80 uppercase hidden lg:block">Admin Center</span>
        </div>
      </router-link>

      <!-- Desktop Nav Links -->
      <div class="hidden md:flex items-center gap-0.5 lg:gap-1 min-w-0">
        <router-link
          v-for="link in navLinks"
          :key="link.path"
          :to="link.path"
          :class="route.path === link.path || (link.path === '/admin/permohonan' && route.path.startsWith('/admin/permohonan'))
            ? 'bg-[#1A3C6E] text-white shadow-sm'
            : 'text-slate-600 hover:bg-slate-100 hover:text-primary'"
          class="relative px-3 lg:px-4 py-2 rounded-full text-xs lg:text-sm font-bold transition-all duration-200 flex items-center gap-1 whitespace-nowrap"
        >
          <span>{{ link.name }}</span>
          <span
            v-if="link.path === '/admin/users' && unverifiedCount > 0"
            class="px-1.5 py-0.5 text-[9px] font-black rounded-full"
            :class="route.path === link.path ? 'bg-white text-primary' : 'bg-amber-100 text-amber-800'"
          >
            {{ unverifiedCount }}
          </span>
        </router-link>
      </div>

      <!-- User Profile & Icons -->
      <div class="flex items-center gap-2 sm:gap-3">
        <router-link to="/notifikasi" class="relative p-2 text-[#1A3C6E]/70 hover:text-[#1A3C6E] hover:bg-slate-100 rounded-full transition-colors" title="Notifikasi Sistem">
          <span class="material-symbols-outlined text-[20px] block">notifications</span>
          <span v-if="unreadCount > 0" class="absolute top-0.5 right-0.5 bg-red-600 text-white text-[9px] min-w-[16px] h-4 px-1 flex items-center justify-center rounded-full font-bold border border-white">{{ unreadCount }}</span>
        </router-link>
        <router-link to="/chat" class="relative p-2 text-[#1A3C6E]/70 hover:text-[#1A3C6E] hover:bg-slate-100 rounded-full transition-colors" title="Pesan Masuk">
          <span class="material-symbols-outlined text-[20px] block">forum</span>
          <span v-if="unreadChatsCount > 0" class="absolute top-0.5 right-0.5 bg-red-600 text-white text-[9px] min-w-[16px] h-4 px-1 flex items-center justify-center rounded-full font-bold border border-white">{{ unreadChatsCount }}</span>
        </router-link>

        <div class="relative">
          <button
            @click="toggleProfileDropdown"
            class="w-9 h-9 rounded-full bg-gradient-to-tr from-[#001B3F] to-blue-700 text-white flex items-center justify-center font-bold text-sm hover:shadow-md transition-all border-2 border-white shadow-sm cursor-pointer bg-cover bg-center"
            :style="authStore.user?.profilePicture ? `background-image: url(${API_URL}${authStore.user.profilePicture})` : ''"
            aria-label="Menu Admin"
          >
            {{ !authStore.user?.profilePicture ? (authStore.user?.username?.charAt(0).toUpperCase() || 'A') : '' }}
          </button>

          <div v-if="showProfileDropdown" class="absolute top-12 right-0 w-52 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-50 animate-modal-in">
            <div class="p-4 border-b border-slate-100 bg-slate-50">
              <p class="font-bold text-slate-900 text-sm truncate">{{ authStore.user?.username }}</p>
              <p class="text-xs text-slate-500 truncate">{{ authStore.user?.email }}</p>
            </div>
            <div class="p-2 space-y-0.5">
              <router-link to="/" @click="showProfileDropdown = false" class="w-full text-left px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-xl transition-colors flex items-center gap-2.5 font-medium">
                <span class="material-symbols-outlined text-[18px]">grid_view</span>
                Monitoring Publik
              </router-link>
              <button @click="logout" class="w-full text-left px-3.5 py-2 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-colors flex items-center gap-2.5 font-medium cursor-pointer">
                <span class="material-symbols-outlined text-[18px]">logout</span>
                Keluar
              </button>
            </div>
          </div>
        </div>

        <button
          @click="mobileMenuOpen = !mobileMenuOpen"
          class="md:hidden p-2 rounded-full text-primary-container hover:bg-slate-100 transition-colors cursor-pointer"
          aria-label="Toggle Menu"
        >
          <span class="material-symbols-outlined text-[22px] block">{{ mobileMenuOpen ? 'close' : 'menu' }}</span>
        </button>
      </div>
    </nav>

    <div
      v-if="mobileMenuOpen"
      class="pointer-events-auto md:hidden fixed top-[88px] left-4 right-4 bg-white rounded-3xl shadow-2xl border border-slate-100 p-4 z-40 animate-modal-in nav-dropdown-area"
    >
      <div class="flex flex-col gap-1 text-sm font-bold">
        <router-link
          v-for="link in navLinks"
          :key="link.path"
          :to="link.path"
          @click="mobileMenuOpen = false"
          :class="route.path === link.path ? 'bg-[#1A3C6E] text-white' : 'text-slate-700 hover:bg-slate-50'"
          class="px-4 py-3 rounded-2xl flex items-center justify-between"
        >
          <span>{{ link.name }}</span>
          <span v-if="link.path === '/admin/users' && unverifiedCount > 0" class="px-2 py-0.5 text-[10px] rounded-full bg-amber-100 text-amber-800">{{ unverifiedCount }} pending</span>
        </router-link>
      </div>
    </div>
  </div>
</template>
