// 7-Segment rakam haritası
const segmentMap = {
    0: [1, 1, 1, 1, 1, 1, 0], // top, top-right, bottom-right, bottom, bottom-left, top-left, middle
    1: [0, 1, 1, 0, 0, 0, 0],
    2: [1, 1, 0, 1, 1, 0, 1],
    3: [1, 1, 1, 1, 0, 0, 1],
    4: [0, 1, 1, 0, 0, 1, 1],
    5: [1, 0, 1, 1, 0, 1, 1],
    6: [1, 0, 1, 1, 1, 1, 1],
    7: [1, 1, 1, 0, 0, 0, 0],
    8: [1, 1, 1, 1, 1, 1, 1],
    9: [1, 1, 1, 1, 0, 1, 1]
};

// Varsayılan ayarlar
let currentColor = '#FF0000';
let currentScale = 1;
let isFullscreen = false;

// Segment oluşturma
function createSegments(digitElement) {
    digitElement.innerHTML = `
        <div class="segment horizontal top"></div>
        <div class="segment vertical top-right"></div>
        <div class="segment vertical bottom-right"></div>
        <div class="segment horizontal bottom"></div>
        <div class="segment vertical bottom-left"></div>
        <div class="segment vertical top-left"></div>
        <div class="segment horizontal middle"></div>
    `;
}

// Rakam gösterme
function displayDigit(digitElement, number) {
    const segments = digitElement.querySelectorAll('.segment');
    const pattern = segmentMap[number];
    
    segments.forEach((segment, index) => {
        if (pattern[index] === 1) {
            segment.classList.remove('off');
        } else {
            segment.classList.add('off');
        }
    });
}

// Tüm digit elementlerini başlatma
function initializeDigits() {
    const digits = ['hour1', 'hour2', 'min1', 'min2'];
    digits.forEach(id => {
        const element = document.getElementById(id);
        createSegments(element);
    });
}

// Saati güncelleme
function updateClock() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    
    displayDigit(document.getElementById('hour1'), parseInt(hours[0]));
    displayDigit(document.getElementById('hour2'), parseInt(hours[1]));
    displayDigit(document.getElementById('min1'), parseInt(minutes[0]));
    displayDigit(document.getElementById('min2'), parseInt(minutes[1]));
}

// Renk değiştirme
function changeColor(color) {
    currentColor = color;
    document.documentElement.style.setProperty('--primary-color', color);
    
    // Aktif renk butonunu işaretle
    document.querySelectorAll('.color-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Ayarları kaydet
    saveSettings();
}

// Boyut değiştirme
function changeScale(newScale) {
    currentScale = Math.max(0.5, Math.min(2, newScale));
    document.documentElement.style.setProperty('--scale', currentScale);
    saveSettings();
}

// Tam ekran modu
function toggleFullscreen() {
    const container = document.querySelector('.container');
    
    if (!isFullscreen) {
        if (document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen();
        } else if (document.documentElement.webkitRequestFullscreen) {
            document.documentElement.webkitRequestFullscreen();
        }
        container.classList.add('fullscreen');
        isFullscreen = true;
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        }
        container.classList.remove('fullscreen');
        isFullscreen = false;
    }
}

// Ayarları kaydetme
function saveSettings() {
    const settings = {
        color: currentColor,
        scale: currentScale
    };
    localStorage.setItem('clockSettings', JSON.stringify(settings));
}

// Ayarları yükleme
function loadSettings() {
    const saved = localStorage.getItem('clockSettings');
    if (saved) {
        const settings = JSON.parse(saved);
        currentColor = settings.color || '#FF0000';
        currentScale = settings.scale || 1;
        
        document.documentElement.style.setProperty('--primary-color', currentColor);
        document.documentElement.style.setProperty('--scale', currentScale);
        
        // Aktif renk butonunu işaretle
        document.querySelectorAll('.color-btn').forEach(btn => {
            if (btn.dataset.color === currentColor) {
                btn.classList.add('active');
            }
        });
    } else {
        // İlk renk butonunu aktif yap
        document.querySelector('.color-btn').classList.add('active');
    }
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Digit'leri başlat
    initializeDigits();
    
    // Ayarları yükle
    loadSettings();
    
    // İlk saati göster
    updateClock();
    
    // Her saniye güncelle
    setInterval(updateClock, 1000);
    
    // Renk butonları
    document.querySelectorAll('.color-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            changeColor(btn.dataset.color);
        });
    });
    
    // Boyut kontrolleri
    document.getElementById('increaseBtn').addEventListener('click', () => {
        changeScale(currentScale + 0.1);
    });
    
    document.getElementById('decreaseBtn').addEventListener('click', () => {
        changeScale(currentScale - 0.1);
    });
    
    document.getElementById('resetBtn').addEventListener('click', () => {
        changeScale(1);
    });
    
    document.getElementById('fullscreenBtn').addEventListener('click', () => {
        toggleFullscreen();
    });
    
    // Fullscreen çıkış kontrolü
    document.addEventListener('fullscreenchange', () => {
        if (!document.fullscreenElement) {
            isFullscreen = false;
            document.querySelector('.container').classList.remove('fullscreen');
        }
    });
    
    document.addEventListener('webkitfullscreenchange', () => {
        if (!document.webkitFullscreenElement) {
            isFullscreen = false;
            document.querySelector('.container').classList.remove('fullscreen');
        }
    });
});

// Service Worker kaydı
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('service-worker.js')
        .then(registration => {
            console.log('Service Worker registered:', registration);
        })
        .catch(error => {
            console.log('Service Worker registration failed:', error);
        });
}

// PWA yükleme uyarısı
let deferredPrompt;

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    
    // Kullanıcıya bildirim gösterilebilir
    console.log('PWA kurulabilir');
});

window.addEventListener('appinstalled', () => {
    console.log('PWA kuruldu');
    deferredPrompt = null;
});
