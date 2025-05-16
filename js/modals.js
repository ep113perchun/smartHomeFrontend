import { state, createRoom, updateRoom, deleteRoom, createScenario, updateScenario, deleteScenario } from './state.js';
import { renderRooms, renderUnassignedDevices, renderScenarios } from './renderers.js';
import { roomColors, scenarioColors } from './constants.js';

// Инициализация модальных окон
export function initializeModals() {
    const modalsContainer = document.getElementById('modalsContainer');
    
    // Добавить модальные окна в контейнер
    modalsContainer.innerHTML = `
        <!-- Модальное окно добавления комнаты -->
        <div id="addRoomModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 modal">
            <div class="bg-darker rounded-xl p-6 w-full max-w-md">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="text-xl font-bold text-white">Добавить комнату</h3>
                    <button class="close-modal text-gray-400 hover:text-white">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <div class="mb-4">
                    <label class="block text-gray-300 mb-2">Название комнаты</label>
                    <input type="text" id="roomNameInput" class="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary">
                </div>

                <div class="mb-6">
                    <label class="block text-gray-300 mb-2">Выберите устройства</label>
                    <div id="roomDevicesList" class="bg-gray-800 rounded-lg p-3 max-h-60 overflow-y-auto">
                        <!-- Устройства будут добавлены динамически -->
                    </div>
                </div>

                <div class="flex justify-end space-x-3">
                    <button class="cancel-modal px-4 py-2 rounded-lg border border-gray-600 text-white hover:bg-gray-700 transition">Отмена</button>
                    <button id="confirmAddRoomBtn" class="px-4 py-2 rounded-lg bg-primary text-white hover:bg-blue-700 transition">Добавить</button>
                </div>
            </div>
        </div>

        <!-- Модальное окно добавления сценария -->
        <div id="addScenarioModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 modal">
            <div class="bg-darker rounded-xl p-6 w-full max-w-md">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="text-xl font-bold text-white">Добавить сценарий</h3>
                    <button class="close-modal text-gray-400 hover:text-white">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <div class="mb-4">
                    <label class="block text-gray-300 mb-2">Название сценария</label>
                    <input type="text" id="scenarioNameInput" class="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary">
                </div>

                <div class="mb-4">
                    <label class="block text-gray-300 mb-2">Описание</label>
                    <textarea id="scenarioDescriptionInput" class="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary" rows="2"></textarea>
                </div>

                <div class="mb-6">
                    <label class="block text-gray-300 mb-2">Выберите устройства</label>
                    <div id="scenarioDevicesList" class="bg-gray-800 rounded-lg p-3 max-h-60 overflow-y-auto">
                        <!-- Устройства будут добавлены динамически -->
                    </div>
                </div>

                <div class="flex justify-end space-x-3">
                    <button class="cancel-modal px-4 py-2 rounded-lg border border-gray-600 text-white hover:bg-gray-700 transition">Отмена</button>
                    <button id="confirmAddScenarioBtn" class="px-4 py-2 rounded-lg bg-primary text-white hover:bg-blue-700 transition">Добавить</button>
                </div>
            </div>
        </div>

        <!-- Модальное окно настроек комнаты -->
        <div id="roomSettingsModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 modal">
            <div class="bg-darker rounded-xl p-6 w-full max-w-md">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="text-xl font-bold text-white" id="roomSettingsTitle">Настройки комнаты</h3>
                    <button class="close-modal text-gray-400 hover:text-white">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <div class="mb-4">
                    <label class="block text-gray-300 mb-2">Название комнаты</label>
                    <input type="text" id="editRoomNameInput" class="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary">
                </div>

                <div class="mb-4">
                    <label class="block text-gray-300 mb-2">Текущие устройства</label>
                    <div id="currentRoomDevicesList" class="bg-gray-800 rounded-lg p-3 max-h-40 overflow-y-auto mb-4">
                        <!-- Текущие устройства будут добавлены динамически -->
                    </div>
                </div>

                <div class="mb-6">
                    <label class="block text-gray-300 mb-2">Добавить устройства</label>
                    <div id="availableDevicesList" class="bg-gray-800 rounded-lg p-3 max-h-40 overflow-y-auto">
                        <!-- Доступные устройства будут добавлены динамически -->
                    </div>
                </div>

                <div class="flex justify-between space-x-3">
                    <button id="deleteRoomBtn" class="px-4 py-2 rounded-lg border border-red-600 text-red-500 hover:bg-red-900 transition">
                        <i class="fas fa-trash mr-2"></i>Удалить комнату
                    </button>
                    <div class="flex space-x-3">
                        <button class="cancel-modal px-4 py-2 rounded-lg border border-gray-600 text-white hover:bg-gray-700 transition">Отмена</button>
                        <button id="saveRoomSettingsBtn" class="px-4 py-2 rounded-lg bg-primary text-white hover:bg-blue-700 transition">Сохранить</button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Модальное окно настроек сценария -->
        <div id="scenarioSettingsModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 modal">
            <div class="bg-darker rounded-xl p-6 w-full max-w-md">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="text-xl font-bold text-white" id="scenarioSettingsTitle">Настройки сценария</h3>
                    <button class="close-modal text-gray-400 hover:text-white">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <div class="mb-4">
                    <label class="block text-gray-300 mb-2">Название сценария</label>
                    <input type="text" id="editScenarioNameInput" class="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary">
                </div>

                <div class="mb-4">
                    <label class="block text-gray-300 mb-2">Описание</label>
                    <textarea id="editScenarioDescriptionInput" class="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary" rows="2"></textarea>
                </div>

                <div class="mb-6">
                    <label class="block text-gray-300 mb-2">Устройства в сценарии</label>
                    <div id="scenarioDevicesList" class="bg-gray-800 rounded-lg p-3 max-h-60 overflow-y-auto">
                        <!-- Устройства будут добавлены динамически -->
                    </div>
                </div>

                <div class="flex justify-between space-x-3">
                    <button id="deleteScenarioBtn" class="px-4 py-2 rounded-lg border border-red-600 text-red-500 hover:bg-red-900 transition">
                        <i class="fas fa-trash mr-2"></i>Удалить сценарий
                    </button>
                    <div class="flex space-x-3">
                        <button class="cancel-modal px-4 py-2 rounded-lg border border-gray-600 text-white hover:bg-gray-700 transition">Отмена</button>
                        <button id="saveScenarioSettingsBtn" class="px-4 py-2 rounded-lg bg-primary text-white hover:bg-blue-700 transition">Сохранить</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Добавить обработчики событий для модальных окон
    setupModalEventListeners();
}

// Настройка обработчиков событий для модальных окон
function setupModalEventListeners() {
    // Обработчики закрытия модальных окон
    document.querySelectorAll('.close-modal, .cancel-modal').forEach(button => {
        button.addEventListener('click', () => {
            const modal = button.closest('.modal');
            hideModal(modal);
        });
    });

    // Закрытие модальных окон при клике вне их
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                hideModal(modal);
            }
        });
    });

    // Обработчики для кнопок добавления комнаты и сценария
    document.getElementById('addRoomBtn').addEventListener('click', () => {
        const modal = document.getElementById('addRoomModal');
        showModal(modal);
        updateDeviceSelectionList();
    });

    document.getElementById('addScenarioBtn').addEventListener('click', () => {
        const modal = document.getElementById('addScenarioModal');
        showModal(modal);
    });

    // Обработчики для кнопок подтверждения
    document.getElementById('confirmAddRoomBtn').addEventListener('click', addRoom);
    document.getElementById('confirmAddScenarioBtn').addEventListener('click', addScenario);
    document.getElementById('saveRoomSettingsBtn').addEventListener('click', saveRoomSettings);
    document.getElementById('saveScenarioSettingsBtn').addEventListener('click', saveScenarioSettings);
    document.getElementById('deleteRoomBtn').addEventListener('click', deleteRoomHandler);
    document.getElementById('deleteScenarioBtn').addEventListener('click', deleteScenario);
}

// Показать модальное окно
function showModal(modal) {
    modal.classList.add('show');
}

// Скрыть модальное окно
function hideModal(modal) {
    modal.classList.remove('show');
}

// Обновить список устройств для выбора
function updateDeviceSelectionList() {
    console.log('[Modals] Обновление списка устройств для выбора');
    console.log('[Modals] Доступные устройства:', state.unassignedDevices);
    
    // Обновляем список в модальном окне добавления комнаты
    const roomContainer = document.querySelector('#addRoomModal #roomDevicesList');
    if (roomContainer) {
        console.log('[Modals] Найден контейнер для устройств комнаты');
        roomContainer.innerHTML = '';
        state.unassignedDevices.forEach(device => {
            const deviceElement = document.createElement('div');
            deviceElement.className = 'flex items-center justify-between py-2 px-3 hover:bg-gray-700 rounded-lg';
            deviceElement.innerHTML = `
                <div>
                    <span class="font-medium">${device.name}</span>
                    <p class="text-sm text-gray-400">ID: ${device.id}</p>
                </div>
                <input type="checkbox" class="rounded text-primary device-select" data-device="${device.id}">
            `;
            roomContainer.appendChild(deviceElement);
        });
    } else {
        console.log('[Modals] Контейнер для устройств комнаты не найден');
    }
    
    // Обновляем список в модальном окне добавления сценария
    const scenarioContainer = document.querySelector('#addScenarioModal #scenarioDevicesList');
    if (scenarioContainer) {
        console.log('[Modals] Найден контейнер для устройств сценария');
        scenarioContainer.innerHTML = '';
        state.unassignedDevices.forEach(device => {
            const deviceElement = document.createElement('div');
            deviceElement.className = 'flex items-center justify-between py-2 px-3 hover:bg-gray-700 rounded-lg';
            deviceElement.innerHTML = `
                <div>
                    <span class="font-medium">${device.name}</span>
                    <p class="text-sm text-gray-400">ID: ${device.id}</p>
                </div>
                <input type="checkbox" class="rounded text-primary device-select" data-device="${device.id}">
            `;
            scenarioContainer.appendChild(deviceElement);
        });
    } else {
        console.log('[Modals] Контейнер для устройств сценария не найден');
    }
}

// Открыть модальное окно добавления комнаты
export function openAddRoomModal() {
    const modal = document.getElementById('addRoomModal');
    const nameInput = document.getElementById('roomNameInput');
    nameInput.value = '';
    
    // Обновляем список доступных устройств
    updateDeviceSelectionList();
    
    showModal(modal);
}

// Открыть модальное окно добавления сценария
export function openAddScenarioModal() {
    const modal = document.getElementById('addScenarioModal');
    const nameInput = document.getElementById('scenarioNameInput');
    const descriptionInput = document.getElementById('scenarioDescriptionInput');
    nameInput.value = '';
    descriptionInput.value = '';
    
    // Обновляем список доступных устройств
    updateDeviceSelectionList();
    
    showModal(modal);
}

// Открыть настройки комнаты
export function openRoomSettings(roomName) {
    const room = state.rooms.find(r => r.name === roomName);
    if (!room) return;

    state.currentEditedRoom = room;
    const modal = document.getElementById('roomSettingsModal');
    const title = modal.querySelector('#roomSettingsTitle');
    const nameInput = modal.querySelector('#editRoomNameInput');
    const currentDevicesList = modal.querySelector('#currentRoomDevicesList');
    const availableDevicesList = modal.querySelector('#availableDevicesList');

    title.textContent = `Настройки: ${room.name}`;
    nameInput.value = room.name;

    // Заполнить список текущих устройств
    currentDevicesList.innerHTML = '';
    room.devices.forEach(device => {
        const deviceElement = document.createElement('div');
        deviceElement.className = 'flex items-center justify-between py-2 px-3 hover:bg-gray-700 rounded-lg mb-2';
        deviceElement.innerHTML = `
            <div>
                <span class="font-medium">${device.name}</span>
                <p class="text-sm text-gray-400">ID: ${device.id}</p>
            </div>
            <button class="remove-device-btn text-red-500 hover:text-red-400" data-device="${device.id}">
                <i class="fas fa-times"></i>
            </button>
        `;
        currentDevicesList.appendChild(deviceElement);
    });

    // Заполнить список доступных устройств
    availableDevicesList.innerHTML = '';
    state.unassignedDevices.forEach(device => {
        const deviceElement = document.createElement('div');
        deviceElement.className = 'flex items-center justify-between py-2 px-3 hover:bg-gray-700 rounded-lg mb-2';
        deviceElement.innerHTML = `
            <div>
                <span class="font-medium">${device.name}</span>
                <p class="text-sm text-gray-400">ID: ${device.id}</p>
            </div>
            <button class="add-device-btn text-green-500 hover:text-green-400" data-device="${device.id}">
                <i class="fas fa-plus"></i>
            </button>
        `;
        availableDevicesList.appendChild(deviceElement);
    });

    // Добавить обработчики для кнопок удаления устройств
    currentDevicesList.querySelectorAll('.remove-device-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const deviceId = btn.dataset.device;
            removeDeviceFromRoom(room, deviceId);
        });
    });

    // Добавить обработчики для кнопок добавления устройств
    availableDevicesList.querySelectorAll('.add-device-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const deviceId = btn.dataset.device;
            addDeviceToRoom(room, deviceId);
        });
    });

    showModal(modal);
}

// Добавить устройство в комнату
function addDeviceToRoom(room, deviceId) {
    console.log('[Modals] Добавление устройства в комнату:', { room: room.name, deviceId });
    
    // Находим устройство в списке непривязанных
    const device = state.unassignedDevices.find(d => d.id === deviceId);
    if (!device) return;

    // Добавляем устройство в комнату
    room.devices.push(device);
    
    // Удаляем устройство из списка непривязанных
    state.unassignedDevices = state.unassignedDevices.filter(d => d.id !== deviceId);
    
    // Обновляем интерфейс
    renderRooms();
    renderUnassignedDevices();
    
    // Обновляем списки в модальном окне
    openRoomSettings(room.name);
}

// Открыть настройки сценария
export function openScenarioSettings(scenarioName) {
    const scenario = state.scenarios.find(s => s.name === scenarioName);
    if (!scenario) return;

    state.currentEditedScenario = scenario;
    const modal = document.getElementById('scenarioSettingsModal');
    const title = modal.querySelector('#scenarioSettingsTitle');
    const nameInput = modal.querySelector('#editScenarioNameInput');
    const descriptionInput = modal.querySelector('#editScenarioDescriptionInput');
    const devicesList = modal.querySelector('#scenarioDevicesList');

    title.textContent = `Настройки: ${scenario.name}`;
    nameInput.value = scenario.name;
    descriptionInput.value = scenario.description;

    // Заполнить список устройств
    devicesList.innerHTML = '';
    scenario.devices.forEach(deviceId => {
        // Найти устройство по ID
        let device = null;
        let roomName = null;

        // Поиск в комнатах
        for (const room of state.rooms) {
            const foundDevice = room.devices.find(d => d.id === deviceId);
            if (foundDevice) {
                device = foundDevice;
                roomName = room.name;
                break;
            }
        }

        // Если не найдено в комнатах, поиск в непривязанных устройствах
        if (!device) {
            const foundDevice = state.unassignedDevices.find(d => d.id === deviceId);
            if (foundDevice) {
                device = foundDevice;
                roomName = "Не привязан";
            }
        }

        if (device) {
            const deviceElement = document.createElement('div');
            deviceElement.className = 'flex items-center justify-between py-2 px-3 hover:bg-gray-700 rounded-lg mb-2';
            deviceElement.innerHTML = `
                <div>
                    <span class="font-medium">${device.name}</span>
                    <p class="text-sm text-gray-400">${roomName ? `(${roomName})` : ''} ID: ${device.id}</p>
                </div>
                <button class="remove-device-btn text-red-500 hover:text-red-400" data-device="${device.id}">
                    <i class="fas fa-times"></i>
                </button>
            `;
            devicesList.appendChild(deviceElement);
        }
    });

    // Добавить обработчики для кнопок удаления устройств
    devicesList.querySelectorAll('.remove-device-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const deviceId = btn.dataset.device;
            removeDeviceFromScenario(scenario, deviceId);
        });
    });

    showModal(modal);
}

// Добавить новую комнату
async function addRoom() {
    const nameInput = document.getElementById('roomNameInput');
    const roomName = nameInput.value.trim();

    if (!roomName) {
        alert('Введите название комнаты');
        return;
    }

    if (state.rooms.some(room => room.name === roomName)) {
        alert('Комната с таким названием уже существует');
        return;
    }

    // Получить выбранные устройства
    const selectedDeviceIds = [];
    const selectedCheckboxes = document.querySelectorAll('#addRoomModal .device-select:checked');

    selectedCheckboxes.forEach(checkbox => {
        const deviceId = checkbox.dataset.device;
        selectedDeviceIds.push(deviceId);
    });

    if (selectedDeviceIds.length === 0) {
        alert('Выберите хотя бы одно устройство');
        return;
    }

    try {
        // Выбрать случайный цвет для комнаты
        const randomColor = roomColors[Math.floor(Math.random() * roomColors.length)];

        // Создаем комнату
        const roomData = {
            name: roomName,
            color: randomColor,
            deviceIds: selectedDeviceIds
        };

        console.log('[Modals] Отправка данных для создания комнаты:', roomData);
        const newRoom = await createRoom(roomData);
        console.log('[Modals] Получен ответ от сервера:', newRoom);

        // Обновляем интерфейс
        renderRooms();
        renderUnassignedDevices();
        hideModal(document.getElementById('addRoomModal'));
        nameInput.value = '';
    } catch (error) {
        console.error('[Modals] Ошибка при создании комнаты:', error);
        alert('Не удалось создать комнату. Пожалуйста, попробуйте снова.');
    }
}

// Добавить новый сценарий
async function addScenario() {
    const nameInput = document.getElementById('scenarioNameInput');
    const descriptionInput = document.getElementById('scenarioDescriptionInput');
    const scenarioName = nameInput.value.trim();

    if (!scenarioName) {
        alert('Введите название сценария');
        return;
    }

    if (state.scenarios.some(scenario => scenario.name === scenarioName)) {
        alert('Сценарий с таким названием уже существует');
        return;
    }

    // Получить выбранные устройства
    const selectedDevices = [];
    const selectedCheckboxes = document.querySelectorAll('#addScenarioModal .scenario-device-select:checked');

    selectedCheckboxes.forEach(checkbox => {
        const deviceId = checkbox.dataset.device;
        selectedDevices.push(deviceId);
    });

    if (selectedDevices.length === 0) {
        alert('Выберите хотя бы одно устройство');
        return;
    }

    try {
        // Выбрать случайный цвет для сценария
        const randomColor = scenarioColors[Math.floor(Math.random() * scenarioColors.length)];

        // Создаем сценарий
        const scenarioData = {
            name: scenarioName,
            description: descriptionInput.value.trim(),
            color: randomColor,
            devices: selectedDevices
        };

        await createScenario(scenarioData);

        // Обновляем интерфейс
        renderScenarios();
        hideModal(document.getElementById('addScenarioModal'));
        nameInput.value = '';
        descriptionInput.value = '';
    } catch (error) {
        console.error('Ошибка при создании сценария:', error);
        alert('Не удалось создать сценарий. Пожалуйста, попробуйте снова.');
    }
}

// Сохранить настройки комнаты
async function saveRoomSettings() {
    const room = state.currentEditedRoom;
    if (!room) return;

    const newName = document.getElementById('editRoomNameInput').value.trim();
    if (!newName) {
        alert('Пожалуйста, введите название комнаты');
        return;
    }

    try {
        // Обновляем название комнаты
        room.name = newName;

        // Обновляем комнату на сервере
        await updateRoom(room.id, {
            name: room.name,
            color: room.color,
            deviceIds: room.devices.map(d => d.id) // Отправляем только ID устройств
        });

        // Обновляем интерфейс
        renderRooms();
        renderUnassignedDevices();

        // Закрываем модальное окно
        hideModal(document.getElementById('roomSettingsModal'));
    } catch (error) {
        console.error('Ошибка при сохранении настроек комнаты:', error);
        alert('Не удалось сохранить настройки комнаты. Пожалуйста, попробуйте снова.');
    }
}

// Сохранить настройки сценария
async function saveScenarioSettings() {
    if (!state.currentEditedScenario) return;

    const nameInput = document.getElementById('editScenarioNameInput');
    const descriptionInput = document.getElementById('editScenarioDescriptionInput');
    const newName = nameInput.value.trim();

    if (!newName) {
        alert('Введите название сценария');
        return;
    }

    if (state.scenarios.some(scenario => scenario.name === newName && scenario !== state.currentEditedScenario)) {
        alert('Сценарий с таким названием уже существует');
        return;
    }

    try {
        await updateScenario(state.currentEditedScenario.id, {
            name: newName,
            description: descriptionInput.value.trim()
        });
        renderScenarios();
        hideModal(document.getElementById('scenarioSettingsModal'));
    } catch (error) {
        console.error('Ошибка при обновлении сценария:', error);
        alert('Не удалось обновить сценарий. Пожалуйста, попробуйте снова.');
    }
}

// Удалить комнату
async function deleteRoomHandler() {
    if (!state.currentEditedRoom) return;

    if (confirm(`Вы уверены, что хотите удалить комнату "${state.currentEditedRoom.name}"?`)) {
        try {
            await deleteRoom(state.currentEditedRoom.id);
            renderRooms();
            renderUnassignedDevices();
            hideModal(document.getElementById('roomSettingsModal'));
        } catch (error) {
            console.error('Ошибка при удалении комнаты:', error);
            alert('Не удалось удалить комнату. Пожалуйста, попробуйте снова.');
        }
    }
}

// Удалить сценарий
// async function deleteScenario() {
//     if (!state.currentEditedScenario) return;
//
//     if (confirm(`Вы уверены, что хотите удалить сценарий "${state.currentEditedScenario.name}"?`)) {
//         try {
//             await deleteScenario(state.currentEditedScenario.id);
//             renderScenarios();
//             hideModal(document.getElementById('scenarioSettingsModal'));
//         } catch (error) {
//             console.error('Ошибка при удалении сценария:', error);
//             alert('Не удалось удалить сценарий. Пожалуйста, попробуйте снова.');
//         }
//     }
// }

// Удалить устройство из комнаты
function removeDeviceFromRoom(room, deviceId) {
    console.log('[Modals] Удаление устройства из комнаты:', { room: room.name, deviceId });
    
    // Находим устройство в комнате
    const device = room.devices.find(d => d.id === deviceId);
    if (!device) return;

    // Удаляем устройство из комнаты
    room.devices = room.devices.filter(d => d.id !== deviceId);
    
    // Добавляем устройство в список непривязанных
    state.unassignedDevices.push(device);
    
    // Обновляем интерфейс
    renderRooms();
    renderUnassignedDevices();
    
    // Обновляем списки в модальном окне
    openRoomSettings(room.name);
}

// Удалить устройство из сценария
function removeDeviceFromScenario(scenario, deviceId) {
    const deviceIndex = scenario.devices.findIndex(d => d === deviceId);
    if (deviceIndex === -1) return;

    // Удалить устройство из сценария
    scenario.devices.splice(deviceIndex, 1);

    // Обновить интерфейс
    renderScenarios();

    // Если сценарий пустой, удалить его
    if (scenario.devices.length === 0) {
        const scenarioIndex = state.scenarios.findIndex(s => s.name === scenario.name);
        if (scenarioIndex !== -1) {
            state.scenarios.splice(scenarioIndex, 1);
            renderScenarios();
            hideModal(document.getElementById('scenarioSettingsModal'));
        }
    } else {
        // Обновить список устройств в модальном окне
        openScenarioSettings(scenario.name);
    }
} 