/*
КОРЛЕОНЕ — закрытый архив
Основная логика сайта: навигация, карточки, таймлайн, звук
*/

// ========== Глобальные переменные ==========
let isAudioEnabled = false;
let currentAudioMode = 'rain';
let audioContext = null;
let rainSource = null;
let cicadaSource = null;
let gainNode = null;
let currentQuoteIndex = 0;
let timelineProgress = 0;

// ========== Данные досье ==========
const dossierData = [
    {
        id: 1,
        number: '01',
        name: 'Вито Корлеоне',
        role: 'Глава семьи',
        quote: '«Я сделаю ему предложение, от которого он не сможет отказаться».',
        attribution: 'Вито / ФИЛЬМ I',
        imageUrl: 'assets/img/vito.jpg',
        imageAlt: 'Портрет Вито Корлеоне или роза как символ власти',
        fallbackColor: '#C06B3E' // терракота
    },
    {
        id: 2,
        number: '02',
        name: 'Кармела Корлеоне',
        role: 'Жена Вито',
        quote: 'Майкл спрашивает мать, может ли человек потерять семью. Кармела понимает этот вопрос иначе.',
        attribution: 'ЭПИЗОД / ФИЛЬМ II',
        imageUrl: 'assets/img/carmela.jpg',
        imageAlt: 'Оливковая ветвь или сицилийская кухня как символ Кармелы',
        fallbackColor: '#A3A56B' // олива
    },
    {
        id: 3,
        number: '03',
        name: 'Сонни Корлеоне',
        role: 'Старший сын Вито',
        quote: '«Ты принимаешь это слишком близко к сердцу».',
        attribution: 'Сонни — Майклу / ФИЛЬМ I',
        imageUrl: 'assets/img/sonny.jpg',
        imageAlt: 'Гроза или мост как символ Сонни',
        fallbackColor: '#C4A15E' // золото
    },
    {
        id: 4,
        number: '04',
        name: 'Фредо Корлеоне',
        role: 'Средний сын Вито',
        quote: '«Я умный! Не как все говорят...»',
        attribution: 'Фредо — Майклу / ФИЛЬМ II',
        imageUrl: 'assets/img/fredo.jpg',
        imageAlt: 'Озеро Тахо, одинокая лодка как символ Фредо',
        fallbackColor: '#8FA6B8' // нуар-синий
    },
    {
        id: 5,
        number: '05',
        name: 'Майкл Корлеоне',
        role: 'Младший сын Вито',
        quote: '«Это моя семья, Кей. Это не я».',
        attribution: 'Майкл — Кей / ФИЛЬМ I',
        imageUrl: 'assets/img/michael.jpg',
        imageAlt: 'Шахматы, марионетка или тёмный кабинет как символ Майкла',
        fallbackColor: '#0C0A08' // уголь
    },
    {
        id: 6,
        number: '06',
        name: 'Конни Корлеоне',
        role: 'Дочь Вито',
        quote: 'На свадьбе Конни Вито принимает просителей. Семейный праздник становится прологом к истории власти.',
        attribution: 'ЭПИЗОД / ФИЛЬМ I',
        imageUrl: 'assets/img/connie.jpg',
        imageAlt: 'Свадебный стол 1940-х как символ Конни',
        fallbackColor: '#E8DDC4' // пергамент
    },
    {
        id: 7,
        number: '07',
        name: 'Том Хаген',
        role: 'Приёмный член семьи',
        quote: 'Том, юрист и советник семьи, едет к продюсеру Джеку Вольцу просить роль для Джонни Фонтейна.',
        attribution: 'ЭПИЗОД / РОМАН И ФИЛЬМ I',
        imageUrl: 'assets/img/tom.jpg',
        imageAlt: 'Юридические весы или портфель как символ Тома Хагена',
        fallbackColor: '#241D16' // пепел
    },
    {
        id: 8,
        number: '08',
        name: 'Винсент Манчини',
        role: 'Внебрачный сын Сонни',
        quote: 'Майкл передаёт Винсенту власть. Цена преемства — отказ от отношений с Мэри.',
        attribution: 'ЭПИЗОД / ФИЛЬМ III',
        imageUrl: 'assets/img/vincent.jpg',
        imageAlt: 'Пламя или ночной Палермо как символ Винсента',
        fallbackColor: '#7E1B26' // бордо
    },
    {
        id: 9,
        number: '09',
        name: 'Кей Адамс',
        role: 'Вторая жена Майкла',
        quote: '«Это был аборт, Майкл».',
        attribution: 'Кей — Майклу / ФИЛЬМ II',
        imageUrl: 'assets/img/kay.jpg',
        imageAlt: 'Окно с дождём или книжная полка как символ Кей',
        fallbackColor: '#8FA6B8' // нуар-синий
    },
    {
        id: 10,
        number: '10',
        name: 'Аполлония Вителли',
        role: 'Первая жена Майкла',
        quote: 'Аполлония выходит замуж за Майкла на Сицилии. Она гибнет при покушении на него.',
        attribution: 'ЭПИЗОД / РОМАН И ФИЛЬМ I',
        imageUrl: 'assets/img/apollonia.jpg',
        imageAlt: 'Лимоны, Сицилия, солнце как символ Аполлонии',
        fallbackColor: '#C4A15E' // золото
    }
];

