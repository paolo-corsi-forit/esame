const sqlite3 = require('sqlite3');
const sqlite = require('sqlite');

let db;

const initDb = async () => {
    if (db) {
        return db
    }
    db = await sqlite.open({
        filename: './db/app.db',
        driver: sqlite3.Database
    });
    console.log('Connected to SQLite');
    
    await db.get("PRAGMA foreign_keys = ON");
    await db.exec(`
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                api_key TEXT 
                );
            
            CREATE TABLE IF NOT EXISTS links (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                original_url TEXT NOT NULL,
                short_code TEXT UNIQUE NOT NULL,
                user_id INTEGER NOT NULL,
                expires_at DATETIME DEFAULT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id)
                ON DELETE CASCADE
            );
            
            CREATE TABLE IF NOT EXISTS clicks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                link_id INTEGER NOT NULL,
                clicked_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (link_id) REFERENCES links(id) 
                ON DELETE CASCADE
            );
        `)
        return db;

};

const getDb = () => {
    if (!db) {
        throw new Error('Database not initialized!')
    }
    return db
}

const closeDb = async () => {
    await db.close();
    return;
}

module.exports = { initDb, closeDb, getDb }