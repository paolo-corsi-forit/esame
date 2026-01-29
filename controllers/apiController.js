const Links = require('../models/Link')

const { validateAll } = require('../utils/linkValidators')

const getUserLinks = async (req, res) => {
    try {
         
        const userId = req.user?.id || req.session.userId;
        const lastSevenDays = req.query?.lastSevenDays || req?.query?.lastSevenDays || false;

        const links = await Links.getLinksByUserId(userId, lastSevenDays);
        return res.status(200).json({ links });
    } catch (err) {
        console.error("Error during retrieve links", err);
        res.status(500).json({ error: "Error during retrieve links" });
    }

}

const getLinkByShortCode = async (req, res) => {
    try {
        const { shortCode } = req.params;
        const lastSevenDays = req.query?.lastSevenDays || false;

        
        if (!shortCode) {
            return res.status(400).json({ error: "bad request" });
        }
        const userId = req.user.id;
        const link = await Links.getLinkByShortCodeAndUserId(shortCode, userId, lastSevenDays);
        if (!link) {
            return res.status(404).json({ error: "link not found" })
        }
        return res.status(200).json({ link });
    } catch (err) {
        console.error("Error during retrieve links", err);
        res.status(500).json({ error: "Internal server error" });

    }
}

const deleteLinkByShortCode = async (req, res) => {
    try {
        const { shortCode } = req.params;
        if (!shortCode) {
            return res.status(400).json({ error: "bad request: missing shortcode" });
        }
        const userId = req.user?.id || req.session?.userId || null;
        const link = await Links.getLinkByShortCodeAndUserId(shortCode, userId);
        if (!link) {
            return res.status(404).json({ error: "link not found" })
        }
        let del = await Links.deleteLinkByShortCode(shortCode);
        return res.status(200).json({ message: "Link deleted successfully" });

    } catch (err) {
        console.error("Error during deleting links", err);
        res.status(500).json({ error: "Internal server error" });
    }
}

const createLink = async (req, res) => {
    try {
        let { shortCode, originalUrl, expiresAt } = req.body;

        const validationResult = await validateAll(originalUrl, shortCode, expiresAt);
        if (validationResult.validation === false) {
            return res.status(400).json({ error: validationResult.error });
        }
        originalUrl = validationResult.url;
        const userId = req.user.id;
        const creation = await Links.createLink(shortCode, userId, expiresAt, originalUrl);
        return res.status(201).json({ message: "Link created successfully" });

    } catch (err) {
        console.error("Error during create link", err);
        res.status(500).json({ error: "Internal server Error" });
    }
}

module.exports = { getUserLinks, getLinkByShortCode, createLink, deleteLinkByShortCode };