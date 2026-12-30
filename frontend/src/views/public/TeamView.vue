<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import AdminNavbar from '../../components/layout/AdminNavbar.vue'
import UserNavbar from '../../components/layout/UserNavbar.vue'

import AuroraImg from '../../assets/kelompok/Aurora.png'
import FaizImg from '../../assets/kelompok/Faiz.png'
import FathanImg from '../../assets/kelompok/Fathan.png'
import NabilaImg from '../../assets/kelompok/Nabila.png'
import NakulaImg from '../../assets/kelompok/Nakula.png'

const router = useRouter()
const authStore = useAuthStore()

if (!authStore.isAuthenticated) {
  authStore.loadFromStorage()
}

const NOTION_PM_URL = 'https://app.notion.com/p/CLASSINFY-Project-Dashboard-9e98f7ea2e3382e9b8bc015df88cdd1a'
const UNESA_SOURCE_URL = 'https://kampusunesamagetan.unesa.ac.id/page/penggunaan-ruang-perkuliahan'

const projectMetrics = [
  { label: 'Agile Sprints', value: '5 Sprint', sub: '100% tuntas (Feb – Mei 2026)' },
  { label: 'Task Completion', value: '89 / 90', sub: '98,9% task selesai di Notion' },
  { label: 'Meeting Logs', value: '25 Sesi', sub: 'Dokumentasi online & offline' },
  { label: 'Ruangan Aktif', value: '20 Ruang', sub: 'Data UNESA 5 Gasal 2026/2027' },
]

const teamMembers = [
  {
    role: 'Project Manager & Scrum Master',
    roleIcon: 'dashboard',
    roleBg: 'bg-[#1a3c6e]',
    name: 'Fathan Orvala',
    nim: '25051204271',
    github: 'https://github.com/atangorp',
    instagram: 'https://www.instagram.com/forvala_/',
    image: FathanImg,
  },
  {
    role: 'Programmer',
    roleIcon: 'terminal',
    roleBg: 'bg-[#2d5daa]',
    name: 'Nakula Syafa Saputra',
    nim: '25051204374',
    github: 'https://github.com/Nklasyfa',
    instagram: 'https://www.instagram.com/nakulasyafa_/',
    image: NakulaImg,
  },
  {
    role: 'System Analyst',
    roleIcon: 'analytics',
    roleBg: 'bg-[#405e92]',
    name: 'Nabila Pasha Hamidah',
    nim: '25051204318',
    github: 'https://github.com/NabilaPasha16',
    instagram: 'https://www.instagram.com/nabilaapshaa/',
    image: NabilaImg,
  },
  {
    role: 'UI/UX Designer',
    roleIcon: 'palette',
    roleBg: 'bg-[#264679]',
    name: 'Aurora Ilmannafia',
    nim: '25051204276',
    github: 'https://github.com/auroranafia',
    instagram: 'https://www.instagram.com/auroraanafia/',
    image: AuroraImg,
  },
  {
    role: 'Quality Assurance',
    roleIcon: 'bug_report',
    roleBg: 'bg-[#002653]',
    name: 'Faiz Ramadhani',
    nim: '25051204372',
    github: 'https://github.com/faizramadhani01',
    instagram: 'https://www.instagram.com/faizramadhanign/',
    image: FaizImg,
  },
]
</script>

