// =========================================
// 1. КОНФІГУРАЦІЯ ТА ДАНІ
// =========================================
let currentBookingSpace = ""; 
const priceList = {
    'IT-Хаб "Нейрон"': 350,
    'Creative Space (Переговорка)': 400,
    'Гараж 2.0 (Економ)': 150,
    'Lounge Zone "Sky"': 250,
    'WorkBox "Хмільник"': 200,
    'Cyber Area': 500
};

// =========================================
// 2. ЛОГІКА ТЕМНОЇ ТЕМИ
// =========================================
function initTheme() {
    const themeBtn = document.getElementById('theme-toggle');
    const savedTheme = localStorage.getItem('theme');

    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        if (themeBtn) themeBtn.innerText = '☀️';
    }

    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
            const isDark = document.body.classList.contains('dark-mode');
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
            themeBtn.innerText = isDark ? '☀️' : '🌙';
            showToast(isDark ? "🌙 Темна тема" : "☀️ Світла тема");
        });
    }
}

// =========================================
// 3. СИСТЕМНІ ФУНКЦІЇ (Toast, Auth)
// =========================================
function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerText = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    }, 3000);
}

function logout() {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userEmail');
    window.location.href = 'login.html';
}

// =========================================
// 4. БРОНЮВАННЯ ТА ОПЛАТА
// =========================================
function openModal(spaceName) {
    if (localStorage.getItem('isLoggedIn') !== 'true') {
        showToast("⚠️ Увійдіть в акаунт");
        setTimeout(() => window.location.href = 'login.html', 1500);
        return;
    }
    currentBookingSpace = spaceName;
    document.getElementById('modalSpaceName').innerText = spaceName;
    
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('bookDate').setAttribute('min', today);
    document.getElementById('bookDate').value = today;

    document.getElementById('bookingModal').classList.remove('hidden');
}

function closeModal() {
    document.getElementById('bookingModal').classList.add('hidden');
    backToStep1();
}

function goToCheckout() {
    const date = document.getElementById('bookDate').value;
    const time = document.getElementById('bookTime').value;
    if (!date || !time) return showToast("❌ Оберіть час");

    document.getElementById('summarySpace').innerText = currentBookingSpace;
    document.getElementById('summaryDate').innerText = `${date} о ${time}`;
    document.getElementById('summaryPrice').innerText = priceList[currentBookingSpace] || 0;

    document.getElementById('step1').classList.add('hidden');
    document.getElementById('step2').classList.remove('hidden');
}

function backToStep1() {
    document.getElementById('step2').classList.add('hidden');
    document.getElementById('step1').classList.remove('hidden');
}

function processFakePayment(method) {
    showToast(`⏳ Обробка ${method}...`);
    setTimeout(() => {
        let bookings = JSON.parse(localStorage.getItem('my_coworking_bookings')) || [];
        bookings.push({
            id: Date.now(),
            name: currentBookingSpace,
            date: document.getElementById('bookDate').value,
            time: document.getElementById('bookTime').value,
            method: method
        });
        localStorage.setItem('my_coworking_bookings', JSON.stringify(bookings));
        closeModal();
        showToast(`💰 Оплачено! Чекаємо вас.`);
    }, 1500);
}

// =========================================
// 5. ОБРОБКА ФОРМИ КОНТАКТІВ (Без перезавантаження)
// =========================================
function handleContactSubmit(event) {
    event.preventDefault(); // Зупиняє оновлення сторінки та стрибок вгору

    const name = document.getElementById('contactName').value;
    const btn = event.target.querySelector('button');

    const originalText = btn.innerText;
    btn.innerText = "Надсилаємо...";
    btn.disabled = true;

    // Імітація роботи сервера
    setTimeout(() => {
        showToast(`Дякуємо, ${name}! Повідомлення надіслано.`);
        event.target.reset(); // Очищує форму
        btn.innerText = originalText;
        btn.disabled = false;
    }, 1500);
}

// =========================================
// 6. КАРТА ТА ПОШУК
// =========================================
function initMap() {
    const mapElement = document.getElementById('map');
    if (!mapElement) return;

    const map = L.map('map').setView([50.518, 30.244], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

    const locations = [
        { name: 'IT-Хаб "Нейрон"', coords: [50.521, 30.245] },
        { name: 'Creative Space (Переговорка)', coords: [50.515, 30.250] },
        { name: 'Гараж 2.0 (Економ)', coords: [50.525, 30.235] },
        { name: 'Lounge Zone "Sky"', coords: [50.510, 30.240] },
        { name: 'Cyber Area', coords: [50.530, 30.220] },
        { name: 'WorkBox "Хмільник"', coords: [49.557, 27.957] } 
    ];

    locations.forEach(loc => {
        L.marker(loc.coords).addTo(map).bindPopup(`
            <b style="font-family: 'Poppins';">${loc.name}</b><br>
            <button onclick="openModal('${loc.name}')" style="margin-top:5px; padding:3px 8px; font-size:11px; width: auto;">Бронювати</button>
        `);
    });
}

function initSearchAndFilters() {
    const input = document.getElementById('searchInput');
    const btns = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.card');

    function apply() {
        if (!input) return;
        const query = input.value.toLowerCase();
        const activeCat = document.querySelector('.filter-btn.active').dataset.filter;

        cards.forEach(card => {
            const text = card.innerText.toLowerCase();
            const cat = card.dataset.category;
            const matchesSearch = text.includes(query);
            const matchesCat = activeCat === 'all' || cat === activeCat;
            card.classList.toggle('hidden', !(matchesSearch && matchesCat));
        });
    }

    if (input) input.addEventListener('input', apply);
    btns.forEach(btn => btn.addEventListener('click', () => {
        btns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        apply();
    }));
}

// =========================================
// 7. ІНІЦІАЛІЗАЦІЯ
// =========================================
document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    
    const isCabinet = window.location.pathname.includes('cabinet.html');
    const isLogin = window.location.pathname.includes('login.html');

    if (isCabinet) {
        if (localStorage.getItem('isLoggedIn') !== 'true') {
            window.location.href = 'login.html';
        } else {
            loadCabinet();
            document.getElementById('userEmailDisplay').innerText = `Вітаємо, ${localStorage.getItem('userEmail')}`;
        }
    }

    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('userEmail', document.getElementById('email').value);
            window.location.href = 'cabinet.html';
        });
    }

    if (!isCabinet && !isLogin) {
        initMap();
        initSearchAndFilters();
    }
});

function loadCabinet() {
    const list = document.getElementById('bookings-list');
    if (!list) return;
    const b = JSON.parse(localStorage.getItem('my_coworking_bookings')) || [];
    list.innerHTML = b.length ? '' : '<p style="text-align:center;">Бронювань немає.</p>';
    b.forEach(item => {
        list.innerHTML += `
            <div class="booking-item">
                <div><h3>${item.name}</h3><p>${item.date} о ${item.time}</p></div>
                <button class="cancel-btn" onclick="cancelBooking(${item.id})">Скасувати</button>
            </div>`;
    });
}

function cancelBooking(id) {
    let b = JSON.parse(localStorage.getItem('my_coworking_bookings')) || [];
    localStorage.setItem('my_coworking_bookings', JSON.stringify(b.filter(x => x.id !== id)));
    loadCabinet();
    showToast("🗑️ Видалено");
}