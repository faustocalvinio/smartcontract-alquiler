<template>
  <div class="home">
    <div class="card hero">
      <h1>🏠 Bienvenido a la DApp de Contratos de Alquiler</h1>
      <p class="subtitle">
        Gestiona contratos de alquiler de forma transparente y segura usando blockchain
      </p>
      
      <div v-if="!isConnected" class="connect-section">
        <button @click="handleConnect" class="connect-btn">
          🦊 Conectar MetaMask
        </button>
        <p class="info-text">Conecta tu wallet para comenzar</p>
      </div>
      
      <div v-else class="connected-section">
        <div class="alert success">
          <strong>✅ Wallet Conectada</strong><br>
          {{ account.substring(0, 6) }}...{{ account.substring(38) }}
        </div>

        <div v-if="deploymentInfo && role === 'unknown'" class="alert info" style="margin-top: 1rem;">
          Esta cuenta no coincide con el <strong>landlord</strong> o <strong>tenant</strong> del último deployment.
          Puedes entrar igual a cualquier panel, pero algunas acciones podrían fallar.
        </div>
        
        <div class="action-cards">
          <div v-if="role !== 'tenant'" class="action-card">
            <h3>👔 Propietario</h3>
            <p>Despliega contratos, recibe pagos y gestiona mantenimiento</p>
            <router-link to="/landlord">
              <button class="secondary">Ir al Panel</button>
            </router-link>
          </div>
          
          <div v-if="role !== 'landlord'" class="action-card">
            <h3>🏘️ Inquilino</h3>
            <p>Paga renta, solicita mantenimiento y gestiona tu depósito</p>
            <router-link to="/tenant">
              <button class="secondary">Ir al Panel</button>
            </router-link>
          </div>
        </div>
      </div>
    </div>

    <div class="card instructions">
      <h2>📖 Cómo usar</h2>
      <div class="howto">
        <div class="howto-step">
          <div class="howto-n">1</div>
          <div class="howto-content">
            <strong>Conecta MetaMask</strong>
            <div class="howto-sub">Si ya diste permisos antes, intentaremos reconectar automáticamente.</div>
          </div>
        </div>
        <div class="howto-step">
          <div class="howto-n">2</div>
          <div class="howto-content">
            <strong>Cambia a Hardhat Local</strong>
            <div class="howto-sub">Red 31337 (RPC: http://127.0.0.1:8545)</div>
          </div>
        </div>
        <div class="howto-step">
          <div class="howto-n">3</div>
          <div class="howto-content">
            <strong>Propietario</strong>
            <div class="howto-sub">Despliega un contrato o conéctate a uno existente.</div>
          </div>
        </div>
        <div class="howto-step">
          <div class="howto-n">4</div>
          <div class="howto-content">
            <strong>Inquilino</strong>
            <div class="howto-sub">Conéctate a un contrato, paga la renta y solicita mantenimiento.</div>
          </div>
        </div>
      </div>

      <div class="howto-tip">
        <strong>Tip:</strong> si hiciste deploy desde Hardhat, en "Contrato Desplegado" verás la dirección y podrás copiarla.
      </div>
    </div>
    
    <div v-if="deploymentInfo" class="card deployment-info">
      <h2>🎯 Contrato Desplegado</h2>
      <div class="info-grid">
        <div class="info-item">
          <strong>📍 Dirección del Contrato:</strong>
          <div class="copy-row">
            <code class="address">{{ deploymentInfo.contractAddress }}</code>
            <button class="copy" @click="copyToClipboard('contract', deploymentInfo.contractAddress)">
              {{ copiedKey === 'contract' ? 'Copiado' : 'Copiar' }}
            </button>
          </div>
        </div>
        <div class="info-item">
          <strong>👔 Landlord:</strong>
          <div class="copy-row">
            <code class="address">{{ deploymentInfo.landlord }}</code>
            <button class="copy" @click="copyToClipboard('landlord', deploymentInfo.landlord)">
              {{ copiedKey === 'landlord' ? 'Copiado' : 'Copiar' }}
            </button>
          </div>
        </div>
        <div class="info-item">
          <strong>🏘️ Tenant:</strong>
          <div class="copy-row">
            <code class="address">{{ deploymentInfo.tenant }}</code>
            <button class="copy" @click="copyToClipboard('tenant', deploymentInfo.tenant)">
              {{ copiedKey === 'tenant' ? 'Copiado' : 'Copiar' }}
            </button>
          </div>
        </div>
        <div class="info-item">
          <strong>💰 Renta Mensual:</strong>
          <span>{{ rentAmountEth }} ETH</span>
        </div>
        <div class="info-item">
          <strong>🔒 Depósito:</strong>
          <span>{{ securityDepositEth }} ETH</span>
        </div>
        <div class="info-item">
          <strong>📅 Duración:</strong>
          <span>{{ deploymentInfo.leaseDurationDays }} días</span>
        </div>
      </div>
    </div>

    <div class="card features">
      <h2>✨ Características</h2>
      <div class="features-grid">
        <div class="feature">
          <span class="icon">🔐</span>
          <h3>Seguro</h3>
          <p>Contratos inteligentes auditables en blockchain</p>
        </div>
        <div class="feature">
          <span class="icon">📄</span>
          <h3>Transparente</h3>
          <p>Todos los pagos y términos son verificables</p>
        </div>
        <div class="feature">
          <span class="icon">⚡</span>
          <h3>Automático</h3>
          <p>Ejecución automática de términos del contrato</p>
        </div>
        <div class="feature">
          <span class="icon">💰</span>
          <h3>Sin Intermediarios</h3>
          <p>Transacciones directas entre las partes</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useEthers } from '../composables/useEthers'
