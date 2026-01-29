const { getDb } = require('../config/db');
const bcrypt = require('bcrypt');
const crypto = require('crypto');

const { v4: uuidv4 } = require('uuid')

const User = {
    get db() {
        return getDb();
    },

    async getByUsername(username) {
        const user = await this.db.get('SELECT * FROM users WHERE username = ?', [username]);
        return user;
    },

    async create(username, password) {
        const apiKey = uuidv4();

        const hashedKey = crypto.createHash('sha256').update(apiKey).digest('hex');

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await this.db.run('INSERT INTO users (username, password, api_key)  VALUES (?, ?, ?)', [username, hashedPassword, hashedKey]);
        result.apiKey = apiKey;
        return result;
    },

    async authenticate(username, password) {
        const user = await this.db.get('SELECT * FROM users WHERE username = ?', [username]);
        if (!user) {
            return {
                user: null,
                match: false
            }
        }

        const match = await bcrypt.compare(password, user.password);
        return {
            user,
            match
        }

    },

    async getUserByApiKey(apiKey) {
        if (!apiKey) return false
        const hashedKey = crypto.createHash('sha256').update(apiKey).digest('hex');

        const user = await this.db.get('SELECT * FROM users WHERE api_key = ?', [hashedKey]);

        return user;
    }


}

module.exports = User;