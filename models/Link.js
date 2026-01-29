const { getDb } = require("../config/db");
const QRCode = require('qrcode');



const Link = {
    get db() {
        return getDb();
    },

    /**
     * 
     *  Get clicks for the last 7 days and add qqrcode and shortURL to each link
     * 
     * @param {Array} links 
     * @returns {Promise<Array>} links with clicksLastSevenDays added
     */
    async last7Days(links) {

        const now = new Date();

        const last7DaysDates = [];

        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(now.getDate() - i);
            last7DaysDates.push(d.toISOString().slice(0, 10))
        };

        const sevenDaysAgo = last7DaysDates[0];

        for (let link of links) {

            const linkId = link.id;

            const linksDaily = await this.db.all(` 
                    SELECT DATE(clicked_at) as date, COUNT(*) as count 
                    FROM clicks 
                    WHERE link_id = ? AND clicked_at >= (?)
                    GROUP BY DATE(clicked_at)
                    ORDER BY date ASC
                    `, [linkId, sevenDaysAgo])

            link.clicksLastSevenDays = last7DaysDates.map(dateStr => {
                const found = linksDaily.find(row => row.date === dateStr);
                let dateShort = new Date(dateStr);
                return {
                    date: dateShort.toLocaleDateString('it-IT').slice(0, 5),
                    count: found ? found.count : 0
                };
            });
            link.shortUrl = `https://esame.onrender.com/${link.short_code}`
            link.qrCode = await QRCode.toDataURL(link.shortUrl);
        }
        return links;
    },
    /**
     * 
     * Returns a specific Link with that shortcode
     * 
     * @param {String} shortCode 
     * @param {Boolean} lastSevenDays 
     * @returns {Promise<Object>} 
     */
    async getLinkByShortCode(shortCode, lastSevenDays = false) {

        const result = await this.db.get('SELECT * FROM links WHERE short_code = ?', [shortCode])
        if (lastSevenDays && result) {
            const links = await this.last7Days([result]);
            return links[0];
        }
        return result;
    },

    /**
     * 
     * Returns a specific Link with that shortcode genereted by a User
     * 
     * @param {String} shortCode 
     * @param {String} userId 
     * @returns {Promise<Object>} 
     */
    async getLinkByShortCodeAndUserId(shortCode, userId, lastSevenDays=false) {
        const result = await this.db.get('SELECT * FROM links WHERE short_code = ? AND user_id = ?', [shortCode, userId])
        if (lastSevenDays && result) {
            const links = await this.last7Days([result]);
            return links[0];
        }
        return result;
    },

    /**
     * 
     * Create a link
     * 
     * @param {String} shortCode 
     * @param {String} userId 
     * @param {Date} expiresAt 
     * @param {String} originalUrl 
     * @returns {Promise<Object>} 
     */
    async createLink(shortCode, userId, expiresAt, originalUrl) {
        if (!expiresAt) expiresAt = null;
        const create = await this.db.run('INSERT INTO links (original_url,short_code,user_id,expires_at, created_at) VALUES (?, ?, ?, ?, ?)', [originalUrl, shortCode, userId, expiresAt, new Date().toISOString()])
        return create;

    },

    async logClick(linkId) {
        const log = await this.db.run('INSERT INTO clicks (link_id, clicked_at) VALUES (?, ?)', [linkId, new Date().toISOString()]);
        return log;
    },

    async getLinksByUserId(userId, lastSevenDays = false) {

        let links = await this.db.all(
            `SELECT l.id, l.original_url,l.short_code, l.expires_at, l.created_at, count(c.link_id) as click_count 
            FROM links l LEFT JOIN clicks c ON l.id = c.link_id 
            WHERE l.user_id = ? 
            GROUP BY l.id, l.original_url,l.short_code, l.expires_at, l.created_at
            ORDER BY l.id DESC`, [userId]);


        if (lastSevenDays) {

            links = await this.last7Days(links);

        }



        return links;
    },

    async deleteLinkByShortCode(shortCode) {
        const del = await this.db.run('DELETE FROM links WHERE short_code = ?', [shortCode])
        console.log("🚀 ~ shortCode:", shortCode)
        return del;
    }

}

module.exports = Link;