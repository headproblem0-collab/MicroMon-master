const axios = require('axios');
const si = require('systeminformation');
const cron = require('node-cron');

const SERVER_URL = 'http://localhost:3000/api/metrics'; // Эндпоинт для метрик
const HOST_ID = 1; // ID этого сервера в вашей базе данных

async function collectMetrics() {
    try {
        const cpu = await si.currentLoad();
        const mem = await si.mem();

        const payload = {
            host_id: HOST_ID,
            cpu_load: cpu.currentLoad.toFixed(2),
            ram_usage: (mem.active / 1024 / 1024 / 1024).toFixed(2), // в ГБ
            timestamp: new Date()
        };

        console.log('Отправка метрик:', payload);
        // Здесь мы отправляем данные на сервер (нужно создать этот эндпоинт на бэкенде)
        // await axios.post(SERVER_URL, payload); 
    } catch (error) {
        console.error('Ошибка сбора метрик:', error.message);
    }
}

// Запуск каждую минуту
cron.schedule('* * * * *', collectMetrics);