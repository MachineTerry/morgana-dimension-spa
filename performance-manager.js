/**
 * Performance Manager - Detecta y optimiza el rendimiento según capacidad del dispositivo
 */

class PerformanceManager {
    constructor() {
        this.isLowPerformanceMode = false;
        this.connectionSpeed = 'fast';
        this.deviceCapability = 'high';
        this.userPreference = localStorage.getItem('performanceMode') || 'auto';

        this.init();
    }

    init() {
        this.detectDeviceCapability();
        this.detectConnection();
        this.applyPerformanceSettings();
        this.setupEventListeners();
    }

    detectDeviceCapability() {
        // Detectar capacidad del dispositivo
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');

        // Factores de bajo rendimiento
        const lowPerformanceIndicators = [
            // Hardware limitado
            navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2,
            // Sin WebGL
            !gl,
            // Memoria limitada (si está disponible)
            navigator.deviceMemory && navigator.deviceMemory <= 2,
            // Conexión lenta
            this.connectionSpeed === 'slow',
            // Modo de ahorro de batería (si está disponible)
            navigator.getBattery && this.checkBatterySaver()
        ];

        const lowPerformanceCount = lowPerformanceIndicators.filter(Boolean).length;

        if (lowPerformanceCount >= 2) {
            this.deviceCapability = 'low';
        } else if (lowPerformanceCount === 1) {
            this.deviceCapability = 'medium';
        }

        // Limpiar
        if (gl) {
            gl.getExtension('WEBGL_lose_context')?.loseContext();
        }
    }

    async checkBatterySaver() {
        if (!navigator.getBattery) return false;
        try {
            const battery = await navigator.getBattery();
            return !battery.charging && battery.level < 0.2;
        } catch {
            return false;
        }
    }

    detectConnection() {
        if (!navigator.connection) {
            this.connectionSpeed = 'unknown';
            return;
        }

        const connection = navigator.connection;
        const effectiveType = connection.effectiveType;
        const downlink = connection.downlink; // Mbps

        // Clasificar conexión
        if (effectiveType === 'slow-2g' || effectiveType === '2g' || downlink < 0.5) {
            this.connectionSpeed = 'slow';
        } else if (effectiveType === '3g' || downlink < 1.5) {
            this.connectionSpeed = 'medium';
        } else {
            this.connectionSpeed = 'fast';
        }

        // Escuchar cambios de conexión
        connection.addEventListener('change', () => {
            this.detectConnection();
            this.applyPerformanceSettings();
        });
    }

    applyPerformanceSettings() {
        // Determinar si usar modo bajo rendimiento
        if (this.userPreference === 'low') {
            this.isLowPerformanceMode = true;
        } else if (this.userPreference === 'high') {
            this.isLowPerformanceMode = false;
        } else { // auto
            this.isLowPerformanceMode =
                this.deviceCapability === 'low' ||
                this.connectionSpeed === 'slow';
        }

        // Aplicar clase al body
        document.body.classList.toggle('low-performance', this.isLowPerformanceMode);

        // Disparar evento para que otros componentes se enteren
        window.dispatchEvent(new CustomEvent('performanceModeChange', {
            detail: {
                isLowPerformanceMode: this.isLowPerformanceMode,
                connectionSpeed: this.connectionSpeed,
                deviceCapability: this.deviceCapability
            }
        }));

        console.log('Performance Mode:', {
            mode: this.isLowPerformanceMode ? 'LOW' : 'HIGH',
            connection: this.connectionSpeed,
            device: this.deviceCapability,
            preference: this.userPreference
        });
    }

    setupEventListeners() {
        // Listener para cambios manuales del usuario
        window.addEventListener('performancePreferenceChange', (e) => {
            this.userPreference = e.detail.preference;
            localStorage.setItem('performanceMode', this.userPreference);
            this.applyPerformanceSettings();
        });
    }

    // API pública
    setPerformanceMode(mode) {
        if (!['auto', 'low', 'high'].includes(mode)) {
            console.error('Invalid performance mode:', mode);
            return;
        }

        this.userPreference = mode;
        localStorage.setItem('performanceMode', mode);
        this.applyPerformanceSettings();
    }

    getPerformanceMode() {
        return {
            isLowPerformanceMode: this.isLowPerformanceMode,
            connectionSpeed: this.connectionSpeed,
            deviceCapability: this.deviceCapability,
            userPreference: this.userPreference
        };
    }

    // Configuraciones específicas para diferentes componentes
    get3DSettings() {
        if (this.isLowPerformanceMode) {
            return {
                antialias: false,
                pixelRatio: Math.min(window.devicePixelRatio, 1),
                particleCount: 50, // reducido de 300
                targetFPS: 30,
                enableFog: false,
                enableShadows: false,
                idleFPS: 15 // FPS cuando no hay interacción
            };
        } else {
            return {
                antialias: true,
                pixelRatio: window.devicePixelRatio,
                particleCount: 300,
                targetFPS: 60,
                enableFog: true,
                enableShadows: true,
                idleFPS: 30
            };
        }
    }

    getImageSettings() {
        if (this.isLowPerformanceMode) {
            return {
                lazyLoad: true,
                preloadAll: false,
                quality: 'low',
                maxWidth: 1280
            };
        } else {
            return {
                lazyLoad: true,
                preloadAll: false, // mejorado para todos
                quality: 'high',
                maxWidth: 1920
            };
        }
    }

    getCSSSettings() {
        if (this.isLowPerformanceMode) {
            return {
                enableBlur: false,
                enableShadows: false,
                enableTransitions: false,
                enableAnimations: false
            };
        } else {
            return {
                enableBlur: true,
                enableShadows: true,
                enableTransitions: true,
                enableAnimations: true
            };
        }
    }
}

// Instancia global
window.performanceManager = new PerformanceManager();
