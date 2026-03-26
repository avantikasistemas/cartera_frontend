<template>
  <section>
    <header class="page-head">
      <div>
        <p class="eyebrow">Gestión de envíos</p>
        <h1>Envíos</h1>
        <p class="page-subtitle">Consulta cartera por fechas o NIT, visualiza PDF, envía individual o masivo y registra gestión inteligente.</p>
      </div>
    </header>

    <section class="card compact-card">
      <div class="section-copy">
        <h3>Consulta de cartera</h3>
        <p>La búsqueda se ejecuta solo al presionar el botón Buscar.</p>
      </div>
      <div class="filters-grid">
        <div class="field"><label>Fecha desde</label><input v-model="filters.fecha_desde" type="date" /></div>
        <div class="field"><label>Fecha hasta</label><input v-model="filters.fecha_hasta" type="date" /></div>
        <div class="field"><label>NIT</label><input v-model="filters.nit" type="text" placeholder="Opcional" /></div>
        <div class="field action-field"><label class="ghost-label">Acción</label>
          <div style="display:flex;gap:8px;">
            <button class="primary-btn" @click="loadEstados" :disabled="loading">Buscar</button>
            <button class="secondary-btn" @click="resetPanel" :disabled="loading">Limpiar</button>
          </div>
        </div>
      </div>
      <div v-if="loading" class="loading-bar">
        <div class="spinner"></div>
        <span>Consultando cartera...</span>
      </div>
    </section>

    <section class="stats-grid compact-stats">
      <article class="stat-card"><span class="stat-label">Clientes encontrados</span><strong>{{ estados.length }}</strong></article>
      <article class="stat-card"><span class="stat-label">Seleccionados</span><strong>{{ selectedIds.length }}</strong></article>
      <article class="stat-card"><span class="stat-label">Saldo total</span><strong>{{ formatCurrency(totalBalance) }}</strong></article>
      <article class="stat-card"><span class="stat-label">Con WhatsApp</span><strong>{{ withWhatsappCount }}</strong></article>
    </section>

    <section class="main-grid">
      <div class="card">
        <div class="table-header">
          <div><h3>Listado general de clientes</h3><p>{{ estados.length }} registros cargados</p></div>
          <div class="table-actions">
            <button class="primary-btn" @click="handleSendMasivo" :disabled="!selectedIds.length">Enviar a todos los seleccionados</button>
          </div>
        </div>
        <div v-if="errorMessage" class="alert error">{{ errorMessage }}</div>
        <div class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th style="width:46px;"><input type="checkbox" :checked="allSelected" @change="toggleSelectAll($event)" /></th>
                <th>Cliente</th><th>NIT</th><th>Facturas</th><th>Saldo total</th><th>WhatsApp</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in paginatedEstados" :key="item.nit" :class="{ selected: selectedCliente?.nit === item.nit }" @click="selectCliente(item)">
                <td @click.stop><input type="checkbox" :checked="selectedIds.includes(item.nit)" @change="toggleSelect(item.nit)" /></td>
                <td><div class="cell-primary">{{ item.cliente }}</div></td>
                <td>{{ item.nit }}</td>
                <td>{{ item.facturas.length }}</td>
                <td>{{ formatCurrency(totalCliente(item)) }}</td>
                <td><span :class="['badge', item.whatsapp ? 'badge-success' : 'badge-danger']">{{ item.whatsapp || 'No encontrado' }}</span></td>
              </tr>
              <tr v-if="paginatedEstados.length === 0"><td colspan="6" class="empty-state">No hay clientes para mostrar.</td></tr>
            </tbody>
          </table>
        </div>
        <div class="pagination">
          <div class="pagination-info">Mostrando {{ pageStart }} - {{ pageEnd }} de {{ estados.length }}</div>
          <div class="pagination-controls">
            <button class="page-btn" @click="prevPage" :disabled="currentPage === 1">Anterior</button>
            <span class="page-indicator">Página {{ currentPage }} de {{ totalPages }}</span>
            <button class="page-btn" @click="nextPage" :disabled="currentPage === totalPages">Siguiente</button>
          </div>
        </div>
      </div>

      <aside class="card detail-card">
        <template v-if="selectedCliente">
          <div class="detail-header">
            <p class="eyebrow">Detalle del cliente</p>
            <h3>{{ selectedCliente.cliente }}</h3>
            <span class="detail-nit">NIT: {{ selectedCliente.nit }}</span>
          </div>
          <div class="detail-summary">
            <div class="summary-item"><span>Fecha de corte</span><strong>{{ filters.fecha_hasta }}</strong></div>
            <div class="summary-item"><span>WhatsApp</span><strong>{{ selectedCliente.whatsapp || 'No encontrado' }}</strong></div>
            <div class="summary-item"><span>Total cartera</span><strong>{{ formatCurrency(totalCliente(selectedCliente)) }}</strong></div>
          </div>
          <div class="invoice-panel">
            <h4>Facturas pendientes</h4>
            <div v-for="factura in selectedCliente.facturas" :key="factura.numero" class="invoice-card">
              <div class="invoice-top"><strong>{{ factura.tipo }} {{ factura.numero }}</strong><span>{{ formatCurrency(factura.saldo) }}</span></div>
              <div class="invoice-meta"><span>Fecha: {{ factura.fecha }}</span><span>Vence: {{ factura.vencimiento }}</span></div>
            </div>
          </div>
          <div class="gestion-panel">
            <h4>Gestión del cliente</h4>
            <p class="ia-help">
              La IA no es un chat. Cuando guardas la gestión, analiza el resultado y la observación para clasificar la respuesta del cliente. 
              Esa clasificación luego se usa en automatizaciones, por ejemplo omitir envíos masivos a clientes con promesa de pago vigente.
            </p>
            <div class="field"><label>Resultado</label>
              <select v-model="gestion.resultado">
                <option value="">Seleccione</option>
                <option value="Confirmó pago">Confirmó pago</option>
                <option value="Promesa de pago">Promesa de pago</option>
                <option value="Solicita reenvío">Solicita reenvío</option>
                <option value="No responde">No responde</option>
                <option value="Reporta diferencia">Reporta diferencia</option>
                <option value="Sin soporte">Sin soporte</option>
              </select>
            </div>
            <div class="field"><label>Fecha compromiso de pago</label><input v-model="gestion.fecha_compromiso_pago" type="date" /></div>
            <div class="field"><label>Observación</label><textarea v-model="gestion.observacion" rows="3" placeholder="Ej. El cliente pagará el viernes"></textarea></div>
            <div v-if="iaResult" class="ia-box">
              <strong>Clasificación IA:</strong>
              <span>{{ iaResult.tipo }}</span>
              <small>Fuente: {{ iaResult.fuente }}</small>
            </div>
            <div class="detail-actions">
              <button class="primary-btn" @click="saveGestion" :disabled="savingGestion">{{ savingGestion ? 'Guardando...' : 'Guardar gestión' }}</button>
              <button class="secondary-btn" @click="handlePreviewSelected">Ver PDF</button>
              <button class="secondary-btn" @click="handleSendSelected">Enviar WhatsApp</button>
              <button class="secondary-btn" @click="loadHistorial(selectedCliente)">Historial</button>
            </div>
          </div>
        </template>
        <div v-else class="empty-detail"><h3>Selecciona un cliente</h3><p>Aquí verás el detalle, PDF, gestión e IA.</p></div>
      </aside>
    </section>

    <div v-if="toast.show" :class="['toast', toast.type]">{{ toast.message }}</div>

    <!-- Modal historial de gestiones -->
    <div v-if="historialModal.show" class="modal-overlay" @click.self="historialModal.show = false">
      <div class="modal-box">
        <div class="modal-head">
          <div>
            <h3>Historial de gestiones</h3>
            <small>{{ historialModal.cliente }} — NIT: {{ historialModal.nit }}</small>
          </div>
          <button class="modal-close" @click="historialModal.show = false">✕</button>
        </div>
        <div v-if="historialModal.loading" class="loading-bar"><div class="spinner"></div><span>Cargando historial...</span></div>
        <div v-else-if="!historialModal.items.length" class="empty-state" style="padding:28px 0">No hay gestiones registradas para este cliente.</div>
        <div v-else class="historial-list">
          <div v-for="g in historialModal.items" :key="g.id" class="historial-card">
            <div class="historial-top">
              <strong>{{ g.resultado }}</strong>
              <span class="historial-date">{{ g.created_at?.slice(0,16).replace('T',' ') }}</span>
            </div>
            <div v-if="g.observacion" class="historial-obs">{{ g.observacion }}</div>
            <div class="historial-meta">
              <span v-if="g.clasificacion_ia" class="badge badge-success" style="font-size:11px">IA: {{ g.clasificacion_ia }}</span>
              <span v-if="g.fecha_compromiso_pago">Compromiso: {{ g.fecha_compromiso_pago }}</span>
              <span>Por: {{ g.usuario_gestion }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
import { createGestion, enviarMasivo, enviarWhatsapp, generarPdf, getEstados, getHistorialGestiones } from '../services/api'

const loading = ref(false)
const savingGestion = ref(false)
const errorMessage = ref('')
const estados = ref([])
const selectedCliente = ref(null)
const selectedIds = ref([])
const currentPage = ref(1)
const pageSize = 10
const iaResult = ref(null)
const toast = ref({ show:false, message:'', type:'success' })
const historialModal = ref({ show: false, nit: '', cliente: '', items: [], loading: false })

const today = new Date()
const defaultFrom = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().slice(0,10)
const defaultTo = today.toISOString().slice(0,10)

const filters = ref({ fecha_desde: defaultFrom, fecha_hasta: defaultTo, nit: '' })
const gestion = ref({ resultado:'', fecha_compromiso_pago:'', observacion:'' })

const totalPages = computed(() => Math.max(1, Math.ceil(estados.value.length / pageSize)))
const paginatedEstados = computed(() => estados.value.slice((currentPage.value-1)*pageSize, currentPage.value*pageSize))
const pageStart = computed(() => estados.value.length ? ((currentPage.value-1)*pageSize)+1 : 0)
const pageEnd = computed(() => estados.value.length ? Math.min(currentPage.value*pageSize, estados.value.length) : 0)
const totalBalance = computed(() => estados.value.reduce((acc, item) => acc + totalCliente(item), 0))
const withWhatsappCount = computed(() => estados.value.filter(item => !!item.whatsapp).length)
const allSelected = computed(() => paginatedEstados.value.length && paginatedEstados.value.every(item => selectedIds.value.includes(item.nit)))

function showToast(message, type='success') {
  toast.value = { show:true, message, type }
  clearTimeout(showToast._t)
  showToast._t = setTimeout(() => { toast.value.show = false }, 2600)
}
function totalCliente(cliente) { return cliente.facturas.reduce((acc, f) => acc + Number(f.saldo || 0), 0) }
function selectCliente(item) {
  selectedCliente.value = item
  iaResult.value = null
  gestion.value = { resultado: '', fecha_compromiso_pago: '', observacion: '' }
}
function toggleSelect(nit) { selectedIds.value = selectedIds.value.includes(nit) ? selectedIds.value.filter(v => v !== nit) : [...selectedIds.value, nit] }
function toggleSelectAll(event) {
  const ids = paginatedEstados.value.map(v => v.nit)
  selectedIds.value = event.target.checked ? [...new Set([...selectedIds.value, ...ids])] : selectedIds.value.filter(id => !ids.includes(id))
}
function prevPage(){ if (currentPage.value > 1) currentPage.value-- }
function nextPage(){ if (currentPage.value < totalPages.value) currentPage.value++ }
function formatCurrency(value){ return new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',minimumFractionDigits:2}).format(Number(value||0)) }

function resetPanel() {
  filters.value = { fecha_desde: defaultFrom, fecha_hasta: defaultTo, nit: '' }
  estados.value = []
  selectedCliente.value = null
  selectedIds.value = []
  currentPage.value = 1
  errorMessage.value = ''
  iaResult.value = null
  gestion.value = { resultado: '', fecha_compromiso_pago: '', observacion: '' }
}

async function loadEstados() {
  errorMessage.value = ''
  loading.value = true
  try {
    const res = await getEstados(filters.value)
    estados.value = Array.isArray(res.data) ? res.data : []
    selectedCliente.value = estados.value[0] || null
    selectedIds.value = []
    currentPage.value = 1
    if (estados.value.length) {
      showToast('Consulta realizada correctamente')
    }
  } catch (e) {
    console.error(e)
    errorMessage.value = 'No fue posible consultar los estados de cartera.'
    showToast('Error consultando cartera', 'error')
  } finally {
    loading.value = false
  }
}

async function handlePreviewSelected() {
  if (!selectedCliente.value) return
  try {
    const blob = await generarPdf({
      nit: selectedCliente.value.nit,
      cliente: selectedCliente.value.cliente,
      fecha_corte: filters.value.fecha_hasta,
      facturas: selectedCliente.value.facturas
    })
    const url = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }))
    window.open(url, '_blank')
  } catch (e) {
    console.error(e)
    showToast('No fue posible generar el PDF', 'error')
  }
}

