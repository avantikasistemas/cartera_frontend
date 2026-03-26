<template>
  <div class="login-page">
    <div class="login-card">
      <div class="brand-row">
        <div class="brand-icon">EC</div>
        <div>
          <h1>Estado de Cartera WhatsApp</h1>
          <p>Ingresa para administrar envíos, contactos, IA y KPIs de cartera.</p>
        </div>
      </div>
      <form class="login-form" @submit.prevent="handleLogin">
        <div class="field"><label>Usuario</label><input v-model="email" type="email" placeholder="admin@avantika.com" /></div>
        <div class="field"><label>Contraseña</label><input v-model="password" type="password" placeholder="Avantika2026" /></div>
        <div v-if="error" class="error-box">{{ error }}</div>
        <button class="primary-btn login-btn" type="submit" :disabled="loading">
          {{ loading ? 'Verificando...' : 'Iniciar sesión' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { loginUser } from '@/services/api.js'

const router  = useRouter()
const email   = ref('')
const password = ref('')
const error   = ref('')
const loading = ref(false)

const handleLogin = async () => {
  error.value   = ''
  loading.value = true
  try {
    const res  = await loginUser({ email: email.value.trim(), password: password.value.trim() })
    if (res.code === 200) {
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('user', JSON.stringify({ nombre: res.data.nombre, email: res.data.email }))
      router.push({ name: 'envios' })
    } else {
      error.value = res.message || 'Credenciales incorrectas.'
    }
  } catch (e) {
    error.value = e.response?.data?.message || 'Error conectando con el servidor.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page { min-height:100vh; display:grid; place-items:center; padding:24px; background:linear-gradient(180deg, var(--sidebar-2), var(--sidebar)); }
.login-card { width:min(520px,100%); background:#fff; border-radius:24px; padding:32px; }
.brand-row { display:flex; gap:16px; align-items:center; margin-bottom:24px; }
.brand-icon { width:64px; height:64px; border-radius:18px; background:linear-gradient(135deg, var(--green), var(--green-2)); display:grid; place-items:center; color:#fff; font-weight:800; font-size:26px; }
.brand-row h1 { margin:0 0 6px; }
.brand-row p { margin:0; color:var(--muted); }
.login-form { display:grid; gap:14px; }
.field { display:flex; flex-direction:column; gap:8px; }
.field input { height:48px; border-radius:14px; border:1px solid var(--line-strong); padding:0 14px; background:var(--panel-soft); }
.primary-btn { height:48px; border:none; border-radius:14px; background:linear-gradient(135deg, var(--green), var(--green-2)); color:#fff; font-weight:800; }
.error-box { background:var(--danger-bg); color:var(--danger-text); border-radius:12px; padding:12px; }
</style>
