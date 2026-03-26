<template>
  <section>
    <header class="page-head">
      <div>
        <p class="eyebrow">Administración de contactos</p>
        <h1>Contactos WhatsApp</h1>
        <p class="page-subtitle">Consulta y crea registros en CRM_contactos para tipo WhatsApp.</p>
      </div>
    </header>
    <section class="contact-grid">
      <div class="card">
        <div class="section-copy">
          <h3>Buscar por NIT</h3>
          <p>Busca registros desde CRM_contactos.</p>
        </div>
        <div class="search-row">
          <div class="field"><label>NIT <span class="required">*</span></label><input v-model="nitBuscar" type="text" placeholder="Ej. 890101977-3" /></div>
          <div class="field action-field"><label class="ghost-label">Acción</label><button class="primary-btn" @click="buscarPorNit" :disabled="loading || !nitBuscar.trim()">{{ loading ? 'Buscando...' : 'Buscar contacto' }}</button></div>
        </div>
        <div class="divider"></div>
        <div class="section-copy"><h3>Crear contacto</h3><p>Guarda directamente en CRM_contactos para el NIT <strong>{{ nitBuscar || '—' }}</strong>.</p></div>
        <div class="form-grid">
          <div class="field"><label>Nombre</label><input v-model="form.nombre" type="text" placeholder="Whatsapp" /></div>
          <div class="field"><label>Teléfono celular</label><input v-model="form.tel_celular" type="text" /></div>
        </div>
        <button class="secondary-btn block-btn" @click="guardarContacto">Guardar contacto</button>
        <div v-if="feedback" :class="['alert', feedbackType]">{{ feedback }}</div>
      </div>
      <div class="card">
        <div class="table-head"><div><h3>Resultados</h3><p>{{ contactos.length }} registro(s)</p></div></div>
        <div class="table-wrapper">
          <table><thead><tr><th>NIT</th><th>Nombre</th><th>Tel. celular</th></tr></thead>
            <tbody>
              <tr v-for="item in contactos" :key="`${item.nit}-${item.nombre}-${item.tel_celular}`"><td>{{ item.nit }}</td><td>{{ item.nombre }}</td><td>{{ item.tel_celular }}</td></tr>
              <tr v-if="contactos.length === 0"><td colspan="3" class="empty-state">No hay resultados para mostrar.</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  </section>
</template>

<script setup>
import { ref } from 'vue'
import { createContacto, getContactos } from '../services/api'
const nitBuscar = ref('')
const loading = ref(false)
const contactos = ref([])
const feedback = ref('')
const feedbackType = ref('success')
const form = ref({ nombre:'Whatsapp', tel_celular:'' })

async function buscarPorNit() {
  feedback.value = ''
  const nit = nitBuscar.value.trim()
  if (!nit) {
    feedback.value = 'El NIT es obligatorio para buscar contactos.'
    feedbackType.value = 'error'
    return
  }
  loading.value = true
  try {
    const res = await getContactos({ nit })
    contactos.value = Array.isArray(res.data) ? res.data : []
  } catch (e) {
    console.error(e)
    contactos.value = []
    feedback.value = 'No fue posible consultar CRM_contactos.'
    feedbackType.value = 'error'
  } finally {
    loading.value = false
  }
}
async function guardarContacto() {
  feedback.value = ''
  const nit = nitBuscar.value.trim()
  if (!nit) {
    feedback.value = 'Primero busca un NIT para poder guardar el contacto.'
    feedbackType.value = 'error'
    return
  }
  if (!form.value.tel_celular.trim()) {
    feedback.value = 'El teléfono celular es obligatorio para guardar el contacto.'
    feedbackType.value = 'error'
    return
  }
  try {
    const res = await createContacto({ ...form.value, nit })
    feedback.value = res.message || 'Contacto guardado correctamente en CRM_contactos.'
    feedbackType.value = 'success'
    await buscarPorNit()
  } catch (e) {
    console.error(e)
    feedback.value = 'No fue posible guardar en CRM_contactos.'
    feedbackType.value = 'error'
  }
}
</script>

<style scoped>
.page-head{margin-bottom:16px}.eyebrow{margin:0 0 6px;font-size:12px;color:var(--muted);text-transform:uppercase;letter-spacing:.12em;font-weight:700}.page-head h1{margin:0 0 6px;font-size:30px}.page-subtitle{margin:0;color:var(--muted)}
.contact-grid{display:grid;grid-template-columns:minmax(320px,420px) 1fr;gap:16px}.card{background:var(--panel);border:1px solid var(--line);border-radius:20px;box-shadow:0 10px 30px rgba(15,23,42,.05);padding:18px}
.section-copy h3{margin:0 0 6px;font-size:18px}.section-copy p{margin:0 0 12px;color:var(--muted)}.search-row{display:grid;grid-template-columns:1fr 180px;gap:12px;align-items:end}.form-grid{display:grid;gap:12px}
.field{display:flex;flex-direction:column;gap:7px}.field label,.ghost-label{font-size:13px;font-weight:600;color:#4a515b}.ghost-label{visibility:hidden}.field input{height:44px;border-radius:12px;border:1px solid var(--line-strong);padding:0 12px;background:var(--panel-soft)}
.primary-btn,.secondary-btn{height:44px;border:none;border-radius:12px;padding:0 16px;font-size:14px;font-weight:700}.primary-btn{background:linear-gradient(135deg,var(--green),var(--green-2));color:#fff}.primary-btn:disabled{opacity:.45;cursor:not-allowed}.secondary-btn{background:#eef1f4;color:#1f2937}.block-btn{width:100%;margin-top:14px}.required{color:#e74c3c;margin-left:2px}
.divider{height:1px;background:var(--line);margin:16px 0}.table-head{margin-bottom:14px}.table-head h3{margin:0 0 4px}.table-head p{margin:0;color:var(--muted);font-size:14px}
.table-wrapper{overflow:auto;border:1px solid #e7eaee;border-radius:16px}table{width:100%;border-collapse:collapse;min-width:520px}thead{background:#f8fafc}th,td{padding:14px 12px;border-bottom:1px solid #edf0f2;text-align:left;font-size:14px}.empty-state{text-align:center;color:var(--muted);padding:28px 12px}
.alert{margin-top:12px;border-radius:12px;padding:12px 14px;font-size:14px}.alert.success{background:var(--success-bg);color:var(--success-text);border:1px solid #b8e7c7}.alert.error{background:var(--danger-bg);color:var(--danger-text);border:1px solid #f3b1b1}
@media (max-width:1100px){.contact-grid{grid-template-columns:1fr}}@media (max-width:720px){.search-row{grid-template-columns:1fr}}
</style>
