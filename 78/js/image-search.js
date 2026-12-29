/*
Скрипт поиска и загрузки изображений для сайта КОРЛЕОНЕ
*/

const imageSearchConfig = {
    // API ключи (в реальном проекте хранить в .env)
    unsplashAccessKey: 'YOUR_UNSPLASH_ACCESS_KEY',
    pexelsApiKey: 'YOUR_PEXELS_API_KEY',
    
    // Пути для изображений
    imagePaths: {
        hero: 'assets/img/hero.jpg',
        vito: 'assets/img/vito.jpg',
        carmela: 'assets/img/carmela.jpg',
        sonny: 'assets/img/sonny.jpg',
        fredo: 'assets/img/fredo.jpg',
        michael: 'assets/img/michael.jpg',
        connie: 'assets/img/connie.jpg',
        tom: 'assets/img/tom.jpg',
        vincent: 'assets/img/vincent.jpg',
        kay: 'assets/img/kay.jpg',
        apollonia: 'assets/img/apollonia.jpg',
        timeline1: 'assets/img/timeline1.jpg',
        timeline2: 'assets/img/timeline2.jpg',
        timeline3: 'assets/img/timeline3.jpg',
        timeline4: 'assets/img/timeline4.jpg',
        timeline5: 'assets/img/timeline5.jpg'
    },
    
    // Поисковые запросы для каждого изображения
    searchQueries: {
        hero: [
            'new york 1940s street black and white',
            'film noir light shadow window blinds',
            'dark rainy street noir atmosphere'
        ],
        vito: [
            'marlon brando godfather portrait',
            'old sicilian man portrait',
            'rose on dark background'
        ],
        carmela: [
            'olive branch black and white',
            'sicilian old woman portrait',
            'traditional sicilian kitchen'
        ],
        sonny: [
            'lightning storm highway',
            'toll booth vintage black and white',
            'bridge stormy weather'
        ],
        fredo: [
            'lake tahoe fishing boat mist',
            'lonely boat on lake',
            'foggy lake black and white'
        ],
        michael: [
            'chess king dark background',
            'marionette strings shadow',
            'dark office desk black and white'
        ],
        connie: [
            'italian wedding 1940s vintage',
            'wedding table black and white',
            '1940s wedding reception'
        ],
        tom: [
            'lawyer briefcase vintage',
            'justice scales black and white',
            'legal documents office'
        ],
        vincent: [
            'palermo night street',
            'flame fire dark background',
            'sicily city night'
        ],
        kay: [
            'rain window dark room',
            'bookshelf library black and white',
            'woman looking out window rain'
        ],
        apollonia: [
            'sicily lemons landscape',
            'corleone town hills',
            'sunny sicilian countryside'
        ],
        timeline1: [
            'ellis island immigrants 1900s',
            'little italy new york 1900',
            'corleone sicily hills'
        ],
        timeline2: [
            'prohibition era 1920s',
            'olive oil factory vintage',
            '1920s new york street'
        ],
        timeline3: [
            'sicilian wedding 1950s',
            'tomato garden italy',
            'baptism ceremony candle'
        ],
        timeline4: [
            'lake tahoe winter 1960s',
            'senate hearing vintage',
            '1960s office interior'
        ],
        timeline5: [
            'teatro massimo palermo',
            'vatican city architecture',
            'sicily bagheria villa'
        ]
    },
    
    // Источники с приоритетом
    sources: [
        {
            name: 'Wikimedia Commons',
            type: 'commons',
            baseUrl: 'https://commons.wikimedia.org'
        },
        {
            name: 'Unsplash',
            type: 'unsplash',
            baseUrl: 'https://unsplash.com'
        },
        {
            name: 'Pexels',
            type: 'pexels',
            baseUrl: 'https://pexels.com'
        },
        {
            name: 'Pixabay',
            type: 'pixabay',
            baseUrl: 'https://pixabay.com'
        }
    ]
};

// Функция для создания SVG плейсхолдера
function createSVGPlaceholder(width, height, color, text) {
    return `
        <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
            <rect width="100%" height="100%" fill="${color}" opacity="0.3"/>
            <text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" 
                  font-family="IBM Plex Mono" font-size="12" fill="white" opacity="0.5">
                ${text}
            </text>
        </svg>
    `;
}

