import { state, createRoom, updateRoom, deleteRoom, createScenario, updateScenario, deleteScenario } from './state.js';
import { renderRooms, renderUnassignedDevices, renderScenarios } from './renderers.js';
import { roomColors, scenarioColors } from './constants.js';
import { 
    createScenario as apiCreateScenario, 
    updateScenario as apiUpdateScenario, 
    getDevices, 
    addDevice, 
    deleteDevice,
    getUsers,
    getDeviceAccess,
    setDeviceAccess
} from './api.js';

// Инициализация модальных окон
export function initializeModals() {
    const modalsContainer = document.getElementById('modalsContainer');
    
    // Добавляем стили для модальных окон
    const style = document.createElement('style');
    style.textContent = `
        .modal {
            display: none;
            opacity: 0;
            transition: opacity 0.3s ease-in-out;
        }
        
        .modal.show {
            display: flex;
            opacity: 1;
        }
        
        .modal.hidden {
            display: none;
            opacity: 0;
        }
    `;
    document.head.appendChild(style);
    
    // Добавить модальные окна в контейнер
    modalsContainer.innerHTML = `
        <!-- Модальное окно администратора -->
        <div id="adminModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 modal hidden">
            <div class="bg-darker rounded-xl p-6 w-4/5 max-w-4xl max-h-[90vh] flex flex-col">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="text-xl font-bold text-white">Настройки</h3>
                    <button class="close-modal text-gray-400 hover:text-white">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                
                <!-- Вкладки -->
                <div class="border-b border-gray-700">
                    <nav class="-mb-px flex space-x-8">
                        <button class="tab-button border-blue-500 text-blue-500 whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm" data-tab="devices">
                            Устройства
                        </button>
                        <button class="tab-button border-transparent text-gray-400 hover:text-gray-300 hover:border-gray-300 whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm" data-tab="access">
                            Права доступа
                        </button>
                    </nav>
                </div>

                <!-- Содержимое вкладок -->
                <div class="flex-1 overflow-y-auto">
                    <!-- Содержимое вкладки устройств -->
                    <div id="devices-tab" class="tab-content py-4">
                        <h4 class="text-lg font-medium text-white mb-4">Управление устройствами</h4>
                        
                        <!-- Форма добавления устройства -->
                        <div class="bg-gray-800 rounded-lg p-4 mb-6">
                            <h5 class="text-white font-medium mb-4">Добавить новое устройство</h5>
                            <div class="grid grid-cols-2 gap-4">
                                <div>
                                    <label class="block text-gray-300 mb-2">Название</label>
                                    <input type="text" id="deviceNameInput" class="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary">
                                </div>
                                <div>
                                    <label class="block text-gray-300 mb-2">Тип</label>
                                    <select id="deviceTypeInput" class="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary">
                                        <option value="light">Лампа</option>
                                        <option value="switch">Выключатель</option>
                                        <option value="sensor">Датчик</option>
                                    </select>
                                </div>
                                <div>
                                    <label class="block text-gray-300 mb-2">ID реле</label>
                                    <input type="number" id="deviceRelayIdInput" class="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary">
                                </div>
                                <div>
                                    <label class="block text-gray-300 mb-2">MAC адрес</label>
                                    <input type="text" id="deviceMacInput" class="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary" placeholder="00:11:22:33:44:55">
                                </div>
                            </div>
                            <div class="mt-4 flex justify-end">
                                <button id="addDeviceBtn" class="px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-700 transition">
                                    Добавить устройство
                                </button>
                            </div>
                        </div>

                        <!-- Список устройств -->
                        <div class="bg-gray-800 rounded-lg p-4">
                            <h5 class="text-white font-medium mb-4">Список устройств</h5>
                            <div id="devicesList" class="space-y-2">
                                <!-- Устройства будут добавлены динамически -->
                            </div>
                        </div>
                    </div>

                    <!-- Содержимое вкладки прав доступа -->
                    <div id="access-tab" class="tab-content hidden py-4">
                        <h4 class="text-lg font-medium text-white mb-4">Управление правами доступа</h4>
                        
                        <!-- Форма установки прав доступа -->
                        <div class="bg-gray-800 rounded-lg p-4 mb-6">
                            <h5 class="text-white font-medium mb-4">Установить права доступа</h5>
                            <div class="grid grid-cols-1 gap-4">
                                <div>
                                    <label class="block text-gray-300 mb-2">Устройство</label>
                                    <select id="deviceAccessSelect" class="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary">
                                        <option value="">Выберите устройство</option>
                                    </select>
                                </div>
                                <div>
                                    <label class="block text-gray-300 mb-2">Пользователи</label>
                                    <div id="usersCheckboxList" class="bg-gray-700 rounded-lg p-3 max-h-40 overflow-y-auto">
                                        <!-- Пользователи будут добавлены динамически -->
                                    </div>
                                </div>
                            </div>
                            <div class="mt-4 flex justify-end">
                                <button id="saveAccessBtn" class="px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-700 transition">
                                    Сохранить права доступа
                                </button>
                            </div>
                        </div>

                        <!-- Список прав доступа -->
                        <div class="bg-gray-800 rounded-lg p-4">
                            <h5 class="text-white font-medium mb-4">Текущие права доступа</h5>
                            <div id="accessList" class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <!-- Права доступа будут добавлены динамически -->
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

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

                <div class="mb-4">
                    <label class="block text-gray-300 mb-2">Текущие устройства</label>
                    <div id="currentScenarioDevicesList" class="bg-gray-800 rounded-lg p-3 max-h-40 overflow-y-auto mb-4">
                        <!-- Текущие устройства будут добавлены динамически -->
                    </div>
                </div>

                <div class="mb-6">
                    <label class="block text-gray-300 mb-2">Добавить устройства</label>
                    <div id="availableScenarioDevicesList" class="bg-gray-800 rounded-lg p-3 max-h-40 overflow-y-auto">
                        <!-- Доступные устройства будут добавлены динамически -->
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

        <!-- Модальное окно создания сценария -->
        <div id="newScenarioModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 modal">
            <div class="bg-darker rounded-xl p-6 w-full max-w-md">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="text-xl font-bold text-white">Создание сценария</h3>
                    <button class="close-modal text-gray-400 hover:text-white">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <div class="mb-4">
                    <label class="block text-gray-300 mb-2">Название сценария</label>
                    <input type="text" id="newScenarioNameInput" class="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary">
                </div>

                <div class="mb-4">
                    <label class="block text-gray-300 mb-2">Описание</label>
                    <textarea id="newScenarioDescriptionInput" class="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary" rows="2"></textarea>
                </div>

                <div class="mb-6">
                    <label class="block text-gray-300 mb-2">Выберите устройства</label>
                    <div id="newScenarioDevicesList" class="bg-gray-800 rounded-lg p-3 max-h-60 overflow-y-auto">
                        <!-- Устройства будут добавлены динамически -->
                    </div>
                </div>

                <div class="flex justify-end space-x-3">
                    <button class="cancel-modal px-4 py-2 rounded-lg border border-gray-600 text-white hover:bg-gray-700 transition">Отмена</button>
                    <button id="createScenarioBtn" class="px-4 py-2 rounded-lg bg-primary text-white hover:bg-blue-700 transition">Создать</button>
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

    // Переключение вкладок в модальном окне администратора
    const adminModal = document.getElementById('adminModal');
    if (adminModal) {
        const tabButtons = adminModal.querySelectorAll('.tab-button');
        const tabContents = adminModal.querySelectorAll('.tab-content');

        tabButtons.forEach(button => {
            button.addEventListener('click', () => {
                const tabId = button.dataset.tab;
                
                // Обновляем стили кнопок
                tabButtons.forEach(btn => {
                    btn.classList.remove('border-blue-500', 'text-blue-500');
                    btn.classList.add('text-gray-400', 'border-transparent');
                });
                button.classList.remove('text-gray-400', 'border-transparent');
                button.classList.add('border-blue-500', 'text-blue-500');

                // Показываем нужную вкладку
                tabContents.forEach(content => {
                    content.classList.add('hidden');
                });
                adminModal.querySelector(`#${tabId}-tab`).classList.remove('hidden');

                // Если открыта вкладка прав доступа, обновляем её содержимое
                if (tabId === 'access') {
                    updateAccessTab();
                }
            });
        });

        // Добавляем обработчик для кнопки сохранения прав доступа
        const saveAccessBtn = adminModal.querySelector('#saveAccessBtn');
        if (saveAccessBtn) {
            saveAccessBtn.addEventListener('click', async () => {
                const deviceSelect = adminModal.querySelector('#deviceAccessSelect');
                const selectedDeviceId = deviceSelect.value;
                
                if (!selectedDeviceId) {
                    alert('Пожалуйста, выберите устройство');
                    return;
                }

                const selectedUsers = Array.from(adminModal.querySelectorAll('#usersCheckboxList input[type="checkbox"]:checked'))
                    .map(checkbox => checkbox.value);

                try {
                    await setDeviceAccess(selectedDeviceId, selectedUsers);
                    alert('Права доступа успешно обновлены');
                    await updateAccessTab();
                } catch (error) {
                    console.error('[Modals] Ошибка при сохранении прав доступа:', error);
                    alert('Ошибка при сохранении прав доступа: ' + error.message);
                }
            });
        }
    }

    // Обработчики для кнопок добавления комнаты и сценария
    document.getElementById('addRoomBtn').addEventListener('click', () => {
        const modal = document.getElementById('addRoomModal');
        showModal(modal);
        updateDeviceSelectionList();
    });

    document.getElementById('addScenarioBtn').addEventListener('click', () => {
        console.log('[Modals] Нажата кнопка добавления сценария');
        openNewScenarioModal();
    });

    // Обработчик для кнопки создания сценария
    document.getElementById('createScenarioBtn').addEventListener('click', () => {
        console.log('[Modals] Создание нового сценария');
        
        const name = document.getElementById('newScenarioNameInput').value.trim();
        const description = document.getElementById('newScenarioDescriptionInput').value.trim();
        
        if (!name) {
            alert('Пожалуйста, введите название сценария');
            return;
        }

        // Получаем выбранные устройства
        const selectedDeviceIds = Array.from(document.querySelectorAll('#newScenarioDevicesList input[type="checkbox"]:checked'))
            .map(checkbox => checkbox.value);

        console.log('[Modals] Выбранные устройства:', selectedDeviceIds);

        // Выбираем случайный цвет для сценария
        const randomColor = scenarioColors[Math.floor(Math.random() * scenarioColors.length)];

        // Создаем новый сценарий
        apiCreateScenario({
            name,
            description,
            color: randomColor,
            deviceIds: selectedDeviceIds
        })
        .then(newScenario => {
            console.log('[Modals] Сценарий успешно создан:', newScenario);
            // Добавляем сценарий в состояние
            state.scenarios.push(newScenario);
            
            // Закрываем модальное окно
            hideModal(document.getElementById('newScenarioModal'));
            
            // Очищаем поля ввода
            document.getElementById('newScenarioNameInput').value = '';
            document.getElementById('newScenarioDescriptionInput').value = '';
            
            // Обновляем интерфейс
            renderScenarios();
        })
        .catch(error => {
            console.error('[Modals] Ошибка при создании сценария:', error);
            alert('Ошибка при создании сценария');
        });
    });

    // Обработчики для кнопок подтверждения
    document.getElementById('confirmAddRoomBtn').addEventListener('click', addRoom);
    document.getElementById('confirmAddScenarioBtn').addEventListener('click', addScenario);
    document.getElementById('saveRoomSettingsBtn').addEventListener('click', saveRoomSettings);
    document.getElementById('saveScenarioSettingsBtn').addEventListener('click', saveScenarioSettings);
    document.getElementById('deleteRoomBtn').addEventListener('click', deleteRoomHandler);
    document.getElementById('deleteScenarioBtn').addEventListener('click', async () => {
        const scenario = state.currentScenario;
        if (!scenario) {
            console.error('[Modals] Нет выбранного сценария для удаления');
            return;
        }

        if (confirm(`Вы уверены, что хотите удалить сценарий "${scenario.name}"?`)) {
            try {
                console.log('[Modals] Удаление сценария:', scenario.id);
                await deleteScenario(scenario.id);
                hideModal(document.getElementById('scenarioSettingsModal'));
                renderScenarios();
            } catch (error) {
                console.error('[Modals] Ошибка при удалении сценария:', error);
                alert('Ошибка при удалении сценария: ' + error.message);
            }
        }
    });

    // Добавляем обработчик для кнопки добавления устройства
    document.getElementById('addDeviceBtn').addEventListener('click', async () => {
        const name = document.getElementById('deviceNameInput').value.trim();
        const type = document.getElementById('deviceTypeInput').value;
        const relayId = parseInt(document.getElementById('deviceRelayIdInput').value);
        const mac = document.getElementById('deviceMacInput').value.trim();

        if (!name || !type || !relayId || !mac) {
            alert('Пожалуйста, заполните все поля');
            return;
        }

        try {
            const deviceData = {
                name,
                type,
                relayId,
                mac
            };

            const newDevice = await addDevice(deviceData);
            console.log('[Modals] Устройство успешно добавлено:', newDevice);

            // Добавляем устройство в состояние
            state.devices.push(newDevice);
            state.unassignedDevices.push(newDevice);

            // Очищаем поля ввода
            document.getElementById('deviceNameInput').value = '';
            document.getElementById('deviceRelayIdInput').value = '';
            document.getElementById('deviceMacInput').value = '';

            // Обновляем список устройств в модальном окне
            await updateDevicesList();
            // Обновляем список устройств на главной странице
            renderUnassignedDevices();
            renderRooms();
        } catch (error) {
            console.error('[Modals] Ошибка при добавлении устройства:', error);
            alert('Ошибка при добавлении устройства: ' + error.message);
        }
    });

    // Добавляем обработчик для вкладки прав доступа
    document.querySelector('[data-tab="access"]').addEventListener('click', async () => {
        await updateAccessTab();
    });
}

