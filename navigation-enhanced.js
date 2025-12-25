// Variables globales de música
let audioElement = null;
let isMusicPlaying = false;

// Mapeo de imágenes de fondo para cada zona
const zoneBackgrounds = {
    0: 'img/yokohama.webp',           // Ciudad
    1: 'img/residencial.webp',        // Residencial
    2: 'img/antinatura.jpg',          // Antinatura
    3: 'img/zonaprotegida.jpg',       // Zona Protegida
    4: 'img/edificio.webp',           // Infraestructura
    5: 'img/morgana.jpg',             // Frontera del Tártaro
    tartaro: 'img/tartaro-abismo.webp' // El Tártaro - Abismo
};

// Función para cargar una zona con imagen de fondo
async function loadZone(zoneIndex) {
    console.log('🎯 loadZone llamada con:', zoneIndex);

    const cubeView = document.getElementById('cube-view');
    const zoneView = document.getElementById('zone-view');

    // Obtener datos de la zona
    const zone = zonesData[zoneIndex];
    if (!zone) {
        console.error('❌ Zona no encontrada:', zoneIndex);
        return;
    }

    console.log('✅ Zona encontrada:', zone.name);

    // Limpiar vista de zona
    zoneView.innerHTML = '';

    // Establecer atributo data-zone para estilos específicos
    zoneView.setAttribute('data-zone', zoneIndex);

    // Crear fondo de imagen
    const background = document.createElement('div');
    background.className = 'zone-background';

    // Lazy load de imagen si es necesario
    const imagePath = zoneBackgrounds[zoneIndex];
    if (!preloadedImages.has(imagePath)) {
        // Mostrar placeholder mientras carga
        background.style.backgroundColor = 'rgba(13, 27, 42, 0.95)';
        background.innerHTML = '<div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); color: #56C1D3; font-size: 20px;">Cargando...</div>';

        // Cargar imagen bajo demanda
        try {
            await loadImageOnDemand(imagePath, zoneIndex);
            background.innerHTML = ''; // Limpiar placeholder
        } catch (err) {
            console.error('Error cargando imagen:', err);
        }
    }

    background.style.backgroundImage = `url('${imagePath}')`;
    zoneView.appendChild(background);
    
    // Crear overlay de color (los estilos están en styles-enhanced.css)
    const overlay = document.createElement('div');
    overlay.className = 'zone-overlay';
    zoneView.appendChild(overlay);
    
    // Crear contenedor de contenido
    const content = document.createElement('div');
    content.id = 'zone-content';
    
    // Envolver el HTML en un div para aplicar estilos
    const wrapper = document.createElement('div');
    wrapper.innerHTML = zone.html;
    content.appendChild(wrapper);
    
    zoneView.appendChild(content);
    
    // Crear botón de regreso
    const backButton = document.createElement('button');
    backButton.className = 'back-to-cube-btn';
    backButton.innerHTML = '← Volver al Hipercubo';
    backButton.onclick = backToCube;
    zoneView.appendChild(backButton);
    
    // Transición suave
    cubeView.style.display = 'none';
    cubeView.style.visibility = 'hidden';
    
    zoneView.style.display = 'block';
    zoneView.style.visibility = 'visible';
    
    // Trigger animations
    setTimeout(() => {
        zoneView.classList.add('active');
    }, 50);
    
    // Scroll al inicio
    window.scrollTo(0, 0);
    
    console.log('✅ Zona cargada exitosamente');
}

// Función para volver al cubo
function backToCube() {
    const cubeView = document.getElementById('cube-view');
    const zoneView = document.getElementById('zone-view');
    
    console.log('🔙 Volviendo al cubo...');
    
    // Remover clase active
    zoneView.classList.remove('active');
    
    // Esperar animación y cambiar
    setTimeout(() => {
        zoneView.style.display = 'none';
        zoneView.style.visibility = 'hidden';
        
        cubeView.style.display = 'block';
        cubeView.style.visibility = 'visible';
        
        // Scroll al inicio
        window.scrollTo(0, 0);
    }, 300);
}

