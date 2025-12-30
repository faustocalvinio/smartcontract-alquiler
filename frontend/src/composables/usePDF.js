import jsPDF from 'jspdf'

export function usePDF() {
    function generateContractPDF(contractData, deploymentTxHash, networkName = 'Hardhat Local') {
        const doc = new jsPDF()
        const formatDate = (timestamp, withTime = false) => {
            const numericValue = Number(timestamp)
            if (!numericValue) {
                return 'No disponible'
            }
            const date = new Date(numericValue * 1000)
            return withTime ? date.toLocaleString('es-ES') : date.toLocaleDateString('es-ES')
        }

        // Título
        doc.setFontSize(20)
        doc.setTextColor(102, 126, 234)
        doc.text('CONTRATO DE ALQUILER', 105, 20, { align: 'center' })

        // Subtítulo
        doc.setFontSize(12)
        doc.setTextColor(100, 100, 100)
        doc.text('Registro en Blockchain', 105, 28, { align: 'center' })

        // Línea separadora
        doc.setDrawColor(102, 126, 234)
        doc.setLineWidth(0.5)
        doc.line(20, 32, 190, 32)

        // Información de verificación blockchain
        doc.setFontSize(10)
        doc.setTextColor(0, 0, 0)
        let yPos = 40

        doc.setFont(undefined, 'bold')
        doc.text('INFORMACIÓN DE VERIFICACIÓN BLOCKCHAIN', 20, yPos)
        doc.setFont(undefined, 'normal')
        yPos += 7

        doc.setFontSize(9)
        doc.text(`Red: ${networkName}`, 20, yPos)
        yPos += 5
        doc.text(`Dirección del Contrato: ${contractData.address}`, 20, yPos)
        yPos += 5
        doc.text(`Hash de Despliegue: ${deploymentTxHash}`, 20, yPos)
        yPos += 5
        doc.text(`Fecha de Creación: ${formatDate(contractData.leaseStart, true)}`, 20, yPos)
        yPos += 10

        // Línea separadora
        doc.line(20, yPos, 190, yPos)
        yPos += 8

        // Partes del contrato
        doc.setFontSize(10)
        doc.setFont(undefined, 'bold')
        doc.text('PARTES DEL CONTRATO', 20, yPos)
        doc.setFont(undefined, 'normal')
        yPos += 7

        doc.setFontSize(9)
        doc.text('ARRENDADOR (Propietario):', 20, yPos)
        yPos += 5
        doc.text(contractData.landlord, 25, yPos)
        yPos += 8

        doc.text('ARRENDATARIO (Inquilino):', 20, yPos)
        yPos += 5
        doc.text(contractData.tenant, 25, yPos)
        yPos += 10

        // Línea separadora
        doc.line(20, yPos, 190, yPos)
        yPos += 8

        // Términos económicos
        doc.setFontSize(10)
        doc.setFont(undefined, 'bold')
        doc.text('TÉRMINOS ECONÓMICOS', 20, yPos)
        doc.setFont(undefined, 'normal')
        yPos += 7

        doc.setFontSize(9)
        doc.text(`Renta Mensual: ${contractData.rentAmount} ETH`, 20, yPos)
        yPos += 5
        doc.text(`Depósito de Seguridad: ${contractData.securityDeposit} ETH`, 20, yPos)
        yPos += 10

        // Línea separadora
        doc.line(20, yPos, 190, yPos)
        yPos += 8

        // Términos temporales
        doc.setFontSize(10)
        doc.setFont(undefined, 'bold')
        doc.text('TÉRMINOS TEMPORALES', 20, yPos)
        doc.setFont(undefined, 'normal')
        yPos += 7

        doc.setFontSize(9)
        const startDate = formatDate(contractData.leaseStart)
        const endDate = formatDate(contractData.leaseEnd)

        doc.setFont(undefined, 'bold')
        doc.text(`Vigencia del Contrato: del ${startDate} al ${endDate}`, 20, yPos)
        doc.setFont(undefined, 'normal')
        yPos += 6
        doc.text(`Inicio del Contrato: ${startDate}`, 20, yPos)
        yPos += 5
        doc.text(`Fin del Contrato: ${endDate}`, 20, yPos)
        yPos += 5
        doc.text(`Estado: ${contractData.active ? 'Activo' : 'Terminado'}`, 20, yPos)
        yPos += 10

        // Línea separadora
        doc.line(20, yPos, 190, yPos)
        yPos += 8

        // Cláusulas
        doc.setFontSize(10)
        doc.setFont(undefined, 'bold')
        doc.text('CLÁUSULAS DEL CONTRATO', 20, yPos)
        doc.setFont(undefined, 'normal')
        yPos += 7

        doc.setFontSize(8)
        const clauses = [
            '1. El inquilino se compromete a pagar la renta mensual especificada en los términos económicos.',
            '2. El depósito de seguridad será retenido durante la vigencia del contrato.',
            '3. Al finalizar el contrato, el depósito será devuelto al inquilino si no hay daños.',
            '4. El inquilino puede solicitar reparaciones de mantenimiento a través del contrato.',
            '5. Ambas partes pueden terminar el contrato anticipadamente mediante la función terminate().',
            '6. Todos los pagos quedan registrados en la blockchain de forma inmutable.',
            '7. Este contrato es ejecutado de forma automática por código en blockchain (Smart Contract).',
        ]

        clauses.forEach(clause => {
            const lines = doc.splitTextToSize(clause, 170)
            lines.forEach(line => {
                if (yPos > 270) {
                    doc.addPage()
                    yPos = 20
                }
                doc.text(line, 20, yPos)
                yPos += 4
            })
            yPos += 2
        })

        yPos += 5

        // Verificación
        doc.setFontSize(9)
        doc.setFont(undefined, 'bold')
        doc.setTextColor(102, 126, 234)
        doc.text('VERIFICACIÓN:', 20, yPos)
        doc.setFont(undefined, 'normal')
        doc.setTextColor(0, 0, 0)
        yPos += 5

        doc.setFontSize(8)
        const verificationText = `Este contrato puede ser verificado en cualquier momento accediendo a la dirección del contrato en un explorador de blockchain compatible con la red ${networkName}. El hash de despliegue garantiza la autenticidad del contrato.`
        const verificationLines = doc.splitTextToSize(verificationText, 170)
        verificationLines.forEach(line => {
            doc.text(line, 20, yPos)
            yPos += 4
        })

        // Footer
        doc.setFontSize(7)
        doc.setTextColor(150, 150, 150)
        doc.text('Documento generado automáticamente - Contrato de Alquiler Blockchain', 105, 285, { align: 'center' })

        // Guardar PDF
        const fileName = `contrato-alquiler-${contractData.address.substring(0, 10)}.pdf`
        doc.save(fileName)

        return fileName
    }

    function generateReceiptPDF(transactionData, contractAddress) {
        const doc = new jsPDF()

        // Título
        doc.setFontSize(18)
        doc.setTextColor(72, 187, 120)
        doc.text('RECIBO DE PAGO DE RENTA', 105, 20, { align: 'center' })

        doc.setFontSize(10)
        doc.setTextColor(100, 100, 100)
        doc.text('Registrado en Blockchain', 105, 28, { align: 'center' })

        // Línea separadora
        doc.setDrawColor(72, 187, 120)
        doc.setLineWidth(0.5)
        doc.line(20, 32, 190, 32)

        let yPos = 45

        doc.setFontSize(10)
        doc.setTextColor(0, 0, 0)
        doc.setFont(undefined, 'bold')
        doc.text('DETALLES DE LA TRANSACCIÓN', 20, yPos)
        doc.setFont(undefined, 'normal')
        yPos += 10

        doc.setFontSize(9)
        doc.text(`Hash de Transacción: ${transactionData.hash}`, 20, yPos)
        yPos += 6
        doc.text(`Fecha: ${new Date().toLocaleString('es-ES')}`, 20, yPos)
        yPos += 6
        doc.text(`Monto: ${transactionData.amount} ETH`, 20, yPos)
        yPos += 6
        doc.text(`De: ${transactionData.from}`, 20, yPos)
        yPos += 6
        doc.text(`Contrato: ${contractAddress}`, 20, yPos)
        yPos += 15

        doc.setFontSize(8)
        doc.setTextColor(100, 100, 100)
        doc.text('Este recibo certifica el pago registrado en blockchain y puede ser verificado', 105, yPos, { align: 'center' })
        yPos += 4
        doc.text('en cualquier explorador de bloques usando el hash de transacción.', 105, yPos, { align: 'center' })

        const fileName = `recibo-${transactionData.hash.substring(0, 10)}.pdf`
        doc.save(fileName)

        return fileName
    }

    return {
        generateContractPDF,
        generateReceiptPDF
    }
}