import { useDeployment } from '../composables/useDeployment'

const { account, isConnected, restoreConnection, connectWallet, switchToLocalNetwork } = useEthers()
const { deploymentInfo, loadDeploymentInfo } = useDeployment()

const copiedKey = ref('')

const role = computed(() => {
  const acc = (account.value || '').toLowerCase()
  const landlord = (deploymentInfo.value?.landlord || '').toLowerCase()
  const tenant = (deploymentInfo.value?.tenant || '').toLowerCase()

  if (!acc) return 'unknown'
  if (landlord && acc === landlord) return 'landlord'
  if (tenant && acc === tenant) return 'tenant'
  return 'unknown'
})

const rentAmountEth = computed(() => {
  return deploymentInfo.value?.rentAmountEther ?? deploymentInfo.value?.rentAmount ?? ''
})

const securityDepositEth = computed(() => {
  return deploymentInfo.value?.securityDepositEther ?? deploymentInfo.value?.securityDeposit ?? ''
})

onMounted(async () => {
  await loadDeploymentInfo()

  // Intento silencioso (sin popup): si el sitio ya tenía permisos, reconecta.
  await restoreConnection()
})

async function handleConnect() {
  const connected = await connectWallet()
  if (connected) {
    await switchToLocalNetwork()
  }
}

async function copyToClipboard(key, value) {
  if (!value) return

  try {
    await navigator.clipboard.writeText(value)
    copiedKey.value = key
    window.setTimeout(() => {
      if (copiedKey.value === key) copiedKey.value = ''
    }, 1200)
  } catch {
    // Fallback básico
    const input = document.createElement('input')
    input.value = value
    document.body.appendChild(input)
    input.select()
    document.execCommand('copy')
    document.body.removeChild(input)
    copiedKey.value = key
    window.setTimeout(() => {
      if (copiedKey.value === key) copiedKey.value = ''
    }, 1200)
  }
}
</script>

<style scoped>
.hero {
  text-align: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 3rem 2rem;
}

.hero h1 {
  font-size: 2.5rem;
  margin-bottom: 1rem;
  color: white;
  border: none;
}

.subtitle {
  font-size: 1.2rem;
  margin-bottom: 2rem;
  opacity: 0.95;
}

.connect-section {
  margin-top: 2rem;
}

.connect-btn {
  font-size: 1.2rem;
  padding: 1rem 2rem;
  background: white;
  color: #667eea;
}

.connect-btn:hover {
  background: #f7fafc;
  transform: scale(1.05);
}

.info-text {
  margin-top: 1rem;
  opacity: 0.9;
}

.connected-section {
  margin-top: 2rem;
}

.action-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-top: 2rem;
}

.action-card {
  background: white;
  color: #333;
  padding: 1.5rem;
  border-radius: 10px;
  text-align: center;
  transition: transform 0.3s;
}

.action-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.action-card h3 {
  color: #667eea;
  margin: 1rem 0 0.5rem 0;
}

.action-card p {
  color: #666;
  margin-bottom: 1rem;
  font-size: 0.95rem;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-top: 1rem;
}

.feature {
  text-align: center;
  padding: 1rem;
}

.feature .icon {
  font-size: 3rem;
  display: block;
  margin-bottom: 0.5rem;
}

.feature h3 {
  color: #667eea;
  margin: 0.5rem 0;
}

.feature p {
  color: #666;
  font-size: 0.9rem;
}

.instructions ol {
  padding-left: 1.5rem;
  line-height: 2;
}

.instructions li {
  margin-bottom: 0.5rem;
  color: #333;
}

.instructions strong {
  color: #667eea;
}

.deployment-info {
  background: #f7fafc;
  border-left: 4px solid #667eea;
}

.deployment-info h2 {
  color: #667eea;
}

.info-grid {
  display: grid;
  gap: 1rem;
  margin-top: 1rem;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.info-item strong {
  color: #667eea;
  font-size: 0.9rem;
}

.info-item code.address {
  background: white;
  padding: 0.5rem;
  border-radius: 5px;
  font-family: 'Courier New', monospace;
  font-size: 1rem;
  color: #333;
  word-break: break-all;
}

.info-item span {
  color: #333;
  font-weight: 600;
}

.howto {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.75rem;
  margin-top: 1rem;
}

.howto-step {
  display: grid;
  grid-template-columns: 42px 1fr;
  gap: 0.75rem;
  align-items: start;
  padding: 0.75rem;
  border-radius: 10px;
  background: #f7fafc;
  border-left: 4px solid #667eea;
}

.howto-n {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  background: white;
  display: grid;
  place-items: center;
  font-weight: 800;
  color: #667eea;
  border: 2px solid #e0e0e0;
}

.howto-content {
  color: #333;
}

.howto-sub {
  margin-top: 0.15rem;
  color: #666;
  font-size: 0.95rem;
}

.howto-tip {
  margin-top: 1rem;
  padding: 0.75rem 1rem;
  border-radius: 10px;
  background: #bee3f8;
  color: #2c5282;
  border-left: 4px solid #4299e1;
}

.copy-row {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.copy-row code.address {
  flex: 1;
}

button.copy {
  background: #667eea;
  color: white;
  padding: 0.6rem 0.9rem;
  border-radius: 8px;
  font-weight: 700;
  font-size: 0.95rem;
  margin: 0;
  white-space: nowrap;
}

button.copy:hover {
  background: #764ba2;
}

@media (max-width: 520px) {
  .copy-row {
    flex-direction: column;
    align-items: stretch;
  }

  button.copy {
    width: 100%;
  }
}
</style>
