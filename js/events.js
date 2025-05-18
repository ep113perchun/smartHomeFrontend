import { state, updateDeviceStatus } from './state.js';
import { renderRooms, renderUnassignedDevices, renderScenarios } from './renderers.js';
import { roomColors, scenarioColors } from './constants.js';
import { openRoomSettings, openScenarioSettings } from './modals.js';

// Настройка обработчиков событий
export function setupEventListeners() {
    // Обработчик для всех кликов
    document.addEventListener('click', async (e) => {
        // Обработчик для кнопки настроек сценария
        if (e.target.closest('.scenario-settings')) {
            e.preventDefault();
            e.stopPropagation();
            const button = e.target.closest('.scenario-settings');
            const scenarioName = button.dataset.scenario;
            console.log('[Events] Открытие настроек сценария:', scenarioName);
            openScenarioSettings(scenarioName);
            return;
        }

        // Обработчик для кнопки настроек комнаты
        if (e.target.closest('.room-settings')) {
            const button = e.target.closest('.room-settings');
            const roomName = button.dataset.room;
            console.log('[Events] Открытие настроек комнаты:', roomName);
            openRoomSettings(roomName);
            return;
        }

        // Обработка переключателей устройств
        if (e.target.closest('.device-toggle')) {
            const checkbox = e.target.closest('.device-toggle');
            const deviceId = checkbox.dataset.device;
            try {
                await updateDeviceStatus(deviceId, checkbox.checked);
                renderRooms();
                renderUnassignedDevices();
            } catch (error) {
                console.error('Ошибка при обновлении статуса устройства:', error);
                checkbox.checked = !checkbox.checked; // Возвращаем переключатель в исходное состояние
                alert('Не удалось обновить статус устройства. Пожалуйста, попробуйте снова.');
            }
            return;
        }

        // Обработка клика по сценарию
        const scenarioCard = e.target.closest('.scenario-card');
        if (scenarioCard) {
            const scenarioName = scenarioCard.dataset.name;
            const scenario = state.scenarios.find(s => s.name === scenarioName);
            if (scenario) {
                console.log('[Events] Клик по сценарию:', scenario);
                await executeScenario(scenario);
                // Обновляем интерфейс
                renderRooms();
                renderUnassignedDevices();
                // Показываем уведомление
                alert(`Сценарий "${scenarioName}" выполнен!`);
            }
        }
    });
}

// Выполнить сценарий
async function executeScenario(scenario) {
    console.log('[Events] Выполнение сценария:', scenario);
    try {
        // Обновляем статус каждого устройства в сценарии
        for (const device of scenario.devices) {
            console.log('[Events] Обновление статуса устройства:', device.id);
            await updateDeviceStatus(device.id, true);
        }
        console.log('[Events] Сценарий успешно выполнен');
    } catch (error) {
        console.error('[Events] Ошибка при выполнении сценария:', error);
        alert('Ошибка при выполнении сценария: ' + error.message);
    }
} 