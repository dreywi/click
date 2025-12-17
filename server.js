const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware для логирования
const logger = (req, res, next) => {
  const start = Date.now();
  const logDir = path.join(__dirname, 'logs');
  
  // Создаем директорию для логов, если её нет
  if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
  }
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    const logEntry = `${new Date().toISOString()} - ${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms\n`;
    
    fs.appendFile(path.join(logDir, 'access.log'), logEntry, (err) => {
      if (err) console.error('Ошибка записи лога:', err);
    });
    
    console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms`);
  });
  
  next();
};

// Инициализация файла данных
const initDataFile = () => {
  const dataDir = path.join(__dirname, 'data');
  const clicksFile = path.join(dataDir, 'clicks.json');
  
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  
  if (!fs.existsSync(clicksFile)) {
    const initialData = {
      totalClicks: 0,
      clicksByDate: {},
      clicksByHour: {},
      lastClicks: []
    };
    fs.writeFileSync(clicksFile, JSON.stringify(initialData, null, 2));
  }
};

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(logger);

// Инициализация данных
initDataFile();

// Главный маршрут
app.get('/api', (req, res) => {
  res.json({ 
    message: 'Click Counter API', 
    endpoints: {
      getStats: 'GET /api/clicks',
      addClick: 'POST /api/clicks',
      reset: 'DELETE /api/clicks/reset',
      periodStats: 'GET /api/clicks/period/:period'
    }
  });
});

// Маршруты для работы с кликами
const clicksFile = path.join(__dirname, 'data', 'clicks.json');

// Получить все данные
app.get('/api/clicks', (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(clicksFile, 'utf8'));
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения статистики' });
  }
});

// Добавить клик
app.post('/api/clicks', (req, res) => {
  try {
    const { source = 'unknown', element = 'button' } = req.body;
    const data = JSON.parse(fs.readFileSync(clicksFile, 'utf8'));
    const now = new Date();
    const dateKey = now.toISOString().split('T')[0];
    const hour = now.getHours();

    // Обновляем данные
    data.totalClicks += 1;
    data.clicksByDate[dateKey] = (data.clicksByDate[dateKey] || 0) + 1;
    data.clicksByHour[hour] = (data.clicksByHour[hour] || 0) + 1;
    
    data.lastClicks.unshift({
      timestamp: now.toISOString(),
      source,
      element
    });
    data.lastClicks = data.lastClicks.slice(0, 10);

    // Сохраняем
    fs.writeFileSync(clicksFile, JSON.stringify(data, null, 2));
    
    res.json({ 
      success: true, 
      totalClicks: data.totalClicks 
    });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка добавления клика' });
  }
});

// Сбросить счетчик
app.delete('/api/clicks/reset', (req, res) => {
  try {
    const resetData = {
      totalClicks: 0,
      clicksByDate: {},
      clicksByHour: {},
      lastClicks: []
    };
    
    fs.writeFileSync(clicksFile, JSON.stringify(resetData, null, 2));
    
    res.json({ 
      success: true, 
      message: 'Счетчик сброшен' 
    });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка сброса счетчика' });
  }
});

// Статистика за период
app.get('/api/clicks/period/:period', (req, res) => {
  try {
    const { period } = req.params;
    const data = JSON.parse(fs.readFileSync(clicksFile, 'utf8'));
    let filteredClicks = 0;
    
    switch (period) {
      case 'today':
        const today = new Date().toISOString().split('T')[0];
        filteredClicks = data.clicksByDate[today] || 0;
        break;
      case 'week':
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        filteredClicks = Object.entries(data.clicksByDate)
          .filter(([date]) => new Date(date) >= weekAgo)
          .reduce((sum, [, count]) => sum + count, 0);
        break;
      default:
        return res.status(400).json({ error: 'Неверный период' });
    }
    
    res.json({ period, clicks: filteredClicks });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения данных' });
  }
});

// Запуск сервера
app.listen(PORT, () => {
  console.log(`Сервер запущен на порту ${PORT}`);
  console.log(`Откройте http://localhost:${PORT} в браузере`);
});