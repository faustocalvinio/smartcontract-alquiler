<template>
  <div class="landlord-dashboard">
    <div class="card">
      <h2>👔 Panel del Propietario</h2>
      
      <div v-if="!isConnected" class="alert info">
        <button @click="handleConnect">Conectar Wallet</button>
      </div>
      
      <div v-else>
        <div class="alert success">
          Conectado como: {{ account.substring(0, 10) }}...{{ account.substring(38) }}
        </div>
        
        <!-- Desplegar nuevo contrato -->
        <details class="accordion">
          <summary class="accordion-summary">
            <span>📝 Crear Nuevo Contrato</span>
            <span class="accordion-hint">(click para abrir/cerrar)</span>
          </summary>

          <div class="section" style="margin-top: 1rem;">
            <div class="form-group">
              <label>Dirección del Inquilino</label>
              <input v-model="deployForm.tenantAddress" placeholder="0x..." />
            </div>
            
            <div class="form-group">
              <label>Renta Mensual (ETH)</label>
              <input v-model="deployForm.rentAmount" type="number" step="0.01" placeholder="0.1" />
            </div>
            
            <div class="form-group">
              <label>Depósito de Seguridad (ETH)</label>
              <input v-model="deployForm.securityDeposit" type="number" step="0.01" placeholder="0.2" />
            </div>
            
            <div class="form-group">
              <label>Duración del Contrato (días)</label>
              <input v-model="deployForm.leaseDurationDays" type="number" placeholder="365" />
            </div>
            
            <button @click="handleDeploy" :disabled="deploying">
              {{ deploying ? 'Desplegando...' : '🚀 Desplegar Contrato' }}
            </button>
            
            <div v-if="deployedAddress" class="alert success">
              <strong>✅ Contrato desplegado:</strong><br>
              {{ deployedAddress }}<br>
              <small>Hash: {{ deployTxHash }}</small><br>
              <button @click="downloadContractPDF" class="secondary">📄 Descargar PDF del Contrato</button>
            </div>
          </div>
        </details>
        
        <hr style="margin: 2rem 0; border: 1px solid #e0e0e0;">
        
        <!-- Conectar a contrato existente -->
        <div class="section">
          <h3>🔗 Conectar a Contrato Existente</h3>
          <div class="form-group">
            <label>Dirección del Contrato</label>
            <input v-model="existingAddress" placeholder="0x..." />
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
              <strong>Inquilino</strong>
              <span>{{ contractData.tenant }}</span>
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
              <strong>Balance del Contrato</strong>
              <span>{{ contractData.balance }} ETH</span>
            </div>
            <div class="info-item">
              <strong>Estado</strong>
              <span>{{ contractData.active ? '✅ Activo' : '❌ Terminado' }}</span>
            </div>
            <div class="info-item">
              <strong>Inicio</strong>
              <span>{{ formatDate(contractData.leaseStart) }}</span>
            </div>
            <div class="info-item">
              <strong>Fin</strong>
              <span>{{ formatDate(contractData.leaseEnd) }}</span>
            </div>
          </div>
          
          <!-- Acciones -->
          <div class="actions">
            <h3>⚙️ Acciones</h3>
            
            <div class="form-group">
              <label>Retirar Fondos (ETH)</label>
              <input v-model="withdrawAmount" type="number" step="0.01" placeholder="0.1" />
              <button @click="handleWithdraw" :disabled="processing">
                💰 Retirar
              </button>
            </div>
            
            <button @click="handleClaimDeposit" :disabled="processing" class="secondary">
              🏦 Reclamar Depósito
            </button>
            
            <button @click="handleTerminate" :disabled="processing" class="danger">
              ⛔ Terminar Contrato
            </button>
            
            <button @click="refreshData" :disabled="processing">
              🔄 Actualizar Datos
            </button>
          </div>
          
          <!-- Solicitudes de mantenimiento -->
          <div class="maintenance-section">
            <h3>🔧 Solicitudes de Mantenimiento</h3>
            
            <div v-if="maintenanceRequests.length === 0" class="alert info">
              No hay solicitudes de mantenimiento
            </div>
            
            <ul v-else class="maintenance-list">
              <li v-for="request in maintenanceRequests" :key="request.id" 
                  :class="['maintenance-item', { resolved: request.resolved }]">
                <strong>Solicitud #{{ request.id }}</strong><br>
                {{ request.description }}<br>
                <small>De: {{ request.requester }}</small><br>
                <span v-if="request.resolved">✅ Resuelto</span>
                <button v-else @click="handleResolveMaintenance(request.id)" class="secondary">
                  ✔️ Marcar como Resuelto
                </button>
              </li>
            </ul>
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
  withdraw,
  claimDeposit,
  terminate,
  resolveMaintenance,
  getMaintenanceRequests
} = useContract()
const { generateContractPDF } = usePDF()

