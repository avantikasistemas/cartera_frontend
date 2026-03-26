<template>
  <div class="shell">
    <aside class="sidebar">
      <div>
        <div class="brand-box">
          <div class="brand-icon">EC</div>
          <div><h2>Estado de Cartera</h2><p>WhatsApp</p></div>
        </div>
        <nav class="menu">
          <button :class="['menu-btn', route.name === 'envios' ? 'active' : '']" @click="router.push({ name: 'envios' })">Envíos</button>
          <button :class="['menu-btn', route.name === 'contactos' ? 'active' : '']" @click="router.push({ name: 'contactos' })">Contactos WhatsApp</button>
          <button :class="['menu-btn', route.name === 'logs' ? 'active' : '']" @click="router.push({ name: 'logs' })">Logs</button>
          <button :class="['menu-btn', route.name === 'kpis' ? 'active' : '']" @click="router.push({ name: 'kpis' })">Dashboard KPI</button>
        </nav>
      </div>
      <button class="logout-btn" @click="logout">Cerrar sesión</button>
    </aside>
    <main class="main-content"><router-view /></main>
  </div>
</template>

<script setup>
import { useRouter, useRoute } from 'vue-router'
const router = useRouter()
const route  = useRoute()

function logout() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  router.push({ name: 'login' })
}
</script>

<style scoped>
.shell { min-height:100vh; display:grid; grid-template-columns:260px 1fr; }
.sidebar { background:linear-gradient(180deg, var(--sidebar-2), var(--sidebar)); color:#fff; padding:24px 18px; display:flex; flex-direction:column; justify-content:space-between; }
.brand-box { display:flex; gap:14px; align-items:center; margin-bottom:24px; }
.brand-icon { width:54px; height:54px; border-radius:16px; background:linear-gradient(135deg, var(--green), var(--green-2)); display:grid; place-items:center; font-weight:800; }
.brand-box h2 { margin:0; font-size:18px; }
.brand-box p { margin:4px 0 0; color:#bcc3cc; font-size:13px; }
.menu { display:flex; flex-direction:column; gap:10px; }
.menu-btn, .logout-btn { border:1px solid #2f343b; background:transparent; color:#fff; border-radius:14px; padding:13px 14px; text-align:left; }
.menu-btn.active, .menu-btn:hover { background:var(--green-soft); border-color:rgba(37,211,102,0.35); }
.logout-btn { background:#111418; }
.main-content { padding:20px; overflow:auto; }
@media (max-width:980px){ .shell{grid-template-columns:1fr;} }
</style>