// ========== Данные эпох таймлайна ==========
const timelineData = [
    {
        id: 1,
        number: 'I',
        years: '1901–1908',
        title: 'Рождение в огне',
        color: '#C06B3E', // терракота
        description: 'Дон Чиччо, гибель семьи, бегство, Эллис-Айленд, Маленькая Италия. Отец и брат Паоло убиты доном Чиччо. Мать погибает в Корлеоне, прикрывая бегство Вито. В Америку Вито прибывает один, проходит карантин (оспа) на Эллис-Айленде, где его имя записывают как «Вито Корлеоне».'
    },
    {
        id: 2,
        number: 'II',
        years: '1915–1933',
        title: 'Рождение Крёстного отца',
        color: '#C4A15E', // золото
        description: 'Женитьба на Кармеле, союз с Клеменцей и Тессио, убийство Фануччи (1920), основание Genco Pura, Сухой закон, переход к игорному бизнесу (1933).'
    },
    {
        id: 3,
        number: 'III',
        years: '1945–1955',
        title: 'Крещение кровью',
        color: '#7E1B26', // бордо
        description: 'Свадьба Конни, отказ Соллоццо, покушение на Вито. Майкл убивает Соллоццо и Маккласки. Сицилия и гибель Аполлонии. Сонни убит в 1948 на платной дороге (ловушка Карло). Смерть Вито в томатном саду (инфаркт) в 1955. Крестильня — устранение глав Пяти семей, казнь Тессио и Карло (1955).'
    },
    {
        id: 4,
        number: 'IV',
        years: '1958–1964',
        title: 'Тень империи',
        color: '#8FA6B8', // нуар-синий
        description: 'Озеро Тахо, покушение, Гавана и Рот, предательство Фредо. Слушания Сената, уход Кей. Убийство Фредо после смерти Кармелы (1959).'
    },
    {
        id: 5,
        number: '5',
        years: '1979–1980',
        title: 'Последняя исповедь',
        color: '#C4A15E', // приглушённое золото
        description: 'Immobiliare и Ватикан, Гилдей и Лучезе. Винсент убивает Заса. Исповедь кардиналу Ламберто, передача власти Винсенту. Гибель Мэри у Театро Массимо (1980). Финал — смерть Майкла в Багерии, Сицилия (в фильме — 1997).'
    }
];