// Показать модальное окно
export function showModal(modal) {
    if (!modal) {
        console.error('[Modals] Модальное окно не найдено');
        return;
    }
    modal.classList.remove('hidden');
    modal.classList.add('show');

    // Если это админское модальное окно, обновляем список устройств
    if (modal.id === 'adminModal') {
        console.log('[Modals] Обновление списка устройств при открытии админского модального окна');
        updateDevicesList();
    }
}

// Скрыть модальное окно
function hideModal(modal) {
    if (!modal) {
        console.error('[Modals] Модальное окно не найдено');
        return;
    }
    modal.classList.add('hidden');
    modal.classList.remove('show');
}

// Инициализация остальных модальных окон
export function initializeAdditionalModals() {
    const modalsContainer = document.getElementById('modalsContainer');
    
    // Добавляем стили для модальных окон
    const style = document.createElement('style');
    style.textContent = `
        .modal {
            display: none;
            opacity: 0;
            transition: opacity 0.3s ease-in-out;
        }
        
        .modal.show {
            display: flex;
            opacity: 1;
        }
        
        .modal.hidden {
            display: none;
            opacity: 0;
        }
    `;
    document.head.appendChild(style);
    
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

                <div class="mb-4">
                    <label class="block text-gray-300 mb-2">Текущие устройства</label>
                    <div id="currentScenarioDevicesList" class="bg-gray-800 rounded-lg p-3 max-h-40 overflow-y-auto mb-4">
                        <!-- Текущие устройства будут добавлены динамически -->
                    </div>
                </div>

                <div class="mb-6">
                    <label class="block text-gray-300 mb-2">Добавить устройства</label>
                    <div id="availableScenarioDevicesList" class="bg-gray-800 rounded-lg p-3 max-h-40 overflow-y-auto">
                        <!-- Доступные устройства будут добавлены динамически -->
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

        <!-- Модальное окно создания сценария -->
        <div id="newScenarioModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 modal">
            <div class="bg-darker rounded-xl p-6 w-full max-w-md">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="text-xl font-bold text-white">Создание сценария</h3>
                    <button class="close-modal text-gray-400 hover:text-white">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <div class="mb-4">
                    <label class="block text-gray-300 mb-2">Название сценария</label>
                    <input type="text" id="newScenarioNameInput" class="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary">
                </div>

                <div class="mb-4">
                    <label class="block text-gray-300 mb-2">Описание</label>
                    <textarea id="newScenarioDescriptionInput" class="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary" rows="2"></textarea>
                </div>

                <div class="mb-6">
                    <label class="block text-gray-300 mb-2">Выберите устройства</label>
                    <div id="newScenarioDevicesList" class="bg-gray-800 rounded-lg p-3 max-h-60 overflow-y-auto">
                        <!-- Устройства будут добавлены динамически -->
                    </div>
                </div>

                <div class="flex justify-end space-x-3">
                    <button class="cancel-modal px-4 py-2 rounded-lg border border-gray-600 text-white hover:bg-gray-700 transition">Отмена</button>
                    <button id="createScenarioBtn" class="px-4 py-2 rounded-lg bg-primary text-white hover:bg-blue-700 transition">Создать</button>
                </div>
            </div>
        </div>
    `;

    // Добавить обработчики событий для модальных окон
    setupModalEventListeners();
}

// Обновить список устройств для выбора
function updateDeviceSelectionList() {
    console.log('[Modals] Обновление списка устройств для выбора');
    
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
    }
    
    // Обновляем список в модальном окне добавления сценария
    const scenarioContainer = document.querySelector('#addScenarioModal #scenarioDevicesList');
    if (scenarioContainer) {
        console.log('[Modals] Найден контейнер для устройств сценария');
        scenarioContainer.innerHTML = '';
        
        // Показываем все устройства (и привязанные, и непривязанные)
        const allDevices = [...state.unassignedDevices];
        state.rooms.forEach(room => {
            room.devices.forEach(device => {
                allDevices.push(device);
            });
        });
        
        allDevices.forEach(device => {
            const deviceElement = document.createElement('div');
            deviceElement.className = 'flex items-center justify-between py-2 px-3 hover:bg-gray-700 rounded-lg';
            deviceElement.innerHTML = `
                <div>
                    <span class="font-medium">${device.name}</span>
                    <p class="text-sm text-gray-400">ID: ${device.id}</p>
                </div>
                <input type="checkbox" class="rounded text-primary scenario-device-select" data-device="${device.id}">
            `;
            scenarioContainer.appendChild(deviceElement);
        });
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
    console.log('[Modals] Открытие настроек сценария:', scenarioName);
    const scenario = state.scenarios.find(s => s.name === scenarioName);
    if (!scenario) {
        console.error('[Modals] Сценарий не найден:', scenarioName);
        return;
    }

    state.currentScenario = scenario;
    
    // Заполняем поля модального окна
    document.getElementById('scenarioSettingsTitle').textContent = `Настройки сценария: ${scenario.name}`;
    document.getElementById('editScenarioNameInput').value = scenario.name;
    document.getElementById('editScenarioDescriptionInput').value = scenario.description || '';
    
    // Обновляем списки устройств
    const currentDevicesList = document.getElementById('currentScenarioDevicesList');
    const availableDevicesList = document.getElementById('availableScenarioDevicesList');
    
    // Очищаем списки
    currentDevicesList.innerHTML = '';
    availableDevicesList.innerHTML = '';
    
    // Получаем все устройства
    const allDevices = [...state.unassignedDevices];
    state.rooms.forEach(room => {
        room.devices.forEach(device => {
            allDevices.push(device);
        });
    });
    
    // Разделяем устройства на текущие и доступные
    const currentDeviceIds = new Set(scenario.devices ? scenario.devices.map(d => d.id) : []);
    
    // Сначала отображаем текущие устройства
    if (scenario.devices && Array.isArray(scenario.devices)) {
        scenario.devices.forEach(device => {
            const deviceElement = document.createElement('div');
            deviceElement.className = 'flex items-center justify-between p-2 bg-gray-700 rounded mb-2';
            deviceElement.innerHTML = `
                <div class="flex items-center">
                    <span class="text-white">${device.name}</span>
                    <span class="text-gray-400 text-sm ml-2">(${device.id})</span>
                </div>
            `;
            
            const removeButton = document.createElement('button');
            removeButton.className = 'ml-2 text-red-500 hover:text-red-400';
            removeButton.innerHTML = '<i class="fas fa-times"></i>';
            removeButton.onclick = () => removeDeviceFromScenario(device.id);
            deviceElement.appendChild(removeButton);
            
            currentDevicesList.appendChild(deviceElement);
        });
    }
    
    // Затем отображаем доступные устройства
    allDevices.forEach(device => {
        if (!currentDeviceIds.has(device.id)) {
            const deviceElement = document.createElement('div');
            deviceElement.className = 'flex items-center justify-between p-2 bg-gray-700 rounded mb-2';
            deviceElement.innerHTML = `
                <div class="flex items-center">
                    <span class="text-white">${device.name}</span>
                    <span class="text-gray-400 text-sm ml-2">(${device.id})</span>
                </div>
            `;
            
            const addButton = document.createElement('button');
            addButton.className = 'ml-2 text-green-500 hover:text-green-400';
            addButton.innerHTML = '<i class="fas fa-plus"></i>';
            addButton.onclick = () => addDeviceToScenario(device.id);
            deviceElement.appendChild(addButton);
            
            availableDevicesList.appendChild(deviceElement);
        }
    });
    
    // Показываем модальное окно
    const modal = document.getElementById('scenarioSettingsModal');
    showModal(modal);
}

function addDeviceToScenario(deviceId) {
    console.log('[Modals] Добавление устройства в сценарий:', deviceId);
    const scenario = state.currentScenario;
    if (!scenario) return;

    // Находим устройство среди всех устройств
    const device = [...state.unassignedDevices, ...state.rooms.flatMap(room => room.devices)]
        .find(d => d.id === deviceId);
    
    if (!device) {
        console.error('[Modals] Устройство не найдено:', deviceId);
        return;
    }

    // Добавляем устройство в сценарий
    if (!scenario.devices) {
        scenario.devices = [];
    }
    scenario.devices.push(device);
    
    // Обновляем отображение
    openScenarioSettings(scenario.name);
}

function removeDeviceFromScenario(deviceId) {
    console.log('[Modals] Удаление устройства из сценария:', deviceId);
    const scenario = state.currentScenario;
    if (!scenario) return;

    // Удаляем устройство из сценария
    scenario.devices = scenario.devices.filter(d => d.id !== deviceId);
    
    // Обновляем отображение
    openScenarioSettings(scenario.name);
}

function saveScenarioSettings() {
    const scenario = state.currentScenario;
    if (!scenario) return;

    const name = document.getElementById('editScenarioNameInput').value;
    const description = document.getElementById('editScenarioDescriptionInput').value;

    console.log('[Modals] Сохранение настроек сценария:', {
        id: scenario.id,
        name,
        description,
        color: scenario.color,
        deviceIds: scenario.devices ? scenario.devices.map(d => d.id) : []
    });

    // Отправляем запрос на обновление сценария
    apiUpdateScenario(scenario.id, {
        name,
        description,
        color: scenario.color,
        deviceIds: scenario.devices ? scenario.devices.map(d => d.id) : []
    })
    .then(updatedScenario => {
        console.log('[Modals] Сценарий успешно обновлен:', updatedScenario);
        // Обновляем состояние
        const index = state.scenarios.findIndex(s => s.id === scenario.id);
        if (index !== -1) {
            state.scenarios[index] = updatedScenario;
        }
        
        // Закрываем модальное окно
        hideModal(document.getElementById('scenarioSettingsModal'));
        
        // Обновляем интерфейс
        renderScenarios();
    })
    .catch(error => {
        console.error('[Modals] Ошибка при обновлении сценария:', error);
        alert('Ошибка при обновлении сценария: ' + error.message);
    });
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
        // Выбираем следующий цвет для комнаты
        const color = roomColors[state.currentColorIndex];
        state.currentColorIndex = (state.currentColorIndex + 1) % roomColors.length;

        // Создаем комнату
        const roomData = {
            name: roomName,
            color: color,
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

        await apiCreateScenario(scenarioData);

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

function openNewScenarioModal() {
    console.log('[Modals] Открытие модального окна создания сценария');
    
    // Очищаем поля ввода
    document.getElementById('newScenarioNameInput').value = '';
    document.getElementById('newScenarioDescriptionInput').value = '';
    
    // Обновляем список устройств
    updateNewScenarioDeviceList();
    
    // Показываем модальное окно
    const modal = document.getElementById('newScenarioModal');
    showModal(modal);
}

function updateNewScenarioDeviceList() {
    console.log('[Modals] Обновление списка устройств для нового сценария');
    console.log('[Modals] Текущие устройства в state:', state.devices);
    
    const deviceList = document.getElementById('newScenarioDevicesList');
    if (!deviceList) {
        console.error('[Modals] Не найден элемент #newScenarioDevicesList');
        return;
    }
    
    deviceList.innerHTML = '';
    
    // Показываем все устройства
    state.devices.forEach(device => {
        console.log('[Modals] Добавление устройства в список:', device);
        const div = document.createElement('div');
        div.className = 'flex items-center p-2 bg-gray-700 rounded mb-2';
        div.innerHTML = `
            <input type="checkbox" value="${device.id}" class="mr-2">
            <div>
                <span class="text-white">${device.name}</span>
                <span class="text-gray-400 text-sm ml-2">(${device.id})</span>
            </div>
        `;
        deviceList.appendChild(div);
    });
}

// Функция обновления списка устройств
async function updateDevicesList() {
    console.log('[Modals] Начало обновления списка устройств');
    const devicesList = document.getElementById('devicesList');
    if (!devicesList) {
        console.error('[Modals] Элемент devicesList не найден');
        return;
    }

    try {
        console.log('[Modals] Получение списка устройств с сервера');
        const devices = await getDevices();
        console.log('[Modals] Получены устройства:', devices);
        
        // Обновляем состояние
        state.devices = devices;
        state.unassignedDevices = devices.filter(device => !state.rooms.some(room => 
            room.devices.some(roomDevice => roomDevice.id === device.id)
        ));
        
        devicesList.innerHTML = '';

        devices.forEach(device => {
            console.log('[Modals] Добавление устройства в список:', device);
            const deviceElement = document.createElement('div');
            deviceElement.className = 'flex items-center justify-between p-3 bg-gray-700 rounded-lg';
            deviceElement.innerHTML = `
                <div>
                    <span class="text-white font-medium">${device.name}</span>
                    <p class="text-sm text-gray-400">Тип: ${device.type}, ID реле: ${device.relayId}, MAC: ${device.mac}</p>
                </div>
                <button class="delete-device-btn text-red-500 hover:text-red-400" data-device-id="${device.id}">
                    <i class="fas fa-trash"></i>
                </button>
            `;

            // Добавляем обработчик для кнопки удаления
            const deleteBtn = deviceElement.querySelector('.delete-device-btn');
            deleteBtn.addEventListener('click', async () => {
                if (confirm(`Вы уверены, что хотите удалить устройство "${device.name}"?`)) {
                    try {
                        await deleteDevice(device.id);
                        
                        // Удаляем устройство из состояния
                        state.devices = state.devices.filter(d => d.id !== device.id);
                        state.unassignedDevices = state.unassignedDevices.filter(d => d.id !== device.id);
                        
                        // Удаляем устройство из всех комнат
                        state.rooms.forEach(room => {
                            room.devices = room.devices.filter(d => d.id !== device.id);
                        });
                        
                        deviceElement.remove();
                        
                        // Обновляем все списки на главной странице
                        renderUnassignedDevices();
                        renderRooms();
                    } catch (error) {
                        console.error('[Modals] Ошибка при удалении устройства:', error);
                        alert('Ошибка при удалении устройства: ' + error.message);
                    }
                }
            });

            devicesList.appendChild(deviceElement);
        });
    } catch (error) {
        console.error('[Modals] Ошибка при получении списка устройств:', error);
        devicesList.innerHTML = '<p class="text-red-500">Ошибка при загрузке устройств</p>';
    }
}

// Обновляем список устройств при открытии модального окна
const adminModal = document.getElementById('adminModal');
if (adminModal) {
    adminModal.addEventListener('show', () => {
        updateDevicesList();
    });
}

// Функция обновления вкладки прав доступа
async function updateAccessTab() {
    try {
        // Получаем список устройств и пользователей
        const [devices, users, accessRights] = await Promise.all([
            getDevices(),
            getUsers(),
            getDeviceAccess()
        ]);

        // Обновляем список устройств в селекте
        const deviceSelect = document.getElementById('deviceAccessSelect');
        deviceSelect.innerHTML = '<option value="">Выберите устройство</option>';
        devices.forEach(device => {
            const option = document.createElement('option');
            option.value = device.id;
            option.textContent = device.name;
            deviceSelect.appendChild(option);
        });

        // Обновляем список пользователей (исключая admin)
        const usersList = document.getElementById('usersCheckboxList');
        usersList.innerHTML = '';
        users.filter(username => username !== 'admin').forEach(username => {
            const div = document.createElement('div');
            div.className = 'flex items-center py-2 hover:bg-gray-600 rounded px-2 transition-colors';
            div.innerHTML = `
                <label class="custom-checkbox flex items-center cursor-pointer">
                    <input type="checkbox" id="user_${username}" value="${username}" class="hidden">
                    <span class="checkbox-custom w-5 h-5 border-2 border-gray-400 rounded flex items-center justify-center mr-2 transition-colors">
                        <i class="fas fa-check text-white opacity-0 transition-opacity"></i>
                    </span>
                    <span class="text-white">${username}</span>
                </label>
            `;
            usersList.appendChild(div);

            // Добавляем обработчик для кастомного чекбокса
            const checkbox = div.querySelector('input[type="checkbox"]');
            const customCheckbox = div.querySelector('.checkbox-custom');
            const checkIcon = div.querySelector('.fa-check');

            checkbox.addEventListener('change', () => {
                if (checkbox.checked) {
                    customCheckbox.classList.add('bg-primary', 'border-primary');
                    checkIcon.classList.remove('opacity-0');
                } else {
                    customCheckbox.classList.remove('bg-primary', 'border-primary');
                    checkIcon.classList.add('opacity-0');
                }
            });
        });

        // Обновляем список прав доступа (исключая admin)
        const accessList = document.getElementById('accessList');
        accessList.innerHTML = '';

        // Создаем карточки для каждого пользователя (кроме admin)
        Object.entries(accessRights)
            .filter(([username]) => username !== 'admin')
            .forEach(([username, deviceIds]) => {
                const userCard = document.createElement('div');
                userCard.className = 'bg-gray-700 rounded-lg p-4 hover:bg-gray-600 transition-colors';
                
                const deviceNames = deviceIds.map(id => {
                    const device = devices.find(d => d.id === id);
                    return device ? device.name : id;
                });

                userCard.innerHTML = `
                    <div class="flex items-center justify-between mb-3">
                        <h6 class="text-white font-medium">${username}</h6>
                        <span class="text-sm text-gray-400">${deviceNames.length} устройств</span>
                    </div>
                    <div class="space-y-2">
                        ${deviceNames.length > 0 
                            ? deviceNames.map(name => `
                                <div class="flex items-center text-gray-300 bg-gray-800 rounded px-3 py-2">
                                    <i class="fas fa-microchip text-primary mr-2"></i>
                                    <span>${name}</span>
                                </div>
                            `).join('')
                            : '<div class="text-gray-400 text-center py-2">Нет доступных устройств</div>'
                        }
                    </div>
                `;
                
                accessList.appendChild(userCard);
            });
    } catch (error) {
        console.error('[Modals] Ошибка при обновлении вкладки прав доступа:', error);
        alert('Ошибка при загрузке данных: ' + error.message);
    }
} 