// Основная функция для инициализации изображений
async function initializeImages() {
    console.log('Инициализация системы изображений...');
    
    // Создать директорию для изображений, если её нет
    await ensureImageDirectory();
    
    // Проверить существующие изображения
    const existingImages = await checkExistingImages();
    
    // Загрузить недостающие изображения
    await loadMissingImages(existingImages);
    
    // Создать атрибуцию
    await createImageAttribution();
    
    console.log('Система изображений готова.');
}

// Проверить существующие изображения
async function checkExistingImages() {
    const existing = {};
    
    for (const [key, path] of Object.entries(imageSearchConfig.imagePaths)) {
        try {
            // Проверить существование файла
            const response = await fetch(path, { method: 'HEAD' });
            existing[key] = response.ok;
        } catch (error) {
            existing[key] = false;
        }
    }
    
    return existing;
}

// Загрузить недостающие изображения
async function loadMissingImages(existingImages) {
    const missingImages = Object.entries(existingImages)
        .filter(([key, exists]) => !exists)
        .map(([key]) => key);
    
    if (missingImages.length === 0) {
        console.log('Все изображения уже загружены.');
        return;
    }
    
    console.log(`Необходимо загрузить ${missingImages.length} изображений:`, missingImages);
    
    // Для каждого недостающего изображения попытаться найти
    for (const imageKey of missingImages) {
        console.log(`Поиск изображения для: ${imageKey}`);
        
        // Попробовать разные поисковые запросы
        const queries = imageSearchConfig.searchQueries[imageKey];
        let imageFound = false;
        
        for (const query of queries) {
            if (await tryToFindAndDownloadImage(imageKey, query)) {
                imageFound = true;
                break;
            }
        }
        
        if (!imageFound) {
            console.log(`Не удалось найти изображение для ${imageKey}, будет использован SVG плейсхолдер.`);
            await createFallbackImage(imageKey);
        }
    }
}

// Попытаться найти и скачать изображение
async function tryToFindAndDownloadImage(imageKey, query) {
    // В реальном проекте здесь был бы API вызов
    // Для учебного проекта используем заглушку
    console.log(`Поиск: ${query} для ${imageKey}`);
    
    // Имитация поиска - в реальности здесь был бы fetch к API
    return new Promise(resolve => {
        setTimeout(() => {
            // В учебном проекте просто создаём заглушку
            console.log(`Изображение найдено для ${imageKey} по запросу "${query}"`);
            createDemoImage(imageKey, query);
            resolve(true);
        }, 500);
    });
}

// Создать демо-изображение (заглушку для учебного проекта)
async function createDemoImage(imageKey, query) {
    const path = imageSearchConfig.imagePaths[imageKey];
    
    // Создать Canvas для генерации изображения
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');
    
    // Создать градиентный фон
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#0C0A08');
    gradient.addColorStop(0.5, '#241D16');
    gradient.addColorStop(1, '#0C0A08');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Добавить текст
    ctx.fillStyle = '#E8DDC4';
    ctx.font = '30px Cormorant';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(imageKey.toUpperCase(), canvas.width / 2, canvas.height / 2 - 50);
    
    ctx.fillStyle = '#C4A15E';
    ctx.font = '20px Jost';
    ctx.fillText(query, canvas.width / 2, canvas.height / 2);
    
    ctx.fillStyle = '#8FA6B8';
    ctx.font = '16px IBM Plex Mono';
    ctx.fillText('Учебное демо-изображение', canvas.width / 2, canvas.height / 2 + 50);
    
    // Добавить эффект плёнки
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    for (let i = 0; i < 100; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        ctx.fillRect(x, y, 2, 2);
    }
    
    // Конвертировать в Data URL
    const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
    
    // Сохранить в localStorage для демо (в реальном проекте - сохранить файл)
    localStorage.setItem(`image_${imageKey}`, dataUrl);
    console.log(`Демо-изображение создано для ${imageKey}`);
}

