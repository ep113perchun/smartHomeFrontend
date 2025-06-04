import * as api from './api.js';

// Состояние приложения
export const state = {
    rooms: [],
    unassignedDevices: [],
    devices: [], // Общий список всех устройств
    scenarios: [],
    currentEditedRoom: null,
    currentEditedScenario: null,
    currentColorIndex: 0 // Добавляем счетчик для цветов
};

// Инициализация состояния
export async function initializeState() {
    console.log('[State] Начало инициализации состояния');
    try {
        // Получаем все данные с сервера
        console.log('[State] Запрос данных с сервера...');
        const [rooms, devices, scenarios] = await Promise.all([
            api.getRooms(),
            api.getDevices(),
            api.getScenarios()
        ]);
        
        console.log('[State] Получены данные:', {
            rooms: rooms.length,
            devices: devices.length,
            scenarios: scenarios.length
        });

        // Обновляем состояние
        state.rooms = rooms;
        state.devices = devices; // Сохраняем все устройства
        state.unassignedDevices = devices.filter(device => !device.room_id);
        state.scenarios = scenarios;
        
        console.log('[State] Состояние обновлено:', {
            rooms: state.rooms.length,
            devices: state.devices.length,
            unassignedDevices: state.unassignedDevices.length,
            scenarios: state.scenarios.length
        });
    } catch (error) {
        console.error('[State] Ошибка при инициализации состояния:', error);
        if (error.message === 'Требуется авторизация' || error.status === 401) {
            throw new Error('Требуется авторизация');
        }
        throw error;
    }
}

// Обновление состояния устройства
export async function updateDeviceStatus(deviceId, status) {
    console.log(`[State] Обновление статуса устройства ${deviceId} на ${status}`);
    try {
        await api.updateDeviceStatus(deviceId, status);
        
        // Обновляем состояние локально
        const updateDeviceInList = (devices) => {
            const device = devices.find(d => d.id === deviceId);
            if (device) {
                device.status = status;
            }
        };

        updateDeviceInList(state.unassignedDevices);
        state.rooms.forEach(room => updateDeviceInList(room.devices));
        console.log('[State] Статус устройства обновлен');
    } catch (error) {
        console.error('[State] Ошибка при обновлении статуса устройства:', error);
        throw error;
    }
}

// Создание новой комнаты
export async function createRoom(roomData) {
    console.log('[State] Создание новой комнаты:', roomData);
    try {
        const newRoom = await api.createRoom(roomData);
        state.rooms.push(newRoom);
        
        // Обновляем список непривязанных устройств
        if (newRoom.devices && Array.isArray(newRoom.devices)) {
            state.unassignedDevices = state.unassignedDevices.filter(device => 
                !newRoom.devices.some(roomDevice => roomDevice.id === device.id)
            );
        }
        
        console.log('[State] Комната создана:', newRoom);
        return newRoom;
    } catch (error) {
        console.error('[State] Ошибка при создании комнаты:', error);
        throw error;
    }
}

// Обновление комнаты
export async function updateRoom(roomId, roomData) {
    console.log(`[State] Обновление комнаты ${roomId}:`, roomData);
    try {
        const updatedRoom = await api.updateRoom(roomId, roomData);
        const index = state.rooms.findIndex(room => room.id === roomId);
        if (index !== -1) {
            state.rooms[index] = updatedRoom;
        }
        console.log('[State] Комната обновлена:', updatedRoom);
        return updatedRoom;
    } catch (error) {
        console.error('[State] Ошибка при обновлении комнаты:', error);
        throw error;
    }
}

// Удаление комнаты
export async function deleteRoom(roomId) {
    console.log(`[State] Удаление комнаты ${roomId}`);
    try {
        await api.deleteRoom(roomId);
        const room = state.rooms.find(r => r.id === roomId);
        if (room) {
            // Возвращаем устройства в список непривязанных
            state.unassignedDevices.push(...room.devices);
            // Удаляем комнату
            state.rooms = state.rooms.filter(r => r.id !== roomId);
        }
        console.log('[State] Комната удалена');
    } catch (error) {
        console.error('[State] Ошибка при удалении комнаты:', error);
        throw error;
    }
}

// Создание нового сценария
export async function createScenario(scenarioData) {
    console.log('[State] Создание нового сценария:', scenarioData);
    try {
        const newScenario = await api.createScenario(scenarioData);
        state.scenarios.push(newScenario);
        console.log('[State] Сценарий создан:', newScenario);
        return newScenario;
    } catch (error) {
        console.error('[State] Ошибка при создании сценария:', error);
        throw error;
    }
}

// Обновление сценария
export async function updateScenario(scenarioId, scenarioData) {
    console.log(`[State] Обновление сценария ${scenarioId}:`, scenarioData);
    try {
        const updatedScenario = await api.updateScenario(scenarioId, scenarioData);
        const index = state.scenarios.findIndex(scenario => scenario.id === scenarioId);
        if (index !== -1) {
            state.scenarios[index] = updatedScenario;
        }
        console.log('[State] Сценарий обновлен:', updatedScenario);
        return updatedScenario;
    } catch (error) {
        console.error('[State] Ошибка при обновлении сценария:', error);
        throw error;
    }
}

// Удаление сценария
export async function deleteScenario(scenarioId) {
    console.log(`[State] Удаление сценария ${scenarioId}`);
    try {
        await api.deleteScenario(scenarioId);
        state.scenarios = state.scenarios.filter(s => s.id !== scenarioId);
        console.log('[State] Сценарий удален');
    } catch (error) {
        console.error('[State] Ошибка при удалении сценария:', error);
        throw error;
    }
} 