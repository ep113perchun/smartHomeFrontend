/**
 * API для работы с бэкендом умного дома
 *
 * Базовый URL: http://localhost:8085
 *
 * Все запросы должны включать заголовок:
 * {
 *   'Content-Type': 'application/json',
 *   'Authorization': 'Bearer <accessToken>'
 * }
 */

const API_URL = 'http://localhost:8085/api';

// Получение заголовков с токеном
function getHeaders() {
    const accessToken = localStorage.getItem('accessToken');
    console.log('[API] Текущий accessToken:', accessToken);

    const headers = {
        'Content-Type': 'application/json'
    };

    if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
    }

    console.log('[API] Отправляемые заголовки:', headers);
    return headers;
}

// Проверка авторизации
export function isAuthenticated() {
    return !!localStorage.getItem('accessToken');
}

// Получение текущего пользователя
export function getCurrentUser() {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) return null;

    try {
        const payload = JSON.parse(atob(accessToken.split('.')[1]));
        return {
            username: payload.sub,
            roles: payload.roles
        };
    } catch (e) {
        console.error('Ошибка при разборе токена:', e);
        return null;
    }
}

// Выход из системы
export function logout() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    window.location.href = 'auth.html';
    console.log('[API] Выполнен выход из системы');
}

// Вспомогательные функции для работы с API
async function getData(endpoint) {
    console.log(`[API] GET запрос к ${endpoint}`);
    const response = await fetch(`${API_URL}${endpoint}`, {
        headers: getHeaders()
    });

    console.log(`[API] Ответ от ${endpoint}:`, {
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries())
    });

    if (!response.ok) {
        if (response.status === 401) {
            console.log('[API] Получен 401 статус');
            logout();
            throw new Error('Требуется авторизация');
        }
        const error = await response.text();
        throw new Error(error);
    }

    return response.json();
}

async function postData(endpoint, data) {
    const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        if (response.status === 401) {
            logout();
            throw new Error('Требуется авторизация');
        }
        const error = await response.text();
        throw new Error(error);
    }

    return response.json();
}

async function putData(endpoint, data) {
    const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        if (response.status === 401) {
            logout();
            throw new Error('Требуется авторизация');
        }
        const error = await response.text();
        throw new Error(error);
    }

    return response.json();
}

async function deleteData(endpoint) {
    const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'DELETE',
        headers: getHeaders()
    });

    if (!response.ok) {
        if (response.status === 401) {
            logout();
            throw new Error('Требуется авторизация');
        }
        const error = await response.text();
        throw new Error(error);
    }

    return response.json();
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
    return await getData('/devices');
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
    return await getData(`/devices/${deviceId}`);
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
    return await getData('/rooms');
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
    return await getData(`/rooms/${roomId}`);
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
    return await getData('/scenarios');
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
    return await getData(`/scenarios/${scenarioId}`);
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

// Добавить новое устройство
export async function addDevice(deviceData) {
    try {
        const response = await fetch(`${API_URL}/admin/devices`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(deviceData)
        });

        if (!response.ok) {
            throw new Error('Ошибка при добавлении устройства');
        }

        return await response.json();
    } catch (error) {
        console.error('[API] Ошибка при добавлении устройства:', error);
        throw error;
    }
}

// Удалить устройство
export async function deleteDevice(deviceId) {
    try {
        const response = await fetch(`${API_URL}/admin/devices/${deviceId}`, {
            method: 'DELETE',
            headers: getHeaders()
        });

        if (!response.ok) {
            throw new Error('Ошибка при удалении устройства');
        }

        return await response.json();
    } catch (error) {
        console.error('[API] Ошибка при удалении устройства:', error);
        throw error;
    }
}

// Получить список пользователей
export async function getUsers() {
    try {
        const response = await fetch(`${API_URL}/admin/users`, {
            method: 'GET',
            headers: getHeaders()
        });

        if (!response.ok) {
            throw new Error('Ошибка при получении списка пользователей');
        }

        return await response.json();
    } catch (error) {
        console.error('[API] Ошибка при получении списка пользователей:', error);
        throw error;
    }
}

// Получить права доступа к устройствам
export async function getDeviceAccess() {
    try {
        const response = await fetch(`${API_URL}/admin/devices/access`, {
            method: 'GET',
            headers: getHeaders()
        });

        if (!response.ok) {
            throw new Error('Ошибка при получении прав доступа');
        }

        return await response.json();
    } catch (error) {
        console.error('[API] Ошибка при получении прав доступа:', error);
        throw error;
    }
}

// Установить права доступа к устройству
export async function setDeviceAccess(deviceId, usernames) {
    try {
        const response = await fetch(`${API_URL}/admin/devices/access`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({
                deviceId,
                usernames
            })
        });

        if (!response.ok) {
            throw new Error('Ошибка при установке прав доступа');
        }

        return await response.json();
    } catch (error) {
        console.error('[API] Ошибка при установке прав доступа:', error);
        throw error;
    }
} 