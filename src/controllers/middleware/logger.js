const fs = require('fs');
const path = require('path');

const logFile = path.join(__dirname, '../data/access.log');

const logger = (req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    const logEntry = `${new Date().toISOString()} - ${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms\n`;
    
    fs.appendFile(logFile, logEntry, (err) => {
      if (err) console.error('Ошибка записи лога:', err);
    });
  });
  
  next();
};

module.exports = logger;