// Función de música
function toggleMusic() {
    const btn = document.getElementById('musicBtn');
    
    if (!audioElement) {
        audioElement = document.createElement('audio');
        audioElement.loop = true;
        audioElement.volume = 0.8;
        
        const source = document.createElement('source');
        source.src = 'daniel.mp3';
        source.type = 'audio/mpeg';
        audioElement.appendChild(source);
        document.body.appendChild(audioElement);
        
        console.log('🎵 Audio element creado');
    }
    
    if (isMusicPlaying) {
        audioElement.pause();
        btn.textContent = '🔇';
        isMusicPlaying = false;
        console.log('🔇 Música pausada');
    } else {
        audioElement.play()
            .then(() => {
                btn.textContent = '🔊';
                isMusicPlaying = true;
                console.log('🔊 Música reproduciéndose');
            })
            .catch(err => {
                console.error('❌ Error reproduciendo música:', err);
            });
    }
}

// Cache de imágenes precargadas
const preloadedImages = new Set();

// Función para precargar imágenes de fondo (solo en modo alto rendimiento)
function preloadBackgrounds() {
    const imageSettings = window.performanceManager?.getImageSettings() || { preloadAll: false };

    // Si está en modo bajo rendimiento, no precargar todas las imágenes
    if (!imageSettings.preloadAll) {
        console.log('⚡ Modo optimizado: Lazy loading de imágenes habilitado');
        return;
    }

    console.log('📸 Precargando imágenes de fondo...');
    Object.entries(zoneBackgrounds).forEach(([zone, imagePath]) => {
        preloadImage(imagePath, zone);
    });
}

// Función para precargar una imagen individual
function preloadImage(imagePath, zone) {
    if (preloadedImages.has(imagePath)) {
        return; // Ya precargada
    }

    const img = new Image();
    img.src = imagePath;
    img.onload = () => {
        preloadedImages.add(imagePath);
        console.log(`✅ Imagen cargada [${zone}]:`, imagePath);
    };
    img.onerror = () => console.error(`❌ Error cargando [${zone}]:`, imagePath);
}

// Función para cargar imagen bajo demanda (lazy loading)
function loadImageOnDemand(imagePath, zone) {
    return new Promise((resolve, reject) => {
        if (preloadedImages.has(imagePath)) {
            resolve();
            return;
        }

        const img = new Image();
        img.onload = () => {
            preloadedImages.add(imagePath);
            console.log(`✅ Imagen lazy-loaded [${zone}]:`, imagePath);
            resolve();
        };
        img.onerror = () => {
            console.error(`❌ Error lazy-loading [${zone}]:`, imagePath);
            reject();
        };
        img.src = imagePath;
    });
}

// EXPORTAR FUNCIONES A WINDOW (CRÍTICO)
window.loadZone = loadZone;
window.backToCube = backToCube;
window.toggleMusic = toggleMusic;
window.preloadImage = preloadImage;

// Precargar imágenes al cargar la página (solo si no es bajo rendimiento)
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        // Esperar a que performanceManager esté listo
        setTimeout(preloadBackgrounds, 100);
    });
} else {
    setTimeout(preloadBackgrounds, 100);
}

// Escuchar cambios de modo de rendimiento
window.addEventListener('performanceModeChange', (e) => {
    console.log('🔄 Modo de rendimiento cambiado:', e.detail);
    // Si cambia a alto rendimiento, precargar imágenes
    if (!e.detail.isLowPerformanceMode && preloadedImages.size === 0) {
        preloadBackgrounds();
    }
});

// Debug: Verificar que todo está disponible
console.log('🚀 Navigation enhanced cargado');
console.log('📋 Funciones disponibles:', {
    loadZone: typeof window.loadZone,
    backToCube: typeof window.backToCube,
    toggleMusic: typeof window.toggleMusic,
    zonesData: typeof zonesData
});
console.log('🖼️ Imágenes configuradas:', zoneBackgrounds);
