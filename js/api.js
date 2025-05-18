/**
 * API для работы с бэкендом умного дома
 * 
 * Базовый URL: http://localhost:3000/api
 * 
 * Все запросы должны включать заголовок:
 * {
 *   'Content-Type': 'application/json'
 * }
 */

const API_BASE_URL = 'http://localhost:8085/api';

// Вспомогательные функции для работы с API
async function fetchData(endpoint) {
    console.log(`[API] Выполнение GET запроса к ${API_BASE_URL}${endpoint}`);
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`);
        console.log(`[API] Получен ответ: ${response.status} ${response.statusText}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        console.log(`[API] Получены данные:`, data);
        return data;
    } catch (error) {
        console.error('[API] Ошибка при выполнении запроса:', error);
        throw error;
    }
}

async function postData(endpoint, data) {
    console.log(`[API] Выполнение POST запроса к ${API_BASE_URL}${endpoint}`, data);
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        console.log(`[API] Получен ответ: ${response.status} ${response.statusText}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const responseData = await response.json();
        console.log(`[API] Получены данные:`, responseData);
        return responseData;
    } catch (error) {
        console.error('[API] Ошибка при выполнении запроса:', error);
        throw error;
    }
}

async function putData(endpoint, data) {
    console.log(`[API] Выполнение PUT запроса к ${API_BASE_URL}${endpoint}`, data);
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        console.log(`[API] Получен ответ: ${response.status} ${response.statusText}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const responseData = await response.json();
        console.log(`[API] Получены данные:`, responseData);
        return responseData;
    } catch (error) {
        console.error('[API] Ошибка при выполнении запроса:', error);
        throw error;
    }
}

