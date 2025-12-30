import { promises as fs } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import hre from "hardhat";
import { formatEther, parseEther } from "viem";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
    const { viem } = await hre.network.connect();
    const walletClients = await viem.getWalletClients();

    if (walletClients.length < 2) {
        throw new Error("Se necesitan al menos dos cuentas del nodo local");
    }

    // Usar las primeras 2 cuentas del nodo local (coincide con el README y MetaMask)
    const landlordClient = walletClients[0];
    const tenantClient = walletClients[1];

    const rentAmount = parseEther("0.5");
    const securityDeposit = parseEther("1.0");
    const leaseDurationDays = 180n;

    const rentalAgreement = await viem.deployContract(
        "RentalAgreement",
        [tenantClient.account.address, rentAmount, securityDeposit, leaseDurationDays],
        {
            client: { wallet: landlordClient },
            value: securityDeposit,
        }
    );

    const deploymentPath = path.resolve(
        __dirname,
        "..",
        "..",
        "frontend",
        "src",
        "contract",
        "deployment.json"
    );

    const deploymentData = {
        network: hre.network.name,
        chainId: landlordClient.chain?.id ?? null,
        contractAddress: rentalAgreement.address,
        landlord: landlordClient.account.address,
        tenant: tenantClient.account.address,
        rentAmountEther: formatEther(rentAmount),
        securityDepositEther: formatEther(securityDeposit),
        leaseDurationDays: Number(leaseDurationDays),
        deployedAt: new Date().toISOString(),
    };

    await fs.mkdir(path.dirname(deploymentPath), { recursive: true });
    await fs.writeFile(
        deploymentPath,
        JSON.stringify(deploymentData, null, 2),
        "utf8"
    );

    console.log("Contrato RentalAgreement desplegado");
    console.log(`Dirección: ${rentalAgreement.address}`);
    console.log(`Landlord: ${landlordClient.account.address}`);
    console.log(`Tenant: ${tenantClient.account.address}`);
    console.log(`Información guardada en ${deploymentPath}`);
}

main().catch((error) => {
    console.error("Error en el despliegue:", error);
    process.exitCode = 1;
});