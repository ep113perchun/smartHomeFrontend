import { state, updateDeviceStatus } from './state.js';
import { renderRooms, renderUnassignedDevices, renderScenarios } from './renderers.js';
import { roomColors, scenarioColors } from './constants.js';
import { openRoomSettings, openScenarioSettings } from './modals.js';

// Настройка обработчиков событий
export function setupEventListeners() {
    // Обработка клика по сценарию
    document.addEventListener('click', async (e) => {
        if (e.target.closest('.scenario-card')) {
            const scenarioElement = e.target.closest('.scenario-card');
            const scenarioName = scenarioElement.querySelector('h3').textContent;
            await executeScenario(scenarioName);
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
        }
    });
}

// Выполнить сценарий
async function executeScenario(scenarioName) {
    const scenario = state.scenarios.find(s => s.name === scenarioName);
    if (!scenario) return;

    try {
        // Включаем все устройства в сценарии
        for (const deviceId of scenario.devices) {
            await updateDeviceStatus(deviceId, true);
        }

        // Обновляем интерфейс
        renderRooms();
        renderUnassignedDevices();

        // Показываем уведомление
        alert(`Сценарий "${scenarioName}" выполнен!`);
    } catch (error) {
        console.error('Ошибка при выполнении сценария:', error);
        alert('Произошла ошибка при выполнении сценария. Пожалуйста, попробуйте снова.');
    }
} 