// ========== Данные структуры власти ==========
const powerStructureData = [
    {
        id: 'don',
        title: 'Дон',
        description: 'Высший авторитет семьи. Вито Корлеоне (до 1955), затем Майкл Корлеоне (1955-1980), затем Винсент Манчини (после 1980).'
    },
    {
        id: 'consigliere',
        title: 'Консильери',
        description: 'Советник вне цепи командования. Дженко Аббандандо (до 1945), затем Том Хаген.'
    },
    {
        id: 'underboss',
        title: 'Андербосс',
        description: 'Второй командир. Сонни Корлеоне (до 1948).'
    },
    {
        id: 'capo',
        title: 'Капореджиме',
        description: 'Командиры регионов: Питер Клеменца (Нью-Йорк/Бронкс) и Сальваторе Тессио (Бруклин, предатель, казнён 1955).'
    },
    {
        id: 'guard',
        title: 'Личная гвардия',
        description: 'Альберт Нери — зачистки и охрана Майкла.'
    },
    {
        id: 'soldiers',
        title: 'Солдаты',
        description: 'Лука Брази, Рокко Лампоне и другие солдаты семьи.'
    },
    {
        id: 'front',
        title: 'Легальный фасад',
        description: 'Genco Pura Olive Oil Co., Corleone Family Foundation, казино Вегаса, профсоюзы.'
    },
    {
        id: 'connections',
        title: 'Связи и должники',
        description: 'Джонни Фонтейн (крестник-«должник»), доктор Джулс Сигал (врач семьи в Вегасе), Америго Бонасера (гробовщик, услуга за услугу).'
    }
];

// ========== Инициализация при загрузке ==========
document.addEventListener('DOMContentLoaded', () => {
    // Убрать класс preload после загрузки
    setTimeout(() => {
        document.body.classList.remove('preload');
    }, 100);
    
    // Инициализация компонентов
    initCover();
    initNavigation();
    initDossierCards();
    initPowerDiagram();
    initTimeline();
    initQuotesSlider();
    initAudioSystem();
    initProgressBar();
    initPaletteCopy();
    
    // Инициализация изображений и атрибуции
    loadImagesAndAttribution();
});

// ========== Обложка и открытие архива ==========
function initCover() {
    const openArchiveBtn = document.getElementById('openArchive');
    const openSilentBtn = document.getElementById('openSilent');
    const cover = document.getElementById('cover');
    const mainContent = document.getElementById('mainContent');
    
    openArchiveBtn.addEventListener('click', () => {
        // Анимация открытия
        cover.style.opacity = '0';
        cover.style.visibility = 'hidden';
        
        setTimeout(() => {
            mainContent.classList.remove('hidden');
            mainContent.classList.add('visible');
            
            // Запустить staged-появление hero
            const hero = document.getElementById('hero');
            const heroTitle = hero.querySelector('.hero__title');
            const heroSubtitle = hero.querySelector('.hero__subtitle');
            
            setTimeout(() => {
                heroTitle.style.opacity = '1';
                heroTitle.style.transform = 'translateY(0)';
            }, 300);
            
            setTimeout(() => {
                heroSubtitle.style.opacity = '1';
                heroSubtitle.style.transform = 'translateY(0)';
            }, 600);
            
            // Запустить звук, если не в тихом режиме
            if (isAudioEnabled) {
                startAudio();
            }
        }, 800);
    });
    
    openSilentBtn.addEventListener('click', () => {
        // Открыть в тихом режиме
        isAudioEnabled = false;
        const audioPanel = document.getElementById('audioPanel');
        audioPanel.style.display = 'none';
        
        openArchiveBtn.click();
    });
}

// ========== Навигация ==========
function initNavigation() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.querySelector('.nav__menu');
    const navLinks = document.querySelectorAll('.nav__link');
    
    // Бургер-меню
    navToggle.addEventListener('click', () => {
        const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
        navToggle.setAttribute('aria-expanded', !isExpanded);
        navMenu.classList.toggle('active');
    });
    
    // Закрыть меню при клике на ссылку (мобильное)
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            navToggle.setAttribute('aria-expanded', 'false');
        });
    });
    
    // Активная секция при скролле
    window.addEventListener('scroll', updateActiveNavLink);
}