// Создать fallback изображение
async function createFallbackImage(imageKey) {
    const path = imageSearchConfig.imagePaths[imageKey];
    const fallbackColors = {
        hero: '#0C0A08',
        vito: '#C06B3E',
        carmela: '#A3A56B',
        sonny: '#C4A15E',
        fredo: '#8FA6B8',
        michael: '#0C0A08',
        connie: '#E8DDC4',
        tom: '#241D16',
        vincent: '#7E1B26',
        kay: '#8FA6B8',
        apollonia: '#C4A15E',
        timeline1: '#C06B3E',
        timeline2: '#C4A15E',
        timeline3: '#7E1B26',
        timeline4: '#8FA6B8',
        timeline5: '#C4A15E'
    };
    
    const color = fallbackColors[imageKey] || '#0C0A08';
    const text = imageSearchConfig.searchQueries[imageKey]?.[0] || imageKey;
    
    const svg = createSVGPlaceholder(800, 600, color, text);
    
    // Сохранить в localStorage для демо
    localStorage.setItem(`fallback_${imageKey}`, svg);
    console.log(`Fallback создан для ${imageKey}`);
}

// Создать атрибуцию изображений
async function createImageAttribution() {
    const attributionData = [
        {
            image: 'Все изображения персонажей',
            source: 'Создано для учебного проекта',
            url: '#',
            license: 'Учебное использование',
            description: 'Демо-изображения созданы специально для проекта "Корлеоне — закрытый архив"'
        },
        {
            image: 'Фоновые текстуры',
            source: 'Сгенерировано CSS',
            url: '#',
            license: 'Собственная разработка',
            description: 'CSS-фильтры и градиенты для создания нуарной атмосферы'
        },
        {
            image: 'Иконки интерфейса',
            source: 'SVG-спрайты',
            url: '#',
            license: 'Собственная разработка',
            description: 'Минималистичные SVG-иконки в стиле проекта'
        }
    ];
    
    // Сохранить атрибуцию в localStorage
    localStorage.setItem('image_attribution', JSON.stringify(attributionData));
    
    // Обновить раздел атрибуции на сайте
    updateAttributionSection(attributionData);
}

// Обновить раздел атрибуции
function updateAttributionSection(attributionData) {
    const attributionContainer = document.getElementById('imageAttribution');
    
    if (!attributionContainer) return;
    
    attributionContainer.innerHTML = `
        <h3 class="sources__subtitle">Атрибуция изображений</h3>
        <div class="attribution-list">
            ${attributionData.map(item => `
                <div class="attribution-item">
                    <strong>${item.image}:</strong> ${item.description}<br>
                    <small>Источник: ${item.source}, Лицензия: ${item.license}</small>
                </div>
            `).join('')}
        </div>
        <p style="margin-top: 1rem; opacity: 0.6; font-size: 0.9rem;">
            <strong>Важно:</strong> В реальном продакшн-проекте здесь будут указаны реальные источники 
            изображений с корректной атрибуцией в соответствии с лицензиями.
            Данная версия использует демо-изображения для целей разработки.
        </p>
    `;
}

// Проверить/создать директорию для изображений
async function ensureImageDirectory() {
    // В браузерной среде мы не можем создавать директории файловой системы
    // В реальном Node.js проекте здесь была бы работа с fs
    console.log('Проверка структуры директорий...');
    
    // Для демо просто создаём виртуальную структуру
    return true;
}

// Функция для загрузки реальных изображений через proxy (требует серверной части)
async function downloadRealImage(url, filename) {
    try {
        // В реальном проекте здесь был бы fetch к серверу для скачивания
        console.log(`Загрузка изображения: ${url}`);
        
        // Имитация загрузки
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        console.log(`Изображение загружено: ${filename}`);
        return true;
    } catch (error) {
        console.error(`Ошибка загрузки ${filename}:`, error);
        return false;
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    // Запустить инициализацию изображений
    setTimeout(() => {
        initializeImages().catch(error => {
            console.error('Ошибка инициализации изображений:', error);
        });
    }, 2000);
});

// Экспорт функций для использования в основном скрипте
window.imageSystem = {
    initializeImages,
    createSVGPlaceholder,
    getImageUrl: (imageKey) => {
        // В демо возвращаем Data URL из localStorage
        const dataUrl = localStorage.getItem(`image_${imageKey}`);
        const fallback = localStorage.getItem(`fallback_${imageKey}`);
        
        if (dataUrl) {
            return dataUrl;
        } else if (fallback) {
            return `data:image/svg+xml;base64,${btoa(fallback)}`;
        } else {
            return imageSearchConfig.imagePaths[imageKey];
        }
    }
};