async function handleSendSelected() {
  if (!selectedCliente.value) return
  if (!selectedCliente.value.whatsapp) {
    showToast('El cliente no tiene número WhatsApp disponible', 'error')
    return
  }
  try {
    const res = await enviarWhatsapp({
      nit: selectedCliente.value.nit,
      cliente: selectedCliente.value.cliente,
      whatsapp: selectedCliente.value.whatsapp,
      fecha_corte: filters.value.fecha_hasta,
      facturas: selectedCliente.value.facturas
    })
    showToast(res.data?.envio?.ok ? 'WhatsApp enviado correctamente' : 'Solicitud enviada, revisa la configuración de Meta', res.data?.envio?.ok ? 'success' : 'error')
  } catch (e) {
    console.error(e)
    showToast('No fue posible enviar el WhatsApp', 'error')
  }
}

async function handleSendMasivo() {
  const clientes = estados.value.filter(item => selectedIds.value.includes(item.nit))
  if (!clientes.length) return
  try {
    const res = await enviarMasivo({ clientes, fecha_corte: filters.value.fecha_hasta })
    showToast(`Enviados: ${res.data?.enviados ?? 0}, omitidos: ${res.data?.omitidos ?? 0}, errores: ${res.data?.errores ?? 0}`)
  } catch (e) {
    console.error(e)
    showToast('No fue posible ejecutar el envío masivo', 'error')
  }
}

