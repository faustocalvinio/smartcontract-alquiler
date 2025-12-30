import { ref, computed, shallowRef } from 'vue'
import { ethers } from 'ethers'

const provider = shallowRef(null)
const signer = shallowRef(null)
const account = ref(null)
const chainId = ref(null)
let listenersAttached = false

export function useEthers() {
    const isConnected = computed(() => !!account.value)

    function attachListeners() {
        if (!window.ethereum || listenersAttached) return

        // Escuchar cambios de cuenta
        window.ethereum.on('accountsChanged', (accounts) => {
            if (accounts.length === 0) {
                disconnect()
            } else {
                account.value = accounts[0]
            }
        })

        // Escuchar cambios de red
        window.ethereum.on('chainChanged', () => {
            window.location.reload()
        })

        listenersAttached = true
    }

    async function restoreConnection() {
        if (!window.ethereum) {
            return false
        }

        try {
            // No abre popup: devuelve cuentas si el sitio ya estaba autorizado
            const accounts = await window.ethereum.request({ method: 'eth_accounts' })
            if (!accounts || accounts.length === 0) {
                return false
            }

            provider.value = new ethers.providers.Web3Provider(window.ethereum)
            signer.value = provider.value.getSigner()
            account.value = accounts[0]

            const network = await provider.value.getNetwork()
            chainId.value = network.chainId

            attachListeners()
            return true
        } catch (error) {
            console.error('Error restaurando conexión wallet:', error)
            return false
        }
    }

    async function connectWallet() {
        if (!window.ethereum) {
            alert('Por favor instala MetaMask!')
            return false
        }

        try {
            // Solicitar acceso a la cuenta
            const accounts = await window.ethereum.request({
                method: 'eth_requestAccounts'
            })

            provider.value = new ethers.providers.Web3Provider(window.ethereum)
            signer.value = provider.value.getSigner()
            account.value = accounts[0]

            const network = await provider.value.getNetwork()
            chainId.value = network.chainId

            attachListeners()

            return true
        } catch (error) {
            console.error('Error conectando wallet:', error)
            return false
        }
    }

    function disconnect() {
        provider.value = null
        signer.value = null
        account.value = null
        chainId.value = null
    }

    async function switchToLocalNetwork() {
        try {
            await window.ethereum.request({
                method: 'wallet_switchEthereumChain',
                params: [{ chainId: '0x7A69' }], // 31337 en hex (Hardhat default)
            })
        } catch (switchError) {
            // Si la red no existe, agregarla
            if (switchError.code === 4902) {
                try {
                    await window.ethereum.request({
                        method: 'wallet_addEthereumChain',
                        params: [{
                            chainId: '0x7A69',
                            chainName: 'Hardhat Local',
                            nativeCurrency: {
                                name: 'ETH',
                                symbol: 'ETH',
                                decimals: 18
                            },
                            rpcUrls: ['http://127.0.0.1:8545']
                        }]
                    })
                } catch (addError) {
                    console.error('Error agregando red:', addError)
                }
            }
        }
    }

    return {
        provider,
        signer,
        account,
        chainId,
        isConnected,
        restoreConnection,
        connectWallet,
        disconnect,
        switchToLocalNetwork
    }
}
