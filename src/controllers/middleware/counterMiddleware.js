const fs = require('fs');
const path = require('path');
const clicksFile = path.join(__dirname, '../data/clicks.json');

// Инициализация файла данных
const initDataFile = () => {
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

// Middleware для обработки данных кликов
const counterMiddleware = (req, res, next) => {
  initDataFile();
  
  const clicksData = JSON.parse(fs.readFileSync(clicksFile, 'utf8'));
  req.clicksData = clicksData;
  req.clicksFile = clicksFile;
  
  next();
};

module.exports = counterMiddleware;