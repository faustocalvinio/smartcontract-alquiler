<template>
  <div class="tenant-dashboard">
    <div class="card">
      <h2>🏘️ Panel del Inquilino</h2>
      
      <div v-if="!isConnected" class="alert info">
        <button @click="handleConnect">Conectar Wallet</button>
      </div>
      
      <div v-else>
        <div class="alert success">
          Conectado como: {{ account.substring(0, 10) }}...{{ account.substring(38) }}
        </div>
        
        <!-- Conectar a contrato -->
        <div class="section">
          <h3>🔗 Conectar a Contrato de Alquiler</h3>
          <div class="form-group">
            <label>Dirección del Contrato</label>
            <input v-model="contractAddressInput" placeholder="0x..." />
          </div>
          <button @click="handleConnectToContract">Conectar</button>
        </div>
        
        <!-- Información del contrato -->
        <div v-if="contractConnected" class="section">
          <h3>📊 Información del Contrato</h3>
          
          <div class="info-grid">
            <div class="info-item">
              <strong>Dirección del Contrato</strong>
              <span>{{ contractAddress }}</span>
            </div>
            <div class="info-item">
              <strong>Propietario</strong>
              <span>{{ contractData.landlord }}</span>
            </div>
            <div class="info-item">
              <strong>Renta Mensual</strong>
              <span>{{ contractData.rentAmount }} ETH</span>
            </div>
            <div class="info-item">
              <strong>Depósito</strong>
              <span>{{ contractData.securityDeposit }} ETH</span>
            </div>
            <div class="info-item">
              <strong>Estado</strong>
              <span>{{ contractData.active ? '✅ Activo' : '❌ Terminado' }}</span>
            </div>
            <div class="info-item">
              <strong>Último Pago</strong>
              <span>{{ contractData.lastPaid ? formatDate(contractData.lastPaid) : 'Sin pagos' }}</span>
            </div>
            <div class="info-item">
              <strong>Inicio del Contrato</strong>
              <span>{{ formatDate(contractData.leaseStart) }}</span>
            </div>
            <div class="info-item">
              <strong>Fin del Contrato</strong>
              <span>{{ formatDate(contractData.leaseEnd) }}</span>
            </div>
          </div>
          
          <!-- Acciones de pago -->
          <div class="actions">
            <h3>💰 Pagar Renta</h3>
            <p>Monto a pagar: <strong>{{ contractData.rentAmount }} ETH</strong></p>
            <div v-if="hasPaidCurrentPeriod" class="alert info" style="margin-bottom: 0.75rem;">
              Ya registraste el pago de la renta para el periodo actual.
            </div>
            
            <button
              @click="handlePayRent"
              :disabled="processing || !contractData.active || hasPaidCurrentPeriod"
              class="secondary"
            >
              {{ processing ? 'Procesando...' : '💵 Pagar Renta' }}
            </button>
            
            <div v-if="lastPaymentTx" class="alert success">
              <strong>✅ Pago realizado!</strong><br>
              Hash: {{ lastPaymentTx }}<br>
              <button @click="downloadPaymentReceipt" class="secondary">
                📄 Descargar Recibo PDF
              </button>
            </div>
          </div>
          
          <!-- Solicitudes de mantenimiento -->
          <div class="maintenance-section">
            <h3>🔧 Solicitar Mantenimiento</h3>
            
            <div class="form-group">
              <label>Descripción del problema</label>
              <textarea 
                v-model="maintenanceDescription" 
                placeholder="Describe el problema que necesita reparación..."
                rows="3"
              ></textarea>
            </div>
            
            <button @click="handleRequestMaintenance" :disabled="processing || !contractData.active">
              🛠️ Enviar Solicitud
            </button>
            
            <h4 style="margin-top: 1.5rem;">Mis Solicitudes</h4>
            
            <div v-if="maintenanceRequests.length === 0" class="alert info">
              No has enviado solicitudes de mantenimiento
            </div>
            
            <ul v-else class="maintenance-list">
              <li v-for="request in maintenanceRequests" :key="request.id" 
                  :class="['maintenance-item', { resolved: request.resolved }]">
                <strong>Solicitud #{{ request.id }}</strong>
                <span v-if="request.resolved" style="color: #48bb78; margin-left: 0.5rem;">✅ Resuelta</span>
                <span v-else style="color: #f56565; margin-left: 0.5rem;">⏳ Pendiente</span>
                <br>
                {{ request.description }}
              </li>
            </ul>
          </div>
          
          <!-- Otras acciones -->
          <div class="other-actions">
            <h3>⚙️ Otras Acciones</h3>
            
            <button @click="handleRefundDeposit" :disabled="processing" class="secondary">
              🏦 Reclamar Devolución de Depósito
            </button>
            
            <button @click="handleTerminate" :disabled="processing" class="danger">
              ⛔ Terminar Contrato
            </button>
            
            <button @click="refreshData" :disabled="processing">
              🔄 Actualizar Datos
            </button>
            
            <button @click="downloadContractPDF" class="secondary">
              📄 Descargar Contrato PDF
            </button>
          </div>
        </div>
        
        <div v-if="message" :class="['alert', messageType]">
          {{ message }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useEthers } from '../composables/useEthers'
import { useContract } from '../composables/useContract'
import { usePDF } from '../composables/usePDF'

const { account, signer, isConnected, connectWallet, switchToLocalNetwork } = useEthers()
const {
  contractAddress,
  contractData,
  initContract,
  loadContractData,
  payRent,
  refundDeposit,
  terminate,
  requestMaintenance,
  getMaintenanceRequests
} = useContract()
const { generateContractPDF, generateReceiptPDF } = usePDF()

