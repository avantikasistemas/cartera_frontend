<template>
  <section>
    <header class="page-head">
      <div>
        <p class="eyebrow">Analítica</p>
        <h1>Dashboard KPI</h1>
        <p class="page-subtitle">Indicadores principales del proceso de envío y efectividad.</p>
      </div>
    </header>
    <section class="kpi-grid">
      <article class="kpi-card"><span>Total envíos</span><strong>{{ kpis.total_envios }}</strong></article>
      <article class="kpi-card"><span>Enviados</span><strong>{{ kpis.enviados }}</strong></article>
      <article class="kpi-card"><span>Fallidos</span><strong>{{ kpis.fallidos }}</strong></article>
      <article class="kpi-card"><span>Efectividad</span><strong>{{ kpis.efectividad }}%</strong></article>
    </section>
    <section class="card notes">
      <h3>Automatización inteligente</h3>
      <p>El backend ya omite envíos masivos a clientes con promesa de pago registrada en los últimos 7 días.</p>
      <ul>
        <li>No enviar a clientes con promesa de pago vigente.</li>
        <li>Clasificar observaciones con Gemini o reglas locales.</li>
        <li>Registrar y medir efectividad de los envíos.</li>
      </ul>
    </section>
  </section>
</template>

<script setup>
import { reactive, onMounted } from 'vue'
import { getKpis } from '../services/api'
const kpis = reactive({ total_envios: 0, enviados: 0, fallidos: 0, efectividad: 0 })
onMounted(async () => {
  try {
    const res = await getKpis()
    Object.assign(kpis, res.data || {})
  } catch (e) {
    console.error(e)
  }
})
</script>

<style scoped>
.page-head{margin-bottom:16px}.eyebrow{margin:0 0 6px;font-size:12px;color:var(--muted);text-transform:uppercase;letter-spacing:.12em;font-weight:700}.page-head h1{margin:0 0 6px;font-size:30px}.page-subtitle{margin:0;color:var(--muted)}
.kpi-grid{display:grid;grid-template-columns:repeat(4,minmax(180px,1fr));gap:14px;margin-bottom:16px}
.kpi-card{background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:18px;box-shadow:0 10px 30px rgba(15,23,42,.05)}
.kpi-card span{display:block;color:var(--muted);font-size:13px;margin-bottom:8px}.kpi-card strong{font-size:28px}
.card{background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:18px;box-shadow:0 10px 30px rgba(15,23,42,.05)}.notes h3{margin-top:0}.notes p,.notes li{color:var(--muted)}
@media (max-width:980px){.kpi-grid{grid-template-columns:repeat(2,minmax(180px,1fr))}}
@media (max-width:720px){.kpi-grid{grid-template-columns:1fr}}
</style>
