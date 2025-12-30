// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title RentalAgreement
 * @author
 * @notice Contrato simple de alquiler entre un arrendador y un arrendatario.
 * - El arrendador despliega el contrato indicando el inquilino, la renta mensual y el depósito.
 * - El inquilino puede pagar la renta enviando el valor exacto de la renta.
 * - El depósito queda retenido y puede reclamarse al terminar el contrato según condiciones.
 */
contract RentalAgreement {
    address public landlord;
    address public tenant;

    uint256 public rentAmount; // en wei por periodo (mensual por convención)
    uint256 public securityDeposit; // en wei

    uint256 public leaseStart; // timestamp
    uint256 public leaseEnd; // timestamp
    bool public active;

    uint256 public lastPaid; // última vez que se pagó la renta

    struct MaintenanceRequest {
        address requester;
        string description;
        bool resolved;
    }

    MaintenanceRequest[] public maintenanceRequests;

    // events
    event LeaseStarted(
        address landlord,
        address tenant,
        uint256 start,
        uint256 end
    );
    event RentPaid(address indexed payer, uint256 amount, uint256 when);
    event LeaseTerminated(address terminatedBy, uint256 when);
    event DepositWithdrawn(address indexed to, uint256 amount);
    event MaintenanceRequested(
        uint256 indexed id,
        address requester,
        string description
    );
    event MaintenanceResolved(uint256 indexed id, address resolver);

    modifier onlyLandlord() {
        require(msg.sender == landlord, "Solo el arrendador puede ejecutar");
        _;
    }

    modifier onlyTenant() {
        require(msg.sender == tenant, "Solo el inquilino puede ejecutar");
        _;
    }

    modifier onlyActive() {
        require(active, "Contrato no activo");
        _;
    }

    /**
     * @param _tenant dirección del inquilino
     * @param _rentAmount renta por periodo en wei
     * @param _securityDeposit depósito en wei
     * @param _leaseDurationDays duración del contrato en días
     */
    constructor(
        address _tenant,
        uint256 _rentAmount,
        uint256 _securityDeposit,
        uint256 _leaseDurationDays
    ) payable {
        require(_tenant != address(0), "Inquilino invalido");
        require(_rentAmount > 0, "Renta debe ser > 0");

        landlord = msg.sender;
        tenant = _tenant;
        rentAmount = _rentAmount;
        securityDeposit = _securityDeposit;

        leaseStart = block.timestamp;
        leaseEnd = block.timestamp + (_leaseDurationDays * 1 days);
        active = true;

        lastPaid = 0;

        // Si el arrendador ya manda el depósito al desplegar, lo guardamos aquí (opcional)
        if (msg.value > 0) {
            require(
                msg.value == _securityDeposit,
                "Valor enviado distinto del deposito"
            );
        }

        emit LeaseStarted(landlord, tenant, leaseStart, leaseEnd);
    }

    /// Pagos
    /**
     * @notice Pagar la renta. El valor enviado debe ser al menos `rentAmount`.
     */
    function payRent() external payable onlyActive {
        require(msg.sender == tenant, "Solo el inquilino paga la renta");
        require(msg.value >= rentAmount, "Monto insuficiente para la renta");

        lastPaid = block.timestamp;

        // Si hay sobrepago, lo devolvemos al pagador
        if (msg.value > rentAmount) {
            uint256 extra = msg.value - rentAmount;
            (bool ok, ) = msg.sender.call{value: extra}("{}");
            require(ok, "Devolucion fallida");
        }

        // La renta queda en el contrato hasta que el arrendador la retire
        emit RentPaid(msg.sender, rentAmount, block.timestamp);
    }

    /**
     * @notice Retirar los fondos acumulados (rentas + depósito si procede).
     * Solo el arrendador puede retirar.
     */
    function withdraw(uint256 amount) external onlyLandlord {
        require(amount <= address(this).balance, "Saldo insuficiente");
        (bool ok, ) = landlord.call{value: amount}("");
        require(ok, "Transferencia fallida");
    }

    // Depósito
    /**
     * @notice Reclamar depósito cuando el contrato ha terminado y no hay disputa.
     * Reglas sencillas: si el lease terminó y el arrendador lo solicita, puede reclamar el depósito.
     * En una versión real habría mecanismos de arbitraje.
     */
    function claimDeposit() external onlyLandlord {
        require(block.timestamp >= leaseEnd, "Contrato aun no terminado");
        require(securityDeposit > 0, "No hay deposito");

        uint256 amount = securityDeposit;
        securityDeposit = 0;

        (bool ok, ) = landlord.call{value: amount}("");
        require(ok, "Transferencia del deposito fallo");

        emit DepositWithdrawn(landlord, amount);
    }

    function refundDeposit() external onlyTenant {
        require(block.timestamp >= leaseEnd, "Contrato aun no terminado");
        require(securityDeposit > 0, "No hay deposito");

        uint256 amount = securityDeposit;
        securityDeposit = 0;

        (bool ok, ) = tenant.call{value: amount}("");
        require(ok, "Transferencia del deposito fallo");

        emit DepositWithdrawn(tenant, amount);
    }

    // Terminación
    /**
     * @notice Permite al arrendador o inquilino terminar el contrato antes de la fecha final.
     * Esto desactiva el contrato pero deja los fondos a disposición del arrendador/inquilino según lógica.
     */
    function terminate() external onlyActive {
        require(
            msg.sender == landlord || msg.sender == tenant,
            "No autorizado para terminar"
        );
        active = false;
        leaseEnd = block.timestamp;
        emit LeaseTerminated(msg.sender, block.timestamp);
    }

    // Mantenimiento
    function requestMaintenance(
        string calldata description
    ) external onlyTenant onlyActive {
        maintenanceRequests.push(
            MaintenanceRequest({
                requester: msg.sender,
                description: description,
                resolved: false
            })
        );
        uint256 id = maintenanceRequests.length - 1;
        emit MaintenanceRequested(id, msg.sender, description);
    }

    function resolveMaintenance(uint256 id) external onlyLandlord onlyActive {
        require(id < maintenanceRequests.length, "Id invalido");
        maintenanceRequests[id].resolved = true;
        emit MaintenanceResolved(id, msg.sender);
    }

    // View helpers
    function maintenanceCount() external view returns (uint256) {
        return maintenanceRequests.length;
    }

    function timeUntilLeaseEnd() external view returns (uint256) {
        if (block.timestamp >= leaseEnd) return 0;
        return leaseEnd - block.timestamp;
    }

    // Allow contract to receive deposits and rents
    receive() external payable {}
    fallback() external payable {}
}
