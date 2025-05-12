import * as api from './api.js';

// Состояние приложения
export const state = {
    rooms: [],
    unassignedDevices: [],
    scenarios: [],
    currentEditedRoom: null,
    currentEditedScenario: null
};

// Инициализация состояния
export async function initializeState() {
    try {
        // Получаем все данные с сервера
        const [rooms, devices, scenarios] = await Promise.all([
            api.getRooms(),
            api.getDevices(),
            api.getScenarios()
        ]);

        // Обновляем состояние
        state.rooms = rooms;
        state.unassignedDevices = devices.filter(device => !rooms.some(room => 
            room.devices.some(roomDevice => roomDevice.id === device.id)
        ));
        state.scenarios = scenarios;
    } catch (error) {
        console.error('Ошибка при инициализации состояния:', error);
        throw error;
    }
}

// Обновление состояния устройства
export async function updateDeviceStatus(deviceId, status) {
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
    } catch (error) {
        console.error('Ошибка при обновлении статуса устройства:', error);
        throw error;
    }
}

// Создание новой комнаты
export async function createRoom(roomData) {
    try {
        const newRoom = await api.createRoom(roomData);
        state.rooms.push(newRoom);
        
        // Обновляем список непривязанных устройств
        state.unassignedDevices = state.unassignedDevices.filter(device => 
            !newRoom.devices.some(roomDevice => roomDevice.id === device.id)
        );
        
        return newRoom;
    } catch (error) {
        console.error('Ошибка при создании комнаты:', error);
        throw error;
    }
}

// Обновление комнаты
export async function updateRoom(roomId, roomData) {
    try {
        const updatedRoom = await api.updateRoom(roomId, roomData);
        const index = state.rooms.findIndex(room => room.id === roomId);
        if (index !== -1) {
            state.rooms[index] = updatedRoom;
        }
        return updatedRoom;
    } catch (error) {
        console.error('Ошибка при обновлении комнаты:', error);
        throw error;
    }
}

// Удаление комнаты
export async function deleteRoom(roomId) {
    try {
        await api.deleteRoom(roomId);
        const room = state.rooms.find(r => r.id === roomId);
        if (room) {
            // Возвращаем устройства в список непривязанных
            state.unassignedDevices.push(...room.devices);
            // Удаляем комнату
            state.rooms = state.rooms.filter(r => r.id !== roomId);
        }
    } catch (error) {
        console.error('Ошибка при удалении комнаты:', error);
        throw error;
    }
}

// Создание нового сценария
export async function createScenario(scenarioData) {
    try {
        const newScenario = await api.createScenario(scenarioData);
        state.scenarios.push(newScenario);
        return newScenario;
    } catch (error) {
        console.error('Ошибка при создании сценария:', error);
        throw error;
    }
}

// Обновление сценария
export async function updateScenario(scenarioId, scenarioData) {
    try {
        const updatedScenario = await api.updateScenario(scenarioId, scenarioData);
        const index = state.scenarios.findIndex(scenario => scenario.id === scenarioId);
        if (index !== -1) {
            state.scenarios[index] = updatedScenario;
        }
        return updatedScenario;
    } catch (error) {
        console.error('Ошибка при обновлении сценария:', error);
        throw error;
    }
}

// Удаление сценария
export async function deleteScenario(scenarioId) {
    try {
        await api.deleteScenario(scenarioId);
        state.scenarios = state.scenarios.filter(s => s.id !== scenarioId);
    } catch (error) {
        console.error('Ошибка при удалении сценария:', error);
        throw error;
    }
} 