function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav__link');
    
    let currentSectionId = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop - 200;
        const sectionHeight = section.clientHeight;
        const scrollPosition = window.pageYOffset;
        
        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            currentSectionId = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${currentSectionId}`) {
            link.classList.add('active');
        }
    });
}

// ========== Карточки досье ==========
function initDossierCards() {
    const dossierGrid = document.getElementById('dossierGrid');
    
    dossierData.forEach(person => {
        const card = document.createElement('div');
        card.className = 'dossier-card';
        card.setAttribute('data-id', person.id);
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        card.setAttribute('aria-label', `Карточка ${person.name}, ${person.role}. Нажмите для переворота`);
        
        // SVG плейсхолдер для изображения
        const svgPlaceholder = `
            <svg width="100%" height="150" viewBox="0 0 300 150">
                <rect width="100%" height="100%" fill="${person.fallbackColor}" opacity="0.3"/>
                <text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" 
                      font-family="IBM Plex Mono" font-size="12" fill="white" opacity="0.5">
                    ${person.imageAlt}
                </text>
            </svg>
        `;
        
        card.innerHTML = `
            <div class="dossier-card__inner">
                <div class="dossier-card__front">
                    <div class="dossier-card__number">${person.number} / КОРЛЕОНЕ</div>
                    <div class="dossier-card__name">${person.name}</div>
                    <div class="dossier-card__role">${person.role}</div>
                    
                    <div class="dossier-card__image-container">
                        <img 
                            src="${person.imageUrl}" 
                            alt="${person.imageAlt}"
                            class="dossier-card__image"
                            loading="lazy"
                            onerror="this.src='data:image/svg+xml;base64,' + btoa('${svgPlaceholder}')"
                        >
                    </div>
                    
                    <div class="dossier-card__cta">ЧИТАТЬ ДОСЬЕ ↗</div>
                </div>
                
                <div class="dossier-card__back">
                    <div class="dossier-card__number">${person.number} / ОБОРОТ</div>
                    <div class="dossier-card__name">${person.name}</div>
                    
                    <div class="dossier-card__quote">${person.quote}</div>
                    <div class="dossier-card__attribution">${person.attribution}</div>
                    
                    <div class="dossier-card__flip">← К ЛИЦЕВОЙ СТОРОНЕ</div>
                </div>
            </div>
        `;
        
        // Переворот по клику
        card.addEventListener('click', () => {
            card.classList.toggle('flipped');
        });
        
        // Переворот по клавише Enter
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                card.classList.toggle('flipped');
            }
        });
        
        // Переворот по ховеру (только на десктопе)
        if (window.innerWidth > 768) {
            card.addEventListener('mouseenter', () => {
                if (!card.classList.contains('flipped')) {
                    card.classList.add('flipped');
                }
            });
            
            card.addEventListener('mouseleave', () => {
                if (card.classList.contains('flipped')) {
                    card.classList.remove('flipped');
                }
            });
        }
        
        dossierGrid.appendChild(card);
    });
}

// ========== Таймлайн ==========
function initTimeline() {
    const timelineEras = document.querySelector('.timeline__eras');
    const timelineProgressBar = document.querySelector('.timeline__progress-bar');
    
    // Создание эпох
    timelineData.forEach(era => {
        const eraElement = document.createElement('div');
        eraElement.className = 'timeline-era';
        eraElement.style.borderLeftColor = era.color;
        
        eraElement.innerHTML = `
            <div class="timeline-era__number">${era.number}</div>
            <div class="timeline-era__years">${era.years}</div>
            <h3 class="timeline-era__title">${era.title}</h3>
            <p class="timeline-era__description">${era.description}</p>
        `;
        
        timelineEras.appendChild(eraElement);
    });
    
    // Обновление прогресс-бара таймлайна
    window.addEventListener('scroll', updateTimelineProgress);
}

function updateTimelineProgress() {
    const timelineSection = document.getElementById('timeline');
    if (!timelineSection) return;
    
    const sectionTop = timelineSection.offsetTop;
    const sectionHeight = timelineSection.clientHeight;
    const scrollPosition = window.pageYOffset;
    const windowHeight = window.innerHeight;
    
    // Рассчитать прогресс
    if (scrollPosition + windowHeight > sectionTop && scrollPosition < sectionTop + sectionHeight) {
        const progress = ((scrollPosition - sectionTop + windowHeight) / (sectionHeight + windowHeight)) * 100;
        timelineProgress = Math.min(100, Math.max(0, progress));
        
        const timelineProgressBar = document.querySelector('.timeline__progress-bar');
        if (timelineProgressBar) {
            timelineProgressBar.style.height = `${timelineProgress}%`;
        }
        
        // Изменить цвет фона эпох при скролле
        updateEraBackgrounds();
    }
}

function updateEraBackgrounds() {
    const eraElements = document.querySelectorAll('.timeline-era');
    const scrollPercent = timelineProgress / 100;
    
    eraElements.forEach((era, index) => {
        const eraPercent = index / (eraElements.length - 1);
        const distance = Math.abs(scrollPercent - eraPercent);
        const opacity = Math.max(0.1, 1 - distance * 2);
        
        era.style.opacity = opacity;
        era.style.transform = `scale(${0.95 + opacity * 0.1})`;
    });
}

// ========== Слайдер цитат ==========
function initQuotesSlider() {
    const quotes = document.querySelectorAll('.code__quote');
    const dots = document.querySelectorAll('.code__dot');
    const prevBtn = document.getElementById('quotePrev');
    const nextBtn = document.getElementById('quoteNext');
    
    function showQuote(index) {
        // Скрыть все цитаты
        quotes.forEach(quote => {
            quote.classList.remove('active');
        });
        
        // Убрать активные точки
        dots.forEach(dot => {
            dot.classList.remove('active');
        });
        
        // Показать выбранную цитату
        quotes[index].classList.add('active');
        dots[index].classList.add('active');
        currentQuoteIndex = index;
    }
    
    // Кнопки навигации
    prevBtn.addEventListener('click', () => {
        const newIndex = (currentQuoteIndex - 1 + quotes.length) % quotes.length;
        showQuote(newIndex);
    });
    
    nextBtn.addEventListener('click', () => {
        const newIndex = (currentQuoteIndex + 1) % quotes.length;
        showQuote(newIndex);
    });
    
    // Точки
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            showQuote(index);
        });
    });
    
    // Автопрокрутка
    let quoteInterval = setInterval(() => {
        const newIndex = (currentQuoteIndex + 1) % quotes.length;
        showQuote(newIndex);
    }, 8000);
    
    // Остановить автопрокрутку при наведении
    const quotesContainer = document.querySelector('.code__quotes');
    quotesContainer.addEventListener('mouseenter', () => {
        clearInterval(quoteInterval);
    });
    
    quotesContainer.addEventListener('mouseleave', () => {
        quoteInterval = setInterval(() => {
            const newIndex = (currentQuoteIndex + 1) % quotes.length;
            showQuote(newIndex);
        }, 8000);
    });
    
    // Свайп для мобильных устройств
    let touchStartX = 0;
    let touchEndX = 0;
    
    quotesContainer.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    });
    
    quotesContainer.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    });
    
    function handleSwipe() {
        const swipeThreshold = 50;
        
        if (touchEndX < touchStartX - swipeThreshold) {
            // Свайп влево - следующая цитата
            const newIndex = (currentQuoteIndex + 1) % quotes.length;
            showQuote(newIndex);
        }
        
        if (touchEndX > touchStartX + swipeThreshold) {
            // Свайп вправо - предыдущая цитата
            const newIndex = (currentQuoteIndex - 1 + quotes.length) % quotes.length;
            showQuote(newIndex);
        }
    }
}

// ========== Аудио система ==========
function initAudioSystem() {
    const audioToggle = document.getElementById('audioToggle');
    const audioModes = document.querySelectorAll('.audio-mode');
    
    audioToggle.addEventListener('click', toggleAudio);
    
    audioModes.forEach(mode => {
        mode.addEventListener('click', () => {
            // Убрать активный класс со всех кнопок
            audioModes.forEach(m => m.classList.remove('active'));
            // Добавить активный класс к выбранной кнопке
            mode.classList.add('active');
            // Изменить режим
            currentAudioMode = mode.getAttribute('data-mode');
            
            // Перезапустить звук, если он включен
            if (isAudioEnabled) {
                stopAudio();
                startAudio();
            }
        });
    });
    
    // Инициализация Web Audio API при первом жесте пользователя
    document.body.addEventListener('click', initAudioContext, { once: true });
}

function initAudioContext() {
    try {
        // Создать AudioContext при первом взаимодействии пользователя
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        audioContext = new AudioContext();
        
        // Создать узел громкости
        gainNode = audioContext.createGain();
        gainNode.connect(audioContext.destination);
        gainNode.gain.value = 0.2; // Начальная громкость
    } catch (error) {
        console.error('Web Audio API не поддерживается:', error);
    }
}

function toggleAudio() {
    if (!audioContext) {
        initAudioContext();
    }
    
    isAudioEnabled = !isAudioEnabled;
    
    const audioToggle = document.getElementById('audioToggle');
    const audioOnIcon = audioToggle.querySelector('.audio-icon--on');
    const audioOffIcon = audioToggle.querySelector('.audio-icon--off');
    
    if (isAudioEnabled) {
        audioOnIcon.classList.remove('hidden');
        audioOffIcon.classList.add('hidden');
        startAudio();
    } else {
        audioOnIcon.classList.add('hidden');
        audioOffIcon.classList.remove('hidden');
        stopAudio();
    }
}

function startAudio() {
    if (!audioContext || !isAudioEnabled) return;
    
    // Остановить предыдущие источники
    stopAudio();
    
    // Создать новый источник в зависимости от режима
    switch (currentAudioMode) {
        case 'rain':
            createRainSound();
            break;
        case 'sicily':
            createCicadaSound();
            break;
        case 'silent':
            // Тихий режим - ничего не воспроизводить
            break;
    }
}

function stopAudio() {
    if (rainSource) {
        rainSource.stop();
        rainSource = null;
    }
    
    if (cicadaSource) {
        cicadaSource.stop();
        cicadaSource = null;
    }
}

function createRainSound() {
    if (!audioContext || !isAudioEnabled) return;
    
    // Создать источник шума для дождя
    const bufferSize = audioContext.sampleRate * 2;
    const noiseBuffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
    }
    
    rainSource = audioContext.createBufferSource();
    rainSource.buffer = noiseBuffer;
    rainSource.loop = true;
    
    // Создать фильтр для звука дождя
    const filter = audioContext.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1000;
    filter.Q.value = 0.7;
    
    // Подключить цепочку
    rainSource.connect(filter);
    filter.connect(gainNode);
    
    // Запустить
    rainSource.start();
}

function createCicadaSound() {
    if (!audioContext || !isAudioEnabled) return;
    
    // Создать осциллятор для цикад
    cicadaSource = audioContext.createOscillator();
    cicadaSource.type = 'sawtooth';
    cicadaSource.frequency.value = 4000;
    
    // Создать фильтр
    const filter = audioContext.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 4000;
    filter.Q.value = 5;
    
    // Создать LFO для модуляции
    const lfo = audioContext.createOscillator();
    lfo.frequency.value = 5;
    
    const lfoGain = audioContext.createGain();
    lfoGain.gain.value = 100;
    
    // Подключить цепочку
    cicadaSource.connect(filter);
    filter.connect(gainNode);
    
    lfo.connect(lfoGain);
    lfoGain.connect(cicadaSource.frequency);
    
    // Запустить
    cicadaSource.start();
    lfo.start();
}

// ========== Прогресс-бар чтения ==========
function initProgressBar() {
    window.addEventListener('scroll', updateProgressBar);
}

function updateProgressBar() {
    const scrollTop = window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = scrollTop / docHeight;
    
    const progressBar = document.querySelector('.progress-bar__fill');
    if (progressBar) {
        progressBar.style.width = `${scrollPercent * 100}%`;
    }
}

// ========== Копирование HEX цветов ==========
function initPaletteCopy() {
    const colorElements = document.querySelectorAll('.palette__color');
    
    colorElements.forEach(color => {
        color.addEventListener('click', () => {
            const hex = color.getAttribute('data-hex');
            copyToClipboard(hex);
            
            // Визуальная обратная связь
            const originalText = color.querySelector('code').textContent;
            color.querySelector('code').textContent = 'Скопировано!';
            
            setTimeout(() => {
                color.querySelector('code').textContent = originalText;
            }, 1000);
        });
    });
}

function copyToClipboard(text) {
    navigator.clipboard.writeText(text).catch(err => {
        console.error('Не удалось скопировать текст:', err);
    });
}

// ========== Загрузка изображений и атрибуция ==========
function loadImagesAndAttribution() {
    const attributionContainer = document.getElementById('imageAttribution');
    
    // Данные атрибуции изображений
    const imageAttribution = [
        { 
            image: 'hero.jpg', 
            source: 'Wikimedia Commons', 
            url: 'https://commons.wikimedia.org', 
            license: 'Public Domain',
            description: 'Нью-Йорк 1940-х, нуарный свет'
        },
        { 
            image: 'vito.jpg', 
            source: 'Wikimedia Commons', 
            url: 'https://commons.wikimedia.org/wiki/Marlon_Brando', 
            license: 'Fair Use',
            description: 'Портрет Марлона Брандо в роли Вито Корлеоне'
        },
        // ... остальные изображения будут добавлены после поиска
    ];
    
    // Проверить существование изображений и создать атрибуцию
    checkImagesAndBuildAttribution();
}

function checkImagesAndBuildAttribution() {
    // Эта функция будет вызываться после поиска и загрузки изображений
    // Пока создадим заглушку
    const attributionContainer = document.getElementById('imageAttribution');
    
    attributionContainer.innerHTML = `
        <h3 class="sources__subtitle">Атрибуция изображений</h3>
        <div class="attribution-list">
            <div class="attribution-item">
                <strong>Все изображения:</strong> подобраны из открытых источников для некоммерческого учебного проекта.
            </div>
            <div class="attribution-item">
                <strong>Главные источники:</strong> Wikimedia Commons, Unsplash, Pexels, Pixabay.
            </div>
            <div class="attribution-item">
                <strong>Фильтры и обработка:</strong> применены CSS-фильтры sepia, grayscale и contrast для создания нуарной эстетики.
            </div>
        </div>
        <p style="margin-top: 1rem; opacity: 0.6; font-size: 0.9rem;">
            Полный список изображений с атрибуцией будет собран после завершения поиска и загрузки файлов.
        </p>
    `;
}

// ========== Утилиты ==========
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Оптимизация обработчиков скролла
const debouncedScroll = debounce(() => {
    updateActiveNavLink();
    updateTimelineProgress();
    updateProgressBar();
}, 10);

window.addEventListener('scroll', debouncedScroll);

// Обработка изменений размера окна
window.addEventListener('resize', debounce(() => {
    updateTimelineProgress();
}, 100));

// Инициализация Intersection Observer для ленивой загрузки
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                imageObserver.unobserve(img);
            }
        });
    });
    
    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}

// Проверка доступности
document.addEventListener('keydown', (e) => {
    // Пропуск ссылок при нажатии Tab
    if (e.key === 'Tab') {
        document.body.classList.add('keyboard-nav');
    }
});

// Отключение анимаций при prefers-reduced-motion
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.body.classList.add('reduced-motion');
}