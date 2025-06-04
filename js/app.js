import { state, initializeState } from './state.js';
import { renderRooms, renderUnassignedDevices, renderScenarios } from './renderers.js';
import { setupEventListeners } from './events.js';
import { initializeModals, showModal } from './modals.js';
import { isAuthenticated, getCurrentUser } from './api.js';


if (!isAuthenticated()) {
    // window.location.href = 'auth.html';
    throw new Error('Требуется авторизация');
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', async () => {
    try {
        console.log('[App] Начало инициализации приложения');
        
        const currentUser = getCurrentUser();
        console.log('[App] Текущий пользователь:', currentUser);
        
        // Инициализируем состояние и ждем загрузки данных
        console.log('[App] Загрузка данных с сервера...');
        await initializeState();
        console.log('[App] Данные успешно загружены:', {
            rooms: state.rooms.length,
            unassignedDevices: state.unassignedDevices.length,
            scenarios: state.scenarios.length
        });
        
        // Отрисовываем компоненты
        console.log('[App] Отрисовка компонентов...');
        renderRooms();
        renderUnassignedDevices();
        renderScenarios();
        
        // Настраиваем обработчики событий
        console.log('[App] Настройка обработчиков событий...');
        setupEventListeners();
        initializeModals();
        
        // Добавляем кнопку настроек для админа
        if (currentUser && currentUser.username === 'admin') {
            addSettingsButton();
        }
        
        console.log('[App] Инициализация завершена успешно');
    } catch (error) {
        console.error('[App] Ошибка при инициализации приложения:', error);
        if (error.message === 'Требуется авторизация') {
            window.location.href = 'auth.html';
        } else {
            alert('Произошла ошибка при загрузке данных. Пожалуйста, обновите страницу.');
        }
    }
});

// Добавление кнопки настроек
function addSettingsButton() {
    console.log('[App] Добавление кнопки настроек');
    const header = document.querySelector('header');
    const settingsButton = document.createElement('button');
    settingsButton.className = 'px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition';
    settingsButton.innerHTML = '<i class="fas fa-cog mr-2"></i>Настройки';
    
    settingsButton.addEventListener('click', () => {
        console.log('[App] Нажата кнопка настроек');
        const adminModal = document.getElementById('adminModal');
        if (adminModal) {
            showModal(adminModal);
        } else {
            console.error('[App] Модальное окно настроек не найдено');
        }
    });
    
    header.appendChild(settingsButton);
} 