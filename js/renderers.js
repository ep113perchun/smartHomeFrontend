import { state } from './state.js';
import { roomColors, scenarioColors } from './constants.js';

// Отрисовать комнаты
export function renderRooms() {
    const roomsContainer = document.getElementById('roomsContainer');
    roomsContainer.innerHTML = '';

    state.rooms.forEach(room => {
        const nextColor = roomColors[(roomColors.indexOf(room.color) + 1) % roomColors.length];

        const roomHtml = `
            <div class="room-card bg-gradient-to-br from-${room.color} to-${nextColor}-800 rounded-xl p-6 shadow-lg">
                <div class="flex justify-between items-start mb-4">
                    <h3 class="text-xl font-bold text-white">${room.name}</h3>
                    <button class="text-white hover:text-gray-300 room-settings" data-room="${room.name}">
                        <i class="fas fa-ellipsis-v"></i>
                    </button>
                </div>

                ${room.devices.map((device, index) => `
                    <div class="flex items-center justify-between py-3 ${index !== room.devices.length - 1 ? `border-b border-${nextColor}-600` : ''}">
                        <span class="font-medium">${device.name}</span>
                        <label class="apple-switch">
                            <input type="checkbox" ${device.status ? 'checked' : ''} class="device-toggle" data-device="${device.id}">
                            <span class="apple-slider"></span>
                        </label>
                    </div>
                `).join('')}
            </div>
        `;

        roomsContainer.insertAdjacentHTML('beforeend', roomHtml);
    });
}

// Отрисовать непривязанные устройства
export function renderUnassignedDevices() {
    const unassignedDevicesContainer = document.getElementById('unassignedDevices');
    unassignedDevicesContainer.innerHTML = '';

    state.unassignedDevices.forEach(device => {
        const deviceHtml = `
            <div class="flex items-center justify-between py-2 px-3 bg-gray-800 rounded-lg">
                <div>
                    <span class="font-medium">${device.name}</span>
                    <p class="text-sm text-gray-400">ID: ${device.id}</p>
                </div>
                <label class="apple-switch">
                    <input type="checkbox" ${device.status ? 'checked' : ''} class="device-toggle" data-device="${device.id}">
                    <span class="apple-slider"></span>
                </label>
            </div>
        `;

        unassignedDevicesContainer.insertAdjacentHTML('beforeend', deviceHtml);
    });
}

// Отрисовать сценарии
export function renderScenarios() {
    const scenariosContainer = document.getElementById('scenariosContainer');
    scenariosContainer.innerHTML = '';

    state.scenarios.forEach(scenario => {
        const scenarioHtml = renderScenarioCard(scenario);
        scenariosContainer.insertAdjacentHTML('beforeend', scenarioHtml);
    });
}

function renderScenarioCard(scenario) {
    return `
        <div class="scenario-card bg-gradient-to-br from-${scenario.color}-600 to-${scenario.color}-800 rounded-xl p-6 shadow-lg"
             data-name="${scenario.name}">
            <div class="flex justify-between items-start mb-4">
                <h3 class="text-xl font-bold text-white">${scenario.name}</h3>
                <button class="text-white hover:text-gray-300 scenario-settings p-2 rounded-full hover:bg-white/10" data-scenario="${scenario.name}">
                    <i class="fas fa-ellipsis-v"></i>
                </button>
            </div>
            <p class="text-gray-300 mb-3">${scenario.description || ''}</p>
            <div class="flex items-center">
                <span class="text-sm text-gray-300">${scenario.devices ? scenario.devices.length : 0} ${scenario.devices && scenario.devices.length === 1 ? 'устройство' : scenario.devices && scenario.devices.length < 5 ? 'устройства' : 'устройств'}</span>
            </div>
        </div>
    `;
} 