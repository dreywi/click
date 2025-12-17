const fs = require('fs');

class ClickController {
  // Получить статистику
  static getStats(req, res) {
    try {
      res.json(req.clicksData);
    } catch (error) {
      res.status(500).json({ error: 'Ошибка получения статистики' });
    }
  }

  // Добавить клик
  static addClick(req, res) {
    try {
      const { source = 'unknown', element = 'button' } = req.body;
      const now = new Date();
      const dateKey = now.toISOString().split('T')[0];
      const hour = now.getHours();

      // Обновляем данные
      req.clicksData.totalClicks += 1;
      
      // Клики по дате
      req.clicksData.clicksByDate[dateKey] = (req.clicksData.clicksByDate[dateKey] || 0) + 1;
      
      // Клики по часу
      req.clicksData.clicksByHour[hour] = (req.clicksData.clicksByHour[hour] || 0) + 1;
      
      // Последние клики (максимум 10)
      req.clicksData.lastClicks.unshift({
        timestamp: now.toISOString(),
        source,
        element
      });
      req.clicksData.lastClicks = req.clicksData.lastClicks.slice(0, 10);

      // Сохраняем в файл
      fs.writeFileSync(req.clicksFile, JSON.stringify(req.clicksData, null, 2));
      
      res.json({ 
        success: true, 
        totalClicks: req.clicksData.totalClicks 
      });
    } catch (error) {
      res.status(500).json({ error: 'Ошибка добавления клика' });
    }
  }

  // Сбросить счетчик
  static resetCounter(req, res) {
    try {
      req.clicksData = {
        totalClicks: 0,
        clicksByDate: {},
        clicksByHour: {},
        lastClicks: []
      };
      
      fs.writeFileSync(req.clicksFile, JSON.stringify(req.clicksData, null, 2));
      
      res.json({ 
        success: true, 
        message: 'Счетчик сброшен' 
      });
    } catch (error) {
      res.status(500).json({ error: 'Ошибка сброса счетчика' });
    }
  }

  // Получить клики за период
  static getClicksByPeriod(req, res) {
    try {
      const { period } = req.params;
      let filteredClicks = 0;
      
      switch (period) {
        case 'today':
          const today = new Date().toISOString().split('T')[0];
          filteredClicks = req.clicksData.clicksByDate[today] || 0;
          break;
        case 'week':
          // Простая логика для демонстрации
          const weekAgo = new Date();
          weekAgo.setDate(weekAgo.getDate() - 7);
          filteredClicks = Object.entries(req.clicksData.clicksByDate)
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
  }
}

module.exports = ClickController;