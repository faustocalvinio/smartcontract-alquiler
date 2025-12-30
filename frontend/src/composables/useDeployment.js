import { ref } from 'vue'

const deploymentInfo = ref(null)
const isLoaded = ref(false)

export function useDeployment() {
    async function loadDeploymentInfo() {
        try {
            // Usar fetch en lugar de import dinámico para JSON
            const response = await fetch('/src/contract/deployment.json')
            if (!response.ok) {
                throw new Error('Deployment file not found')
            }
            const data = await response.json()
            deploymentInfo.value = data
            isLoaded.value = true
            return deploymentInfo.value
        } catch (error) {
            console.warn('No se encontró información de deployment:', error.message)
            isLoaded.value = false
            return null
        }
    }

    function getContractAddress() {
        return deploymentInfo.value?.contractAddress || ''
    }

    function getLandlordAddress() {
        return deploymentInfo.value?.landlord || ''
    }

    function getTenantAddress() {
        return deploymentInfo.value?.tenant || ''
    }

    function getDeploymentInfo() {
        return deploymentInfo.value
    }

    return {
        deploymentInfo,
        isLoaded,
        loadDeploymentInfo,
        getContractAddress,
        getLandlordAddress,
        getTenantAddress,
        getDeploymentInfo
    }
}
