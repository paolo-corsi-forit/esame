const Link = require('../models/Link');
const { validateAll } = require('../utils/linkValidators');

const pageError = (req, res) => {
    res.render('404');
};

const dashboardPage = (req, res) => {
    res.render('dashboard');
};

const createLink = async (req, res) => {
    try {
        let { originalUrl, shortCode, expiresAt } = req.body;
        //Validate all inputs
        const result = await validateAll(originalUrl, shortCode, expiresAt);

        if (result.validation === false) {
            req.session.error = result.error;
            return res.redirect('dashboard');
        }
        originalUrl = result.url;

        if (!shortCode) {
            for (let isTaken = true; isTaken;) {
                shortCode = Math.random().toString(36).substring(2, 8);
                isTaken = await Link.getLinkByShortCode(shortCode);
            }
        }

        const userId = req.session.userId;
        const creation = await Link.createLink(shortCode, userId, expiresAt, originalUrl);

        req.session.success = `Link created successfully! Your link is /${shortCode}`;
        return res.redirect('dashboard');

    } catch (err) {
        console.error("Error creating Link: ", err);
        req.session.error = `Error creating link: ${err}`;
        res.redirect('dashboard');
    }
}

const redirectToOriginalUrl = async (req, res) => {
    try {
        const { shortCode } = req.params;
        console.log("🚀 ~ linkController.js:51 ~ redirectToOriginalUrl ~ req.params:", req.params);
        console.log("🚀 ~ redirectToOriginalUrl ~ shortCode:", shortCode)
        const linkData = await Link.getLinkByShortCode(shortCode);
        console.log("🚀 ~ redirectToOriginalUrl ~ linkData:", linkData)
        if (!linkData) {
            return res.redirect('404');
        }
        const currentTime = new Date();
        const expirationTime = new Date(linkData.expiresAt);
        if (linkData.expiresAt && expirationTime < currentTime) {
            return res.redirect('404');
        }

        //count clicks
        await Link.logClick(linkData.id);

        const resultLink = await Link.getLinkByShortCode(shortCode, true);
        //notify via ws
        // console.log("🚀 ~ linkController.js:69 ~ redirectToOriginalUrl ~ `${resultLink.user_id}`:", typeof `${resultLink.user_id}`);
        req.io.to(`${resultLink.user_id}`).emit('link_clicked', {
            clickedLink: resultLink
        });

        return res.redirect(linkData.original_url);
    } catch (err) {
        console.error('Error during redirection:', err);
        return res.redirect('login');
    }
}





module.exports = { pageError, dashboardPage, createLink, redirectToOriginalUrl };