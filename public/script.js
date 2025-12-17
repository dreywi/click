document.addEventListener('DOMContentLoaded', function() {
    const clickButton = document.getElementById('clickButton');
    const resetButton = document.getElementById('resetButton');
    const statsButton = document.getElementById('statsButton');
    const totalCounter = document.getElementById('totalCounter');
    const todayBtn = document.getElementById('todayBtn');
    const weekBtn = document.getElementById('weekBtn');
    const periodStats = document.getElementById('periodStats');
    const modal = document.getElementById('modal');
    const closeModal = document.querySelector('.close');
    const fullStats = document.getElementById('fullStats');

    // Загрузка начальных данных
    loadStats();
    loadPeriodStats('today');

    // Обработчики событий
    clickButton.addEventListener('click', async () => {
        await addClick();
        loadStats();
        loadPeriodStats('today');
    });

    resetButton.addEventListener('click', async () => {
        if (confirm('Вы уверены, что хотите сбросить счетчик?')) {
            await resetCounter();
            loadStats();
            loadPeriodStats('today');
        }
    });

    statsButton.addEventListener('click', showFullStats);

    todayBtn.addEventListener('click', () => {
        setActivePeriod('today');
        loadPeriodStats('today');
    });

    weekBtn.addEventListener('click', () => {
        setActivePeriod('week');
        loadPeriodStats('week');
    });

    closeModal.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });

    // Функции API
    async function loadStats() {
        try {
            const response = await fetch('/api/clicks');
            const data = await response.json();
            totalCounter.textContent = data.totalClicks;
        } catch (error) {
            console.error('Ошибка загрузки статистики:', error);
        }
    }

    async function addClick() {
        try {
            const response = await fetch('/api/clicks', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    source: 'web_interface',
                    element: 'main_button'
                })
            });
            
            const data = await response.json();
            if (data.success) {
                // Анимация клика
                clickButton.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    clickButton.style.transform = 'scale(1)';
                }, 100);
            }
        } catch (error) {
            console.error('Ошибка добавления клика:', error);
        }
    }

    async function resetCounter() {
        try {
            const response = await fetch('/api/clicks/reset', {
                method: 'DELETE'
            });
            
            const data = await response.json();
            if (data.success) {
                alert('Счетчик успешно сброшен!');
            }
        } catch (error) {
            console.error('Ошибка сброса счетчика:', error);
        }
    }

    async function loadPeriodStats(period) {
        try {
            const response = await fetch(`/api/clicks/period/${period}`);
            const data = await response.json();
            
            let periodText = period === 'today' ? 'сегодня' : 'за неделю';
            periodStats.innerHTML = `
                <div style="color: #667eea; font-size: 2em; margin: 10px 0;">
                    ${data.clicks}
                </div>
                <div style="color: #666;">
                    кликов ${periodText}
                </div>
            `;
        } catch (error) {
            console.error('Ошибка загрузки статистики за период:', error);
        }
    }

    async function showFullStats() {
        try {
            const response = await fetch('/api/clicks');
            const data = await response.json();
            
            fullStats.textContent = JSON.stringify(data, null, 2);
            modal.style.display = 'block';
        } catch (error) {
            console.error('Ошибка загрузки полной статистики:', error);
        }
    }

    function setActivePeriod(period) {
        todayBtn.classList.remove('active');
        weekBtn.classList.remove('active');
        
        if (period === 'today') {
            todayBtn.classList.add('active');
        } else {
            weekBtn.classList.add('active');
        }
    }

    // Автоматическое обновление статистики каждые 10 секунд
    setInterval(loadStats, 10000);
});