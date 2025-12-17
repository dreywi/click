const express = require('express');
const ClickController = require('../controllers/clickController');
const counterMiddleware = require('../middleware/counterMiddleware');

const router = express.Router();

// Применяем middleware ко всем маршрутам
router.use(counterMiddleware);

// GET /api/clicks - получить всю статистику
router.get('/', ClickController.getStats);

// GET /api/clicks/period/:period - получить клики за период (today, week)
router.get('/period/:period', ClickController.getClicksByPeriod);

// POST /api/clicks - добавить клик
router.post('/', ClickController.addClick);

// DELETE /api/clicks/reset - сбросить счетчик
router.delete('/reset', ClickController.resetCounter);

module.exports = router;