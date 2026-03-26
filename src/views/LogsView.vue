<template>
  <section>
    <header class="page-head">
      <div>
        <p class="eyebrow">Trazabilidad</p>
        <h1>Logs</h1>
        <p class="page-subtitle">Consulta el historial de envíos y estados registrados.</p>
      </div>
    </header>
    <section class="card">
      <div class="table-head">
        <div><h3>Historial de envíos</h3><p>{{ logs.length }} registro(s)</p></div>
        <button class="secondary-btn" @click="loadLogs" :disabled="loading">{{ loading ? 'Actualizando...' : 'Actualizar' }}</button>
      </div>
      <div v-if="errorMessage" class="alert error">{{ errorMessage }}</div>
      <div class="table-wrapper">
        <table>
          <thead><tr><th>Cliente</th><th>NIT</th><th>WhatsApp</th><th>Fecha corte</th><th>Facturas</th><th>Valor total</th><th>Archivo PDF</th><th>Fecha envío</th><th>Estado</th></tr></thead>
          <tbody>
            <tr v-for="item in logs" :key="item.id ?? `${item.nit}-${item.fecha_envio}`">
              <td>{{ item.cliente || '-' }}</td>
              <td>{{ item.nit || '-' }}</td>
              <td>{{ item.whatsapp || '-' }}</td>
              <td>{{ item.fecha_corte || '-' }}</td>
              <td>{{ item.cantidad_facturas ?? '-' }}</td>
              <td>{{ item.valor_total != null ? formatCurrency(item.valor_total) : '-' }}</td>
              <td><a v-if="item.ruta_pdf" :href="item.ruta_pdf" target="_blank" class="pdf-link">{{ item.nombre_archivo_pdf }}</a><span v-else>-</span></td>
              <td>{{ formatDateTime(item.fecha_envio) }}</td>
              <td><span :class="['badge', statusClass(item.estado_envio)]">{{ item.estado_envio || 'Sin estado' }}</span></td>
            </tr>
            <tr v-if="logs.length === 0"><td colspan="7" class="empty-state">No hay logs para mostrar.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </section>
</template>

<script setup>
import { ref } from 'vue'
import { getLogs } from '../services/api'
const loading = ref(false)
const logs = ref([])
const errorMessage = ref('')

async function loadLogs() {
  loading.value = true
  errorMessage.value = ''
  try {
    const response = await getLogs()
    logs.value = Array.isArray(response.data) ? response.data : []
  } catch (e) {
    console.error(e)
    logs.value = []
    errorMessage.value = 'No fue posible consultar los logs.'
  } finally {
    loading.value = false
  }
}
function formatDateTime(value){ if(!value) return '-'; const d = new Date(value); return Number.isNaN(d.getTime()) ? String(value) : d.toLocaleString('es-CO') }
function formatCurrency(value){ return new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',minimumFractionDigits:2}).format(Number(value||0)) }
function statusClass(status){ if(status==='Enviado') return 'badge-info'; if(status==='Fallido') return 'badge-danger'; if(status==='Pendiente') return 'badge-warning'; return 'badge-success' }
loadLogs()
</script>

<style scoped>
.page-head{margin-bottom:16px}.eyebrow{margin:0 0 6px;font-size:12px;color:var(--muted);text-transform:uppercase;letter-spacing:.12em;font-weight:700}.page-head h1{margin:0 0 6px;font-size:30px}.page-subtitle{margin:0;color:var(--muted)}
.card{background:var(--panel);border:1px solid var(--line);border-radius:20px;box-shadow:0 10px 30px rgba(15,23,42,.05);padding:18px}.table-head{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;margin-bottom:14px}.table-head h3{margin:0 0 4px}.table-head p{margin:0;color:var(--muted);font-size:14px}.secondary-btn{height:44px;border:none;border-radius:12px;background:#eef1f4;color:#1f2937;padding:0 16px;font-size:14px;font-weight:700}
.table-wrapper{overflow:auto;border:1px solid #e7eaee;border-radius:16px}table{width:100%;border-collapse:collapse;min-width:900px}thead{background:#f8fafc}th,td{padding:14px 12px;border-bottom:1px solid #edf0f2;text-align:left;font-size:14px}
.badge{display:inline-flex;align-items:center;border-radius:999px;padding:7px 10px;font-size:12px;font-weight:700}.badge-warning{background:var(--warning-bg);color:var(--warning-text)}.badge-danger{background:var(--danger-bg);color:var(--danger-text)}.badge-info{background:var(--info-bg);color:var(--info-text)}.badge-success{background:var(--success-bg);color:var(--success-text)}
.empty-state{text-align:center;color:var(--muted);padding:28px 12px}.alert{border-radius:12px;padding:12px 14px;margin-bottom:12px;font-size:14px}.alert.error{background:var(--danger-bg);color:var(--danger-text);border:1px solid #f3b1b1}
.pdf-link{color:var(--green);text-decoration:none;font-weight:600}.pdf-link:hover{text-decoration:underline}
</style>
