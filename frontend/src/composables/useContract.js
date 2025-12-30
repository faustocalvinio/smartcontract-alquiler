import { ref, shallowRef } from 'vue'
import { ethers } from 'ethers'
import RentalAgreementArtifact from '../contract/RentalAgreement.json'

// ABI y Bytecode del contrato compilado
const CONTRACT_ABI = RentalAgreementArtifact.abi
const BYTECODE = RentalAgreementArtifact.bytecode

export function useContract() {
    const contractAddress = ref('')
    const contract = shallowRef(null)
    const contractData = ref({
        landlord: '',
        tenant: '',
        rentAmount: '0',
        securityDeposit: '0',
        leaseStart: 0,
        leaseEnd: 0,
        active: false,
        lastPaid: 0,
        balance: '0'
    })

    function initContract(address, signerOrProvider) {
        contractAddress.value = address
        contract.value = new ethers.Contract(address, CONTRACT_ABI, signerOrProvider)
        return contract.value
    }

    async function loadContractData() {
        if (!contract.value) return

        try {
            const [
                landlord,
                tenant,
                rentAmount,
                securityDeposit,
                leaseStart,
                leaseEnd,
                active,
                lastPaid,
                balance
            ] = await Promise.all([
                contract.value.landlord(),
                contract.value.tenant(),
                contract.value.rentAmount(),
                contract.value.securityDeposit(),
                contract.value.leaseStart(),
                contract.value.leaseEnd(),
                contract.value.active(),
                contract.value.lastPaid(),
                contract.value.provider.getBalance(contract.value.address)
            ])

            contractData.value = {
                landlord,
                tenant,
                rentAmount: ethers.utils.formatEther(rentAmount),
                securityDeposit: ethers.utils.formatEther(securityDeposit),
                leaseStart: leaseStart.toNumber(),
                leaseEnd: leaseEnd.toNumber(),
                active,
                lastPaid: lastPaid.toNumber(),
                balance: ethers.utils.formatEther(balance)
            }
        } catch (error) {
            console.error('Error cargando datos del contrato:', error)
            throw error
        }
    }

    async function deployContract(signer, tenantAddress, rentAmount, securityDeposit, leaseDurationDays) {
        try {
            const factory = new ethers.ContractFactory(CONTRACT_ABI, BYTECODE, signer)

            const rentWei = ethers.utils.parseEther(rentAmount)
            const depositWei = ethers.utils.parseEther(securityDeposit)

            const deployedContract = await factory.deploy(
                tenantAddress,
                rentWei,
                depositWei,
                leaseDurationDays,
                { value: depositWei }
            )

            await deployedContract.deployed()

            contract.value = deployedContract
            contractAddress.value = deployedContract.address

            return deployedContract
        } catch (error) {
            console.error('Error desplegando contrato:', error)
            throw error
        }
    }

    async function payRent(signer) {
        try {
            const contractWithSigner = contract.value.connect(signer)
            const rentWei = ethers.utils.parseEther(contractData.value.rentAmount)
            const tx = await contractWithSigner.payRent({ value: rentWei })
            await tx.wait()
            return tx
        } catch (error) {
            console.error('Error pagando renta:', error)
            throw error
        }
    }

    async function withdraw(signer, amount) {
        try {
            const contractWithSigner = contract.value.connect(signer)
            const amountWei = ethers.utils.parseEther(amount)
            const tx = await contractWithSigner.withdraw(amountWei)
            await tx.wait()
            return tx
        } catch (error) {
            console.error('Error retirando fondos:', error)
            throw error
        }
    }

    async function claimDeposit(signer) {
        try {
            const contractWithSigner = contract.value.connect(signer)
            const tx = await contractWithSigner.claimDeposit()
            await tx.wait()
            return tx
        } catch (error) {
            console.error('Error reclamando depósito:', error)
            throw error
        }
    }

    async function refundDeposit(signer) {
        try {
            const contractWithSigner = contract.value.connect(signer)
            const tx = await contractWithSigner.refundDeposit()
            await tx.wait()
            return tx
        } catch (error) {
            console.error('Error devolviendo depósito:', error)
            throw error
        }
    }

    async function terminate(signer) {
        try {
            const contractWithSigner = contract.value.connect(signer)
            const tx = await contractWithSigner.terminate()
            await tx.wait()
            return tx
        } catch (error) {
            console.error('Error terminando contrato:', error)
            throw error
        }
    }

    async function requestMaintenance(signer, description) {
        try {
            const contractWithSigner = contract.value.connect(signer)
            const tx = await contractWithSigner.requestMaintenance(description)
            await tx.wait()
            return tx
        } catch (error) {
            console.error('Error solicitando mantenimiento:', error)
            throw error
        }
    }

    async function resolveMaintenance(signer, id) {
        try {
            const contractWithSigner = contract.value.connect(signer)
            const tx = await contractWithSigner.resolveMaintenance(id)
            await tx.wait()
            return tx
        } catch (error) {
            console.error('Error resolviendo mantenimiento:', error)
            throw error
        }
    }

    async function getMaintenanceRequests() {
        try {
            const count = await contract.value.maintenanceCount()
            const requests = []

            for (let i = 0; i < count.toNumber(); i++) {
                const request = await contract.value.maintenanceRequests(i)
                requests.push({
                    id: i,
                    requester: request.requester,
                    description: request.description,
                    resolved: request.resolved
                })
            }

            return requests
        } catch (error) {
            console.error('Error obteniendo solicitudes de mantenimiento:', error)
            throw error
        }
    }

    return {
        contractAddress,
        contract,
        contractData,
        initContract,
        loadContractData,
        deployContract,
        payRent,
        withdraw,
        claimDeposit,
        refundDeposit,
        terminate,
        requestMaintenance,
        resolveMaintenance,
        getMaintenanceRequests,
        CONTRACT_ABI,
        BYTECODE
    }
}
