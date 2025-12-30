# 🏠 DApp de Contratos de Alquiler

Sistema descentralizado para gestionar contratos de alquiler usando blockchain.

## 🚀 Inicio Rápido

### 0. Instalar dependencias (una sola vez)

```bash
cd backend
npm install
cd ../frontend
npm install
```

### 1. Backend - Compilar y copiar contratos

```bash
cd backend
npm run build
```

### 2. Backend - Levantar nodo de Hardhat

En una terminal separada, deja corriendo el nodo:

```bash
cd backend
npm run node
```

La consola mostrará las 20 cuentas con sus claves privadas.

### 3. Backend - Desplegar el contrato

En otra terminal, con el nodo activo:

```bash
cd backend
npm run deploy:local
```

Esto desplegará el contrato y guardará la información en `frontend/src/contract/deployment.json`.

### 4. Frontend - Iniciar la aplicación

```bash
cd frontend
npm run dev
```

## 🦊 Configurar MetaMask

### 1. Agregar Red Local

- **Nombre de red:** Hardhat Local
- **RPC URL:** `http://localhost:8545`
- **Chain ID:** `31337`
- **Símbolo de moneda:** `ETH`

### 2. Importar Cuentas de Prueba

Cuando ejecutas `npm run node`, verás en la consola las claves privadas de 20 cuentas, cada una con 10,000 ETH.

Ejemplo:
```
Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

Importa al menos 2 cuentas en MetaMask:
- **Account #0:** Para actuar como Landlord (propietario)
- **Account #1:** Para actuar como Tenant (inquilino)

## 📋 Estructura del Proyecto

```
contrato-alquiler/
├── backend/
│   ├── contracts/
│   │   └── RentalAgreement.sol      # Smart contract principal
│   ├── scripts/
│   │   ├── deploy-local.js          # Script de deployment
│   │   └── copy-contract-to-frontend.js
│   └── hardhat.config.ts
│
└── frontend/
    ├── src/
    │   ├── views/
    │   │   ├── Home.vue              # Página principal
    │   │   ├── LandlordDashboard.vue # Panel del propietario
    │   │   └── TenantDashboard.vue   # Panel del inquilino
    │   ├── composables/
    │   │   ├── useContract.js        # Lógica del contrato
    │   │   ├── useEthers.js          # Conexión a Web3
    │   │   ├── useDeployment.js      # Info de deployment
    │   │   └── usePDF.js             # Generación de PDFs
    │   └── contract/
    │       ├── RentalAgreement.json  # ABI y bytecode (generado)
    │       └── deployment.json       # Info de deployment (generado)
    └── package.json
```

## 🎯 Funcionalidades

### Para el Propietario (Landlord)

- ✅ Desplegar nuevos contratos de alquiler
- ✅ Ver información del contrato
- ✅ Retirar fondos acumulados
- ✅ Reclamar depósito al finalizar
- ✅ Resolver solicitudes de mantenimiento
- ✅ Terminar el contrato

### Para el Inquilino (Tenant)

- ✅ Conectar a contratos existentes
- ✅ Pagar la renta mensual
- ✅ Solicitar mantenimiento
- ✅ Reclamar devolución de depósito
- ✅ Ver historial de pagos
- ✅ Descargar comprobantes en PDF

## 🛠️ Comandos Útiles

### Backend

```bash
npm run build          # Compilar y copiar contratos
npm run node           # Levantar nodo local
npm run deploy:local   # Desplegar contrato
npm run copy-contract  # Copiar ABI/bytecode al frontend
```

### Frontend

```bash
npm run dev            # Iniciar dev server
npm run build          # Build para producción
npm run preview        # Preview del build
```

## 📝 Notas Importantes

1. **Contratos Generados:** Los archivos en `frontend/src/contract/` son generados automáticamente. No los edites manualmente.

2. **Red Local:** El contrato se despliega en la red local de Hardhat (puerto 8545). Los datos se pierden al reiniciar el nodo.

3. **Cuentas de Prueba:** Usa las cuentas generadas por Hardhat para pruebas. Cada una tiene 10,000 ETH de prueba.

4. **Deployment Info:** El archivo `deployment.json` contiene las direcciones del contrato y de las partes. Se regenera cada vez que despliegas.

## 🔍 Verificar el Estado

### Ver el nodo Hardhat en ejecución

El nodo escribe los logs en la misma terminal donde corriste `npm run node`. Mantén esa ventana abierta para ver transacciones y direcciones disponibles.

### Ver el deployment actual

```bash
type frontend\src\contract\deployment.json
```

En PowerShell también puedes usar:

```powershell
Get-Content .\frontend\src\contract\deployment.json
```

### Detener el nodo

Interrumpe la terminal donde corre `npm run node` con `Ctrl + C`.

Si lo iniciaste en background (Windows/PowerShell), puedes identificar el proceso que escucha en el puerto 8545 y detenerlo:

```powershell
$conn = Get-NetTCPConnection -LocalPort 8545 -ErrorAction SilentlyContinue | Select-Object -First 1
if ($conn) { Stop-Process -Id $conn.OwningProcess -Force }
```

## 🐛 Troubleshooting

### El frontend no encuentra el contrato

1. Asegúrate de haber ejecutado `npm run build` en el backend
2. Verifica que exista `frontend/src/contract/RentalAgreement.json`

### MetaMask muestra error de nonce

Cuando reinicias el nodo local, resetea la cuenta en MetaMask:
- Configuración → Avanzado → Restablecer cuenta

### No puedo conectar a localhost:8545

1. Verifica que el nodo esté corriendo:
    - Linux/macOS: `ps aux | grep hardhat`
    - Windows PowerShell: `Get-Process node -ErrorAction SilentlyContinue`
2. Si usas logs, revisa el archivo que corresponda a tu setup (por defecto `npm run node` loguea en consola).
3. Reinicia el nodo: detén la terminal con `Ctrl + C` y vuelve a ejecutar `npm run node`

## 📄 Licencia

MIT
