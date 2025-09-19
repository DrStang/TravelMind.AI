-- Create database with proper charset
CREATE DATABASE IF NOT EXISTS travelmind_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

-- Create user with proper permissions
CREATE USER IF NOT EXISTS 'travelmind'@'%' IDENTIFIED BY 'password';
GRANT ALL PRIVILEGES ON travelmind_db.* TO 'travelmind'@'%';
FLUSH PRIVILEGES;

-- Use the database
USE travelmind_db;

-- Enable event scheduler for cleanup tasks
SET GLOBAL event_scheduler = ON;

-- Create cleanup event
DELIMITER $$
CREATE EVENT IF NOT EXISTS cleanup_old_data
ON SCHEDULE EVERY 1 DAY
STARTS TIMESTAMP(CURDATE(), '02:00:00')
DO BEGIN
  -- Delete old analytics events (older than 90 days)
DELETE FROM analytics_events WHERE created_at < DATE_SUB(NOW(), INTERVAL 90 DAY);

-- Delete old AI conversations (older than 180 days)
DELETE FROM ai_conversations WHERE created_at < DATE_SUB(NOW(), INTERVAL 180 DAY);

-- Delete old user locations (older than 30 days)
DELETE FROM user_locations WHERE recorded_at < DATE_SUB(NOW(), INTERVAL 30 DAY);
END$$
DELIMITER ;