async function saveGestion() {
  if (!selectedCliente.value || !gestion.value.resultado) {
    showToast('Debes seleccionar un resultado de gestión', 'error')
    return
  }
  savingGestion.value = true
  try {
    const usuarioActual = JSON.parse(localStorage.getItem('user') || '{}')
    const res = await createGestion({
      nit: selectedCliente.value.nit,
      cliente: selectedCliente.value.cliente,
      resultado: gestion.value.resultado,
      fecha_compromiso_pago: gestion.value.fecha_compromiso_pago || null,
      observacion: gestion.value.observacion || null,
      usuario_gestion: usuarioActual.email || 'sistema',
      facturas: selectedCliente.value.facturas || []
    })
    if (res.code !== 200) {
      showToast(res.message || 'No fue posible guardar la gestión', 'error')
      return
    }
    iaResult.value = res.data?.clasificacion_ia || null
    gestion.value = { resultado: '', fecha_compromiso_pago: '', observacion: '' }
    showToast('Gestión guardada correctamente')
  } catch (e) {
    console.error(e)
    showToast('No fue posible guardar la gestión', 'error')
  } finally {
    savingGestion.value = false
  }
}

async function loadHistorial(item) {
  historialModal.value = { show: true, nit: item.nit, cliente: item.cliente, items: [], loading: true }
  try {
    const res = await getHistorialGestiones(item.nit)
    const gestiones = Array.isArray(res.data) ? res.data : []
    item.historial = gestiones
    historialModal.value.items = gestiones
  } catch (e) {
    console.error(e)
    showToast('No fue posible cargar el historial', 'error')
    historialModal.value.show = false
  } finally {
    historialModal.value.loading = false
  }
}
</script>

