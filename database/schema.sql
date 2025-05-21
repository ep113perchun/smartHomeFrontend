-- Создание таблицы пользователей
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    roles VARCHAR(50) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL
);

-- Создание таблицы токенов
CREATE TABLE tokens (
    id BIGSERIAL PRIMARY KEY,
    access_token VARCHAR(255) UNIQUE NOT NULL,
    refresh_token VARCHAR(255) UNIQUE NOT NULL,
    user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL
);

-- Создаем индексы для оптимизации запросов
CREATE INDEX idx_tokens_access_token ON tokens(access_token);
CREATE INDEX idx_tokens_refresh_token ON tokens(refresh_token);
CREATE INDEX idx_tokens_user_id ON tokens(user_id);

-- Добавляем поле user_id в таблицы
ALTER TABLE rooms ADD COLUMN user_id BIGINT REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE scenarios ADD COLUMN user_id BIGINT REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE devices ADD COLUMN user_id BIGINT REFERENCES users(id) ON DELETE CASCADE;

-- Создаем индексы для оптимизации запросов
CREATE INDEX idx_rooms_user_id ON rooms(user_id);
CREATE INDEX idx_scenarios_user_id ON scenarios(user_id);
CREATE INDEX idx_devices_user_id ON devices(user_id);

-- Создание таблицы устройств
CREATE TABLE devices (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    status BOOLEAN DEFAULT false,
    type VARCHAR(50) NOT NULL,
    last_update TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    room_id VARCHAR(50) REFERENCES rooms(id) ON DELETE SET NULL,
    user_id BIGINT REFERENCES users(id) ON DELETE CASCADE
);

-- Создание таблицы комнат
CREATE TABLE rooms (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    color VARCHAR(50),
    user_id BIGINT REFERENCES users(id) ON DELETE CASCADE
);

-- Создание таблицы сценариев
CREATE TABLE scenarios (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    color VARCHAR(50) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    user_id BIGINT REFERENCES users(id) ON DELETE CASCADE
);

-- Создание таблицы связи сценариев с устройствами
CREATE TABLE scenario_devices (
    scenario_id VARCHAR(50) REFERENCES scenarios(id) ON DELETE CASCADE,
    device_id VARCHAR(50) REFERENCES devices(id) ON DELETE CASCADE,
    PRIMARY KEY (scenario_id, device_id)
);

-- Создание индексов для оптимизации запросов
CREATE INDEX idx_devices_room_id ON devices(room_id);
CREATE INDEX idx_devices_type ON devices(type);
CREATE INDEX idx_scenario_devices_device_id ON scenario_devices(device_id);

-- Создание представлений для удобного доступа к данным

-- Представление для получения полной информации об устройствах
CREATE VIEW devices_view AS
SELECT
    d.*,
    r.name as room_name,
    r.color as room_color,
    u.id as user_id,
    u.name as user_name
FROM devices d
LEFT JOIN rooms r ON d.room_id = r.id
LEFT JOIN users u ON d.user_id = u.id;

-- Представление для получения полной информации о сценариях
CREATE VIEW scenarios_view AS
SELECT
    s.*,
    u.id as user_id,
    u.name as user_name,
    json_agg(d.id) as device_ids,
    json_agg(d.name) as device_names
FROM scenarios s
LEFT JOIN users u ON s.user_id = u.id
LEFT JOIN scenario_devices sd ON s.id = sd.scenario_id
LEFT JOIN devices d ON sd.device_id = d.id
GROUP BY s.id, u.id, u.name;
