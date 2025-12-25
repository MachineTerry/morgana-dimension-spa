/**
 * Performance UI - Interfaz de usuario para control de rendimiento
 */

document.addEventListener('DOMContentLoaded', () => {
    const performanceBtn = document.getElementById('performanceBtn');
    const performancePanel = document.getElementById('performancePanel');
    const performanceStatus = document.getElementById('performanceStatus');
    const radioButtons = document.querySelectorAll('input[name="performance"]');

    // Toggle panel
    performanceBtn.addEventListener('click', () => {
        performancePanel.classList.toggle('hidden');
    });

    // Cerrar panel al hacer click fuera
    document.addEventListener('click', (e) => {
        if (!performanceBtn.contains(e.target) && !performancePanel.contains(e.target)) {
            performancePanel.classList.add('hidden');
        }
    });

    // Cambiar modo de rendimiento
    radioButtons.forEach(radio => {
        radio.addEventListener('change', (e) => {
            const mode = e.target.value;
            window.performanceManager.setPerformanceMode(mode);
            updateStatus();
        });
    });

    // Actualizar status cuando cambie el modo
    window.addEventListener('performanceModeChange', (e) => {
        updateStatus();
        updateButtonIndicator(e.detail.isLowPerformanceMode);
    });

    // Establecer el modo guardado al cargar
    const savedMode = localStorage.getItem('performanceMode') || 'auto';
    const savedRadio = document.querySelector(`input[value="${savedMode}"]`);
    if (savedRadio) {
        savedRadio.checked = true;
    }

    // Actualizar status inicial
    updateStatus();

    function updateStatus() {
        const info = window.performanceManager.getPerformanceMode();

        let statusText = '';
        if (info.isLowPerformanceMode) {
            statusText = '🟢 Modo bajo rendimiento activo';
            if (info.userPreference === 'auto') {
                statusText += ` (Detectado: conexión ${info.connectionSpeed}, dispositivo ${info.deviceCapability})`;
            }
        } else {
            statusText = '🔵 Modo alto rendimiento activo';
            if (info.userPreference === 'auto') {
                statusText += ` (Conexión: ${info.connectionSpeed})`;
            }
        }

        performanceStatus.textContent = statusText;
    }

    function updateButtonIndicator(isLowPerformance) {
        if (isLowPerformance) {
            performanceBtn.classList.add('low-performance-active');
            performanceBtn.textContent = '⚡';
            performanceBtn.title = 'Modo bajo rendimiento activo';
        } else {
            performanceBtn.classList.remove('low-performance-active');
            performanceBtn.textContent = '⚙️';
            performanceBtn.title = 'Modo de rendimiento';
        }
    }

    // Inicializar indicador
    const currentMode = window.performanceManager.getPerformanceMode();
    updateButtonIndicator(currentMode.isLowPerformanceMode);
});