const contractAddressInput = ref('')
const maintenanceDescription = ref('')
const processing = ref(false)
const maintenanceRequests = ref([])
const message = ref('')
const messageType = ref('info')
const lastPaymentTx = ref('')

const RENT_PERIOD_SECONDS = 30 * 24 * 60 * 60 // Consider monthly billing cycles

const contractConnected = computed(() => !!contractAddress.value)
const hasPaidCurrentPeriod = computed(() => {
  if (!contractData.value.lastPaid) {
    return false
  }
  const now = Math.floor(Date.now() / 1000)
  return now - contractData.value.lastPaid < RENT_PERIOD_SECONDS
})

async function handleConnect() {
  const connected = await connectWallet()
  if (connected) {
    await switchToLocalNetwork()
  }
}

async function handleConnectToContract() {
  if (!contractAddressInput.value || !signer.value) return
  
  try {
    initContract(contractAddressInput.value, signer.value)
    await refreshData()
    message.value = '✅ Conectado al contrato'
    messageType.value = 'success'
  } catch (error) {
    console.error(error)
    message.value = `❌ Error conectando: ${error.message}`
    messageType.value = 'error'
  }
}

async function refreshData() {
  if (!contractAddress.value) return
  
  try {
    await loadContractData()
    maintenanceRequests.value = await getMaintenanceRequests()
  } catch (error) {
    console.error(error)
    message.value = `❌ Error cargando datos: ${error.message}`
    messageType.value = 'error'
  }
}

async function handlePayRent() {
  if (!signer.value) return
  if (hasPaidCurrentPeriod.value) {
    message.value = 'ℹ️ Ya pagaste la renta correspondiente al periodo actual.'
    messageType.value = 'info'
    return
  }
  
  processing.value = true
  message.value = ''
  lastPaymentTx.value = ''
  
  try {
    const tx = await payRent(signer.value)
    lastPaymentTx.value = tx.hash
    message.value = '✅ Renta pagada exitosamente!'
    messageType.value = 'success'
    await refreshData()
  } catch (error) {
    console.error(error)
    message.value = `❌ Error: ${error.message}`
    messageType.value = 'error'
  } finally {
    processing.value = false
  }
}

async function handleRequestMaintenance() {
  if (!signer.value || !maintenanceDescription.value.trim()) {
    message.value = '❌ Por favor describe el problema'
    messageType.value = 'error'
    return
  }
  
  processing.value = true
  message.value = ''
  
  try {
    await requestMaintenance(signer.value, maintenanceDescription.value)
    message.value = '✅ Solicitud de mantenimiento enviada'
    messageType.value = 'success'
    maintenanceDescription.value = ''
    await refreshData()
  } catch (error) {
    console.error(error)
    message.value = `❌ Error: ${error.message}`
    messageType.value = 'error'
  } finally {
    processing.value = false
  }
}

async function handleRefundDeposit() {
  if (!signer.value) return
  
  processing.value = true
  message.value = ''
  
  try {
    await refundDeposit(signer.value)
    message.value = '✅ Depósito devuelto exitosamente'
    messageType.value = 'success'
    await refreshData()
  } catch (error) {
    console.error(error)
    message.value = `❌ Error: ${error.message}`
    messageType.value = 'error'
  } finally {
    processing.value = false
  }
}

async function handleTerminate() {
  if (!signer.value || !confirm('¿Estás seguro de terminar el contrato?')) return
  
  processing.value = true
  message.value = ''
  
  try {
    await terminate(signer.value)
    message.value = '✅ Contrato terminado'
    messageType.value = 'success'
    await refreshData()
  } catch (error) {
    console.error(error)
    message.value = `❌ Error: ${error.message}`
    messageType.value = 'error'
  } finally {
    processing.value = false
  }
}

function downloadPaymentReceipt() {
  const receiptData = {
    hash: lastPaymentTx.value,
    amount: contractData.value.rentAmount,
    from: account.value
  }
  
  generateReceiptPDF(receiptData, contractAddress.value)
  message.value = '✅ Recibo descargado'
  messageType.value = 'success'
}

function downloadContractPDF() {
  const pdfData = {
    address: contractAddress.value,
    landlord: contractData.value.landlord,
    tenant: contractData.value.tenant,
    rentAmount: contractData.value.rentAmount,
    securityDeposit: contractData.value.securityDeposit,
    leaseStart: contractData.value.leaseStart,
    leaseEnd: contractData.value.leaseEnd,
    active: contractData.value.active
  }
  
  // Usar un hash genérico si no tenemos el de despliegue
  generateContractPDF(pdfData, 'Ver en blockchain explorer')
  message.value = '✅ PDF del contrato descargado'
  messageType.value = 'success'
}

function formatDate(timestamp) {
  if (!timestamp) return '-'
  return new Date(timestamp * 1000).toLocaleDateString('es-ES')
}
</script>

<style scoped>
.section {
  margin-top: 2rem;
  padding-top: 1rem;
}

.actions {
  margin-top: 2rem;
}

.actions button {
  margin-right: 0.5rem;
  margin-bottom: 0.5rem;
}

.maintenance-section {
  margin-top: 2rem;
}

.other-actions {
  margin-top: 2rem;
}

.other-actions button {
  margin-right: 0.5rem;
  margin-bottom: 0.5rem;
}
</style>
