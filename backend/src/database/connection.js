// src/database/connection.js - MariaDB Connection Management
const mariadb = require('mariadb');
const logger = require('../utils/logger');

class DatabaseConnection {
    constructor() {
        this.pool = null;
        this.isInitialized = false;
    }

    async initialize() {
        try {
            this.pool = mariadb.createPool({
                host: process.env.DB_HOST || 'localhost',
                port: process.env.DB_PORT || 3306,
                user: process.env.DB_USER || 'travelmind',
                password: process.env.DB_PASSWORD || 'password',
                database: process.env.DB_NAME || 'travelmind_db',
                connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT) || 20,
                acquireTimeout: 30000,
                timeout: 30000,
                charset: 'utf8mb4',
                collation: 'utf8mb4_unicode_ci',
                timezone: 'UTC',
                dateStrings: false,
                supportBigNumbers: true,
                bigNumberStrings: false,
                trace: process.env.NODE_ENV === 'development',

                // SSL configuration for production
                ...(process.env.NODE_ENV === 'production' && {
                    ssl: {
                        rejectUnauthorized: false
                    }
                })
            });

            // Test connection
            await this.testConnection();

            // Run migrations
            await this.runMigrations();

            this.isInitialized = true;
            logger.info('MariaDB connection pool initialized successfully');

        } catch (error) {
            logger.error('Failed to initialize database connection:', error);
            throw error;
        }
    }

    async testConnection() {
        try {
            const conn = await this.pool.getConnection();
            const result = await conn.query('SELECT 1 as connected');
            await conn.release();
            return result.length > 0;
        } catch (error) {
            logger.error('Database connection test failed:', error);
            return false;
        }
    }

    async query(sql, params = []) {
        if (!this.isInitialized) {
            throw new Error('Database not initialized');
        }

        let conn;
        try {
            conn = await this.pool.getConnection();
            const result = await conn.query(sql, params);
            return result;
        } catch (error) {
            logger.error('Database query error:', { sql, params, error: error.message });
            throw error;
        } finally {
            if (conn) await conn.release();
        }
    }

    async transaction(callback) {
        if (!this.isInitialized) {
            throw new Error('Database not initialized');
        }

        let conn;
        try {
            conn = await this.pool.getConnection();
            await conn.beginTransaction();

            const result = await callback(conn);

            await conn.commit();
            return result;
        } catch (error) {
            if (conn) {
                try {
                    await conn.rollback();
                } catch (rollbackError) {
                    logger.error('Rollback failed:', rollbackError);
                }
            }
            logger.error('Transaction failed:', error);
            throw error;
        } finally {
            if (conn) await conn.release();
        }
    }

    async runMigrations() {
        const migrations = [
            // Users table
            `CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        first_name VARCHAR(100),
        last_name VARCHAR(100),
        avatar_url TEXT,
        preferences JSON,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        last_login_at TIMESTAMP NULL,
        is_active BOOLEAN DEFAULT TRUE,
        
        INDEX idx_email (email),
        INDEX idx_active (is_active),
        INDEX idx_created (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

            // Trips table
            `CREATE TABLE IF NOT EXISTS trips (
        id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
        user_id VARCHAR(36) NOT NULL,
        title VARCHAR(255) NOT NULL,
        destination VARCHAR(255) NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        budget DECIMAL(10,2),
        status ENUM('planning', 'active', 'completed', 'cancelled') DEFAULT 'planning',
        itinerary JSON,
        preferences JSON,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_user_id (user_id),
        INDEX idx_status (status),
        INDEX idx_dates (start_date, end_date),
        INDEX idx_destination (destination)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

            // Memories table
            `CREATE TABLE IF NOT EXISTS memories (
        id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
        user_id VARCHAR(36) NOT NULL,
        trip_id VARCHAR(36),
        title VARCHAR(255) NOT NULL,
        description TEXT,
        location_name VARCHAR(255),
        latitude DECIMAL(10, 8),
        longitude DECIMAL(11, 8),
        photo_urls JSON,
        tags JSON,
        rating TINYINT CHECK (rating >= 1 AND rating <= 5),
        memory_date TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE SET NULL,
        INDEX idx_user_id (user_id),
        INDEX idx_trip_id (trip_id),
        INDEX idx_location (latitude, longitude),
        INDEX idx_memory_date (memory_date),
        FULLTEXT idx_search (title, description, location_name)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

            // Bookings table
            `CREATE TABLE IF NOT EXISTS bookings (
        id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
        user_id VARCHAR(36) NOT NULL,
        trip_id VARCHAR(36),
        booking_type ENUM('flight', 'hotel', 'restaurant', 'activity', 'transport') NOT NULL,
        provider VARCHAR(255),
        booking_reference VARCHAR(255),
        title VARCHAR(255) NOT NULL,
        description TEXT,
        location JSON,
        booking_date TIMESTAMP NOT NULL,
        start_datetime TIMESTAMP,
        end_datetime TIMESTAMP,
        price DECIMAL(10,2),
        currency VARCHAR(3) DEFAULT 'USD',
        status ENUM('pending', 'confirmed', 'cancelled', 'completed') DEFAULT 'pending',
        booking_data JSON,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE SET NULL,
        INDEX idx_user_id (user_id),
        INDEX idx_trip_id (trip_id),
        INDEX idx_type (booking_type),
        INDEX idx_status (status),
        INDEX idx_dates (start_datetime, end_datetime)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

            // AI Conversations table
            `CREATE TABLE IF NOT EXISTS ai_conversations (
        id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
        user_id VARCHAR(36) NOT NULL,
        trip_id VARCHAR(36),
        user_message TEXT NOT NULL,
        ai_response TEXT NOT NULL,
        context JSON,
        model_used VARCHAR(100),
        response_time_ms INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE SET NULL,
        INDEX idx_user_id (user_id),
        INDEX idx_trip_id (trip_id),
        INDEX idx_created (created_at),
        FULLTEXT idx_messages (user_message, ai_response)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

            // User Locations table (for real-time tracking)
            `CREATE TABLE IF NOT EXISTS user_locations (
        id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
        user_id VARCHAR(36) NOT NULL,
        latitude DECIMAL(10, 8) NOT NULL,
        longitude DECIMAL(11, 8) NOT NULL,
        accuracy FLOAT,
        address VARCHAR(500),
        city VARCHAR(100),
        country VARCHAR(100),
        recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_user_id (user_id),
        INDEX idx_location (latitude, longitude),
        INDEX idx_recorded (recorded_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

            // Analytics Events table
            `CREATE TABLE IF NOT EXISTS analytics_events (
        id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
        user_id VARCHAR(36),
        trip_id VARCHAR(36),
        event_type VARCHAR(100) NOT NULL,
        event_data JSON,
        session_id VARCHAR(255),
        user_agent TEXT,
        ip_address VARCHAR(45),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE SET NULL,
        INDEX idx_user_id (user_id),
        INDEX idx_trip_id (trip_id),
        INDEX idx_event_type (event_type),
        INDEX idx_created (created_at),
        INDEX idx_session (session_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

            // Notifications table
            `CREATE TABLE IF NOT EXISTS notifications (
        id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
        user_id VARCHAR(36) NOT NULL,
        title VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        type ENUM('info', 'success', 'warning', 'error', 'weather', 'booking') DEFAULT 'info',
        priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
        is_read BOOLEAN DEFAULT FALSE,
        action_url TEXT,
        data JSON,
        expires_at TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_user_id (user_id),
        INDEX idx_read (is_read),
        INDEX idx_priority (priority),
        INDEX idx_created (created_at),
        INDEX idx_expires (expires_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
        ];

        logger.info('Running database migrations...');

        for (const migration of migrations) {
            try {
                await this.query(migration);
            } catch (error) {
                logger.error('Migration failed:', { migration: migration.substring(0, 100) + '...', error: error.message });
                throw error;
            }
        }

        logger.info('Database migrations completed successfully');
    }

    async close() {
        if (this.pool) {
            try {
                await this.pool.end();
                logger.info('Database connection pool closed');
            } catch (error) {
                logger.error('Error closing database connection pool:', error);
            }
        }
    }

    // Utility methods for common operations
    async findById(table, id) {
        const result = await this.query(`SELECT * FROM ${table} WHERE id = ?`, [id]);
        return result[0] || null;
    }

    async findByField(table, field, value) {
        const result = await this.query(`SELECT * FROM ${table} WHERE ${field} = ?`, [value]);
        return result[0] || null;
    }

    async insert(table, data) {
        const fields = Object.keys(data);
        const values = Object.values(data);
        const placeholders = fields.map(() => '?').join(', ');
        const fieldList = fields.join(', ');

        const result = await this.query(
            `INSERT INTO ${table} (${fieldList}) VALUES (${placeholders})`,
            values
        );

        return result.insertId || result.meta?.insertId;
    }

    async update(table, id, data) {
        const fields = Object.keys(data);
        const values = Object.values(data);
        const setClause = fields.map(field => `${field} = ?`).join(', ');

        const result = await this.query(
            `UPDATE ${table} SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
            [...values, id]
        );

        return result.affectedRows > 0;
    }

    async delete(table, id) {
        const result = await this.query(`DELETE FROM ${table} WHERE id = ?`, [id]);
        return result.affectedRows > 0;
    }

    // Pagination helper
    async paginate(query, params, page = 1, limit = 10) {
        const offset = (page - 1) * limit;

        // Get total count
        const countQuery = query.replace(/SELECT .+ FROM/, 'SELECT COUNT(*) as total FROM');
        const countResult = await this.query(countQuery, params);
        const total = countResult[0].total;

        // Get paginated results
        const paginatedQuery = `${query} LIMIT ${limit} OFFSET ${offset}`;
        const results = await this.query(paginatedQuery, params);

        return {
            data: results,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
                hasNext: page < Math.ceil(total / limit),
                hasPrev: page > 1
            }
        };
    }
}

// Export singleton instance
const database = new DatabaseConnection();
module.exports = database;