<template>
  <div class="min-h-screen bg-grid text-on-background font-body">
    <AdminNavbar v-if="authStore.isAuthenticated && authStore.isAdmin" />
    <UserNavbar v-else />

    <main class="pt-32 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <!-- Intro Section -->
      <section class="mb-14">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div class="lg:col-span-8">
            <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#1A3C6E]/10 text-[11px] font-bold tracking-[0.14em] uppercase text-secondary shadow-xs mb-5">
              <span class="w-1.5 h-1.5 rounded-full bg-secondary"></span>
              Kelompok 2 · Rekayasa Perangkat Lunak
            </span>
            <h1 class="text-4xl sm:text-5xl font-extrabold text-primary tracking-[-0.03em] leading-[1.08] mb-5">
              Tentang CLASSINFY &amp; Tim Pengembang
            </h1>
            <p class="text-base sm:text-lg text-on-surface-variant leading-relaxed max-w-3xl mb-6">
              <strong class="text-primary font-bold">CLASSINFY</strong> (<em>Class in UNESA Five</em>) adalah sistem informasi peminjaman dan monitoring ruang kelas berbasis web untuk lingkungan <strong class="text-secondary font-semibold">Kampus UNESA 5 Magetan</strong>. Dilengkapi deteksi bentrok jadwal otomatis, penilaian prioritas kegiatan, alur negosiasi asinkron, dan kontrol akses berbasis peran (Admin, Dosen, PJ MK, Mahasiswa).
            </p>
            <div class="flex flex-wrap gap-3">
              <a
                :href="NOTION_PM_URL"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-white text-sm font-bold hover:bg-primary-container transition-colors shadow-sm"
              >
                <span class="material-symbols-outlined text-[18px]">dashboard</span>
                Notion PM Dashboard
              </a>
              <a
                :href="UNESA_SOURCE_URL"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-[#1A3C6E]/15 text-primary text-sm font-bold hover:bg-surface-container-low transition-colors"
              >
                <span class="material-symbols-outlined text-[18px]">open_in_new</span>
                Sumber Data UNESA 5
              </a>
            </div>
          </div>

          <!-- Campus Card -->
          <div class="lg:col-span-4 bg-white rounded-3xl p-6 border border-[#1A3C6E]/[0.08] shadow-[0_12px_36px_rgba(0,38,83,0.06)]">
            <p class="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 mb-3">Arsitektur &amp; Metodologi</p>
            <h2 class="text-lg font-extrabold text-primary mb-2">Agile Scrum · Full-Stack Web</h2>
            <p class="text-xs text-slate-600 leading-relaxed mb-5">
              Dikelola dengan Notion Project Dashboard dari perencanaan sprint, audit dokumen SRS, hingga pengujian UAT dan peluncuran.
            </p>
            <div class="flex flex-wrap gap-1.5">
              <span v-for="tech in ['Vue.js 3', 'Tailwind v4', 'Node.js', 'Express 5', 'PostgreSQL', 'Neon', 'JWT & RBAC']" :key="tech" class="px-2.5 py-1 rounded-full bg-surface-container-low text-primary text-[11px] font-bold">
                {{ tech }}
              </span>
            </div>
          </div>
        </div>
      </section>

      <!-- Project Delivery Metrics -->
      <section class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-16">
        <div
          v-for="m in projectMetrics"
          :key="m.label"
          class="bg-white rounded-2xl p-5 border border-[#1A3C6E]/[0.08] shadow-[0_8px_24px_rgba(0,38,83,0.04)]"
        >
          <p class="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 mb-2">{{ m.label }}</p>
          <p class="text-2xl sm:text-3xl font-extrabold text-primary tracking-tight">{{ m.value }}</p>
          <p class="text-xs text-slate-500 mt-1">{{ m.sub }}</p>
        </div>
      </section>

      <!-- Team Grid -->
      <section>
        <div class="flex items-end justify-between gap-4 mb-8">
          <div>
            <p class="text-[11px] font-bold uppercase tracking-[0.2em] text-secondary mb-1">Kelompok 2</p>
            <h2 class="text-2xl sm:text-3xl font-extrabold text-primary tracking-tight">Meet The Team</h2>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          <article
            v-for="(member, index) in teamMembers"
            :key="index"
            class="bg-white rounded-3xl p-5 border border-[#1A3C6E]/[0.08] shadow-[0_10px_28px_rgba(0,38,83,0.05)] flex flex-col hover:border-secondary/30 hover:-translate-y-0.5 transition-all duration-200"
          >
            <div class="mb-5 flex justify-center">
              <div class="w-24 h-24 rounded-2xl overflow-hidden border-2 border-surface-container bg-surface-container-low shadow-sm">
                <img :src="member.image" :alt="member.name" class="w-full h-full object-cover object-top" />
              </div>
            </div>

            <div :class="['py-1.5 px-3 rounded-xl inline-flex items-center gap-1.5 mb-3 text-white w-full', member.roleBg]">
              <span class="material-symbols-outlined text-[15px] shrink-0">{{ member.roleIcon }}</span>
              <span class="font-bold text-[11px] leading-tight">{{ member.role }}</span>
            </div>

            <h3 class="font-extrabold text-primary text-sm leading-snug">{{ member.name }}</h3>
            <p class="text-[11px] font-mono text-slate-400 mt-0.5 mb-4">{{ member.nim }}</p>

            <div class="flex items-center gap-3 mt-auto pt-3 border-t border-slate-100">
              <a :href="member.github" target="_blank" rel="noopener noreferrer" class="text-slate-400 hover:text-primary transition-colors" :aria-label="`GitHub ${member.name}`">
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clip-rule="evenodd" />
                </svg>
              </a>
              <a :href="member.instagram" target="_blank" rel="noopener noreferrer" class="text-slate-400 hover:text-primary transition-colors" :aria-label="`Instagram ${member.name}`">
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill-rule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clip-rule="evenodd" />
                </svg>
              </a>
            </div>
          </article>
        </div>
      </section>
    </main>

    <footer class="w-full py-10 border-t border-[#1A3C6E]/[0.06] flex flex-col items-center justify-center gap-3 text-center px-4">
      <div class="text-xs text-slate-500">
        © 2026 <span class="font-bold text-primary">CLASSINFY</span> — Kampus UNESA 5 Magetan
      </div>
      <div class="flex flex-wrap justify-center gap-5 text-xs font-medium text-slate-500">
        <a class="hover:text-secondary transition-colors cursor-pointer" @click="router.push('/')">Monitoring</a>
        <a class="hover:text-secondary transition-colors cursor-pointer" @click="router.push('/peminjaman')">Peminjaman</a>
        <a :href="NOTION_PM_URL" target="_blank" rel="noopener noreferrer" class="hover:text-secondary transition-colors">PM Dashboard</a>
      </div>
    </footer>
  </div>
</template>