const deployForm = ref({
  tenantAddress: '',
  rentAmount: '0.1',
  securityDeposit: '0.2',
  leaseDurationDays: '30'
})

const existingAddress = ref('')
const withdrawAmount = ref('0')
const deploying = ref(false)
const processing = ref(false)
const deployedAddress = ref('')
const deployTxHash = ref('')
const maintenanceRequests = ref([])
const message = ref('')
const messageType = ref('info')

const contractConnected = computed(() => !!contractAddress.value)

async function handleConnect() {
  const connected = await connectWallet()
  if (connected) {
    await switchToLocalNetwork()
  }
}

async function handleDeploy() {
  if (!signer.value) return
  
  deploying.value = true
  message.value = ''
  
  try {
    // Importar dinámicamente el bytecode
    const { ethers } = await import('ethers')
    const RentalAgreement = await import('../contract/RentalAgreement.json')
    
    const factory = new ethers.ContractFactory(
      RentalAgreement.default.abi,
      RentalAgreement.default.bytecode,
      signer.value
    )
    
    const rentWei = ethers.utils.parseEther(deployForm.value.rentAmount)
    const depositWei = ethers.utils.parseEther(deployForm.value.securityDeposit)
    
    const contract = await factory.deploy(
      deployForm.value.tenantAddress,
      rentWei,
      depositWei,
      deployForm.value.leaseDurationDays,
      { value: depositWei }
    )
    
    const receipt = await contract.deployTransaction.wait()
    
    deployedAddress.value = contract.address
    deployTxHash.value = receipt.transactionHash
    
    message.value = '✅ Contrato desplegado exitosamente!'
    messageType.value = 'success'
    
    // Conectar automáticamente al contrato recién desplegado
    existingAddress.value = contract.address
    await handleConnectToContract()
    
  } catch (error) {
    console.error(error)
    message.value = `❌ Error: ${error.message}`
    messageType.value = 'error'
  } finally {
    deploying.value = false
  }
}

async function handleConnectToContract() {
  if (!existingAddress.value || !signer.value) return
  
  try {
    initContract(existingAddress.value, signer.value)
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

async function handleWithdraw() {
  if (!signer.value || !withdrawAmount.value) return
  
  processing.value = true
  message.value = ''
  
  try {
    await withdraw(signer.value, withdrawAmount.value)
    message.value = '✅ Fondos retirados exitosamente'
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

async function handleClaimDeposit() {
  if (!signer.value) return
  
  processing.value = true
  message.value = ''
  
  try {
    await claimDeposit(signer.value)
    message.value = '✅ Depósito reclamado exitosamente'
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

async function handleResolveMaintenance(id) {
  if (!signer.value) return
  
  processing.value = true
  
  try {
    await resolveMaintenance(signer.value, id)
    message.value = '✅ Solicitud marcada como resuelta'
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

function downloadContractPDF() {
  const pdfData = {
    address: deployedAddress.value,
    landlord: account.value,
    tenant: deployForm.value.tenantAddress,
    rentAmount: deployForm.value.rentAmount,
    securityDeposit: deployForm.value.securityDeposit,
    leaseStart: Math.floor(Date.now() / 1000),
    leaseEnd: Math.floor(Date.now() / 1000) + (deployForm.value.leaseDurationDays * 86400),
    active: true
  }
  
  generateContractPDF(pdfData, deployTxHash.value)
  message.value = '✅ PDF descargado'
  messageType.value = 'success'
}

function formatDate(timestamp) {
  if (!timestamp) return '-'
  return new Date(timestamp * 1000).toLocaleDateString('es-ES')
}
</script>

<style scoped>
.accordion {
  background: #f7fafc;
  border-left: 4px solid #667eea;
  border-radius: 10px;
  padding: 0.75rem 1rem;
}

.accordion-summary {
  cursor: pointer;
  list-style: none;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 800;
  color: #667eea;
}

.accordion-summary::-webkit-details-marker {
  display: none;
}

.accordion-hint {
  font-weight: 600;
  color: #666;
  font-size: 0.9rem;
}

details[open] .accordion-summary {
  margin-bottom: 0.25rem;
}
</style>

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
</style>
