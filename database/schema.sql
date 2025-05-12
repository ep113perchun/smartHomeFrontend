-- Создание таблицы устройств
CREATE TABLE devices (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    status BOOLEAN DEFAULT false,
    type VARCHAR(50) NOT NULL,
    last_update TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    room_id VARCHAR(50) REFERENCES rooms(id) ON DELETE SET NULL
);

-- Создание таблицы комнат
CREATE TABLE rooms (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    color VARCHAR(50) NOT NULL
);

-- Создание таблицы сценариев
CREATE TABLE scenarios (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    color VARCHAR(50) NOT NULL,
    is_active BOOLEAN DEFAULT true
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

-- Создание триггеров для автоматического обновления updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_rooms_updated_at
    BEFORE UPDATE ON rooms
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_scenarios_updated_at
    BEFORE UPDATE ON scenarios
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Создание представлений для удобного доступа к данным

-- Представление для получения полной информации об устройствах
CREATE VIEW devices_view AS
SELECT
    d.*,
    r.name as room_name,
    r.color as room_color
FROM devices d
LEFT JOIN rooms r ON d.room_id = r.id;

-- Представление для получения полной информации о сценариях
CREATE VIEW scenarios_view AS
SELECT
    s.*,
    json_agg(d.id) as device_ids,
    json_agg(d.name) as device_names
FROM scenarios s
LEFT JOIN scenario_devices sd ON s.id = sd.scenario_id
LEFT JOIN devices d ON sd.device_id = d.id
GROUP BY s.id;