<style scoped>
.page-head{margin-bottom:14px}.eyebrow{margin:0 0 6px;font-size:12px;color:var(--muted);text-transform:uppercase;letter-spacing:.12em;font-weight:700}.page-head h1{margin:0 0 6px;font-size:30px}.page-subtitle{margin:0;color:var(--muted)}
.card{background:var(--panel);border:1px solid var(--line);border-radius:20px;box-shadow:0 10px 30px rgba(15,23,42,.05);padding:16px}.compact-card{margin-bottom:8px}
.section-copy{max-width:720px;margin-bottom:10px}.section-copy h3{margin:0 0 6px;font-size:18px}.section-copy p{margin:0;color:var(--muted)}
.filters-grid{display:grid;grid-template-columns:repeat(4,minmax(160px,220px));gap:12px;align-items:end}
.field{display:flex;flex-direction:column;gap:7px}.field label,.ghost-label{font-size:13px;font-weight:600;color:#4a515b}.ghost-label{visibility:hidden}
.field input,.field select,.field textarea{border-radius:12px;border:1px solid var(--line-strong);background:var(--panel-soft);font-size:14px}.field input,.field select{height:42px;padding:0 12px}.field textarea{padding:12px;resize:vertical}
.primary-btn,.secondary-btn,.page-btn{height:42px;border:none;border-radius:12px;font-size:14px;font-weight:700;padding:0 14px}.primary-btn{background:linear-gradient(135deg,var(--green),var(--green-2));color:#fff}.secondary-btn,.page-btn{background:#eef1f4;color:#1f2937}
.loading-bar{margin-top:12px;display:flex;align-items:center;gap:10px;color:var(--green-2);font-weight:700}.spinner{width:18px;height:18px;border:3px solid #c9f2d9;border-top-color:var(--green-2);border-radius:50%;animation:spin .8s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.stats-grid{display:grid;gap:10px;margin-bottom:8px}
.compact-stats{grid-template-columns:repeat(4,minmax(140px,1fr));justify-content:start}
.stat-card{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:10px 12px}.stat-label{display:block;color:var(--muted);font-size:11px;margin-bottom:4px}.stat-card strong{font-size:17px;overflow-wrap:break-word;word-break:break-word;line-height:1.3}
.main-grid{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(330px,.95fr);gap:14px}
.table-header{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:12px}.table-header h3{margin:0 0 4px}.table-header p{margin:0;color:var(--muted);font-size:14px}.table-actions{display:flex;gap:8px;flex-wrap:wrap}
.alert{border-radius:12px;padding:12px 14px;margin-bottom:12px;font-size:14px}.alert.error{background:var(--danger-bg);color:var(--danger-text);border:1px solid #f3b1b1}
.table-wrapper{overflow:auto;border:1px solid #e7eaee;border-radius:16px}table{width:100%;border-collapse:collapse;min-width:760px}thead{background:#f8fafc}th,td{padding:12px;border-bottom:1px solid #edf0f2;text-align:left;font-size:14px}tbody tr{cursor:pointer}tbody tr.selected{background:rgba(37,211,102,.08)}.cell-primary{font-weight:700}
.badge{display:inline-flex;align-items:center;border-radius:999px;padding:7px 10px;font-size:12px;font-weight:700}.badge-success{background:var(--success-bg);color:var(--success-text)}.badge-danger{background:var(--danger-bg);color:var(--danger-text)}
.empty-state{text-align:center;color:var(--muted);padding:28px 12px}.pagination{margin-top:12px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}.pagination-info{color:var(--muted);font-size:14px}.pagination-controls{display:flex;align-items:center;gap:10px}.page-indicator{font-size:14px;color:#374151;font-weight:600}
.detail-summary{display:grid;gap:10px;margin:10px 0}.summary-item{background:#f8fafc;border:1px solid #e8edf2;border-radius:14px;padding:10px 12px}.summary-item span{display:block;color:var(--muted);font-size:12px;margin-bottom:4px}.invoice-card{border:1px solid #e6eaef;border-radius:14px;padding:10px;margin-bottom:8px}.invoice-top{display:flex;justify-content:space-between;gap:10px;margin-bottom:6px}.invoice-meta{display:flex;flex-direction:column;gap:4px;color:#667085;font-size:12px}
.detail-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.ia-help{font-size:12px;color:var(--muted);background:#f8fafc;border:1px solid #e8edf2;padding:10px;border-radius:12px;margin:0 0 12px}.ia-box{margin-top:10px;background:#eefcf3;border:1px solid #cfeeda;border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:4px}
.gestion-bloqueada{font-size:13px;background:#eefcf3;border:1px solid #b6e8ca;border-radius:12px;padding:10px 14px;margin-bottom:12px;color:#1a7a45;font-weight:600}
.empty-detail{min-height:320px;display:flex;flex-direction:column;justify-content:center}.toast{position:fixed;right:24px;bottom:24px;z-index:70;padding:14px 18px;border-radius:14px;color:#fff;font-weight:700;box-shadow:0 16px 40px rgba(0,0,0,.18)}.toast.success{background:var(--green-2)}.toast.error{background:#d92d20}
.modal-overlay{position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:80;display:flex;align-items:center;justify-content:center;padding:16px}
.modal-box{background:var(--panel);border-radius:20px;box-shadow:0 24px 60px rgba(15,23,42,.2);width:100%;max-width:620px;max-height:80vh;display:flex;flex-direction:column;overflow:hidden}
.modal-head{display:flex;justify-content:space-between;align-items:flex-start;padding:18px 20px;border-bottom:1px solid var(--line)}.modal-head h3{margin:0 0 4px;font-size:18px}.modal-head small{color:var(--muted);font-size:13px}
.modal-close{background:none;border:none;font-size:20px;cursor:pointer;color:var(--muted);line-height:1;padding:4px 8px;border-radius:8px}.modal-close:hover{background:#f1f5f9}
.historial-list{overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px}
.historial-card{border:1px solid var(--line);border-radius:14px;padding:12px 14px}
.historial-top{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:6px}.historial-top strong{font-size:14px}
.historial-date{font-size:12px;color:var(--muted);white-space:nowrap}
.historial-obs{font-size:13px;color:#374151;margin-bottom:6px}
.historial-meta{display:flex;flex-wrap:wrap;gap:8px;font-size:12px;color:var(--muted)}
@media (max-width:1380px){.main-grid{grid-template-columns:1fr}}@media (max-width:1200px){.filters-grid{grid-template-columns:repeat(2,minmax(180px,1fr))}.compact-stats{grid-template-columns:repeat(2,minmax(150px,1fr));justify-content:stretch}}@media (max-width:980px){.table-header{flex-direction:column;align-items:stretch}}@media (max-width:720px){.filters-grid,.compact-stats{grid-template-columns:1fr}}
</style>
