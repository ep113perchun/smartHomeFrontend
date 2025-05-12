import { state, initializeState } from './state.js';
import { renderRooms, renderUnassignedDevices, renderScenarios } from './renderers.js';
import { setupEventListeners } from './events.js';
import { initializeModals } from './modals.js';

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', async () => {
    try {
        // Инициализируем состояние
        await initializeState();
        
        // Отрисовываем компоненты
        renderRooms();
        renderUnassignedDevices();
        renderScenarios();
        
        // Настраиваем обработчики событий
        setupEventListeners();
        initializeModals();
    } catch (error) {
        console.error('Ошибка при инициализации приложения:', error);
        alert('Произошла ошибка при загрузке данных. Пожалуйста, обновите страницу.');
    }
}); 