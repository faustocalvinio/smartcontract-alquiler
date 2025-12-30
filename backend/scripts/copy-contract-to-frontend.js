import { promises as fs } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
    const backendRoot = path.resolve(__dirname, "..");
    const artifactPath = path.join(
        backendRoot,
        "artifacts",
        "contracts",
        "RentalAgreement.sol",
        "RentalAgreement.json"
    );
    const frontendArtifactPath = path.resolve(
        backendRoot,
        "..",
        "frontend",
        "src",
        "contract",
        "RentalAgreement.json"
    );

    const artifactContent = await fs.readFile(artifactPath, "utf8");
    await fs.mkdir(path.dirname(frontendArtifactPath), { recursive: true });
    await fs.writeFile(frontendArtifactPath, artifactContent);

    console.log(`Contrato copiado a ${frontendArtifactPath}`);
}

main().catch((error) => {
    console.error("Error copiando contrato:", error);
    process.exitCode = 1;
});