async function deleteData(endpoint) {
    console.log(`[API] Выполнение DELETE запроса к ${API_BASE_URL}${endpoint}`);
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: 'DELETE'
        });
        console.log(`[API] Получен ответ: ${response.status} ${response.statusText}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const responseData = await response.json();
        console.log(`[API] Получены данные:`, responseData);
        return responseData;
    } catch (error) {
        console.error('[API] Ошибка при выполнении запроса:', error);
        throw error;
    }
}

/**
 * API для работы с устройствами
 */

/**
 * Получить список всех устройств
 * GET /devices
 * 
 * Ответ:
 * [
 *   {
 *     "id": "temp-sensor-1",
 *     "name": "Датчик температуры",
 *     "status": true,
 *     "type": "sensor",
 *     "last_update": "2024-03-20T10:30:00Z"
 *   }
 * ]
 */
export async function getDevices() {
    return await fetchData('/devices');
}

/**
 * Получить информацию об устройстве по ID
 * GET /devices/:deviceId
 * 
 * Ответ:
 * {
 *   "id": "temp-sensor-1",
 *   "name": "Датчик температуры",
 *   "status": true,
 *   "type": "sensor",
 *   "last_update": "2024-03-20T10:30:00Z",
 *   "room_id": "room-1"
 * }
 */
export async function getDeviceById(deviceId) {
    return await fetchData(`/devices/${deviceId}`);
}

/**
 * Обновить статус устройства
 * PUT /devices/:deviceId/status
 * 
 * Запрос:
 * {
 *   "status": true
 * }
 * 
 * Ответ:
 * {
 *   "id": "temp-sensor-1",
 *   "status": true,
 *   "last_update": "2024-03-20T10:30:00Z"
 * }
 */
export async function updateDeviceStatus(deviceId, status) {
    return await putData(`/devices/${deviceId}/status`, { status });
}

/**
 * API для работы с комнатами
 */

/**
 * Получить список всех комнат
 * GET /rooms
 * 
 * Ответ:
 * [
 *   {
 *     "id": "room-1",
 *     "name": "Гостиная",
 *     "color": "room1"
 *   }
 * ]
 */
export async function getRooms() {
    return await fetchData('/rooms');
}

/**
 * Получить информацию о комнате по ID
 * GET /rooms/:roomId
 * 
 * Ответ:
 * {
 *   "id": "room-1",
 *   "name": "Гостиная",
 *   "color": "room1"
 * }
 */
export async function getRoomById(roomId) {
    return await fetchData(`/rooms/${roomId}`);
}

/**
 * Создать новую комнату
 * POST /rooms
 * 
 * Запрос:
 * {
 *   "name": "Гостиная",
 *   "color": "room1",
 *   "deviceIds": ["device1", "device2"]
 * }
 * 
 * Ответ:
 * {
 *   "id": "room-1",
 *   "name": "Гостиная",
 *   "color": "room1",
 *   "devices": [
 *     {
 *       "id": "device1",
 *       "name": "Устройство 1",
 *       "status": true,
 *       "type": "sensor",
 *       "last_update": "2024-03-20T10:30:00Z"
 *     }
 *   ]
 * }
 */
export async function createRoom(roomData) {
    console.log('[API] Создание комнаты:', roomData);
    const response = await postData('/rooms', roomData);
    console.log('[API] Ответ сервера при создании комнаты:', response);
    return response;
}

/**
 * Обновить комнату
 * PUT /rooms/:roomId
 * 
 * Запрос:
 * {
 *   "name": "Новая гостиная",
 *   "color": "room2"
 * }
 * 
 * Ответ:
 * {
 *   "id": "room-1",
 *   "name": "Новая гостиная",
 *   "color": "room2"
 * }
 */
export async function updateRoom(roomId, roomData) {
    return await putData(`/rooms/${roomId}`, roomData);
}

/**
 * Удалить комнату
 * DELETE /rooms/:roomId
 * 
 * Ответ:
 * {
 *   "success": true,
 *   "message": "Комната успешно удалена"
 * }
 */
export async function deleteRoom(roomId) {
    return await deleteData(`/rooms/${roomId}`);
}

/**
 * API для работы со сценариями
 */

/**
 * Получить список всех сценариев
 * GET /scenarios
 * 
 * Ответ:
 * [
 *   {
 *     "id": "scenario-1",
 *     "name": "Домашний кинотеатр",
 *     "description": "Включает телевизор, приглушает свет и закрывает шторы",
 *     "color": "purple",
 *     "is_active": true,
 *     "devices": [
 *       {
 *         "id": "device1",
 *         "name": "Устройство 1",
 *         "status": true,
 *         "type": "sensor",
 *         "last_update": "2024-03-20T10:30:00Z"
 *       }
 *     ]
 *   }
 * ]
 */
export async function getScenarios() {
    return await fetchData('/scenarios');
}

/**
 * Получить информацию о сценарии по ID
 * GET /scenarios/:scenarioId
 * 
 * Ответ:
 * {
 *   "id": "scenario-1",
 *   "name": "Домашний кинотеатр",
 *   "description": "Включает телевизор, приглушает свет и закрывает шторы",
 *   "color": "purple",
 *   "is_active": true,
 *   "devices": [
 *     {
 *       "id": "device1",
 *       "name": "Устройство 1",
 *       "status": true,
 *       "type": "sensor",
 *       "last_update": "2024-03-20T10:30:00Z"
 *     }
 *   ]
 * }
 */
export async function getScenarioById(scenarioId) {
    return await fetchData(`/scenarios/${scenarioId}`);
}

/**
 * Создать новый сценарий
 * POST /scenarios
 * 
 * Запрос:
 * {
 *   "name": "Домашний кинотеатр",
 *   "description": "Включает телевизор, приглушает свет и закрывает шторы",
 *   "color": "purple",
 *   "devices": [
 *     {
 *       "id": "device1",
 *       "name": "Устройство 1",
 *       "status": true,
 *       "type": "sensor",
 *       "last_update": "2024-03-20T10:30:00Z"
 *     }
 *   ]
 * }
 * 
 * Ответ:
 * {
 *   "id": "scenario-1",
 *   "name": "Домашний кинотеатр",
 *   "description": "Включает телевизор, приглушает свет и закрывает шторы",
 *   "color": "purple",
 *   "is_active": true,
 *   "devices": [
 *     {
 *       "id": "device1",
 *       "name": "Устройство 1",
 *       "status": true,
 *       "type": "sensor",
 *       "last_update": "2024-03-20T10:30:00Z"
 *     }
 *   ]
 * }
 */
export async function createScenario(scenarioData) {
    return await postData('/scenarios', scenarioData);
}

/**
 * Обновить сценарий
 * PUT /scenarios/:scenarioId
 * 
 * Запрос:
 * {
 *   "name": "Новый сценарий",
 *   "description": "Новое описание",
 *   "color": "purple",
 *   "devices": [
 *     {
 *       "id": "device1",
 *       "name": "Устройство 1",
 *       "status": true,
 *       "type": "sensor",
 *       "last_update": "2024-03-20T10:30:00Z"
 *     }
 *   ]
 * }
 * 
 * Ответ:
 * {
 *   "id": "scenario-1",
 *   "name": "Новый сценарий",
 *   "description": "Новое описание",
 *   "color": "purple",
 *   "is_active": true,
 *   "devices": [
 *     {
 *       "id": "device1",
 *       "name": "Устройство 1",
 *       "status": true,
 *       "type": "sensor",
 *       "last_update": "2024-03-20T10:30:00Z"
 *     }
 *   ]
 * }
 */
export async function updateScenario(scenarioId, scenarioData) {
    return await putData(`/scenarios/${scenarioId}`, scenarioData);
}

/**
 * Удалить сценарий
 * DELETE /scenarios/:scenarioId
 * 
 * Ответ:
 * {
 *   "success": true,
 *   "message": "Сценарий успешно удален"
 * }
 */
export async function deleteScenario(scenarioId) {
    console.log('[API] Удаление сценария:', scenarioId);
    return deleteData(`/scenarios/${scenarioId}`);
} 