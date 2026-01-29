const Link = require('../models/Link');


function isValidData(data) {
    const inputTime = new Date(data).getTime();
    const threshold = Date.now() + (60 * 1000);
    let valid = inputTime > threshold;
    return { valid: valid, error: valid ? null : 'Select a date in the future + 1 min.' }
}

function isValidUrl(url) {
    try {
        if (!url) {
            return { valid: false, error: "URL Cannot be empty!" };
        }
        url = url.trim();
        if (!/^https?:\/\//i.test(url)) {
            url = 'https://' + url;
        }
        if (url.includes(' ')) return { valid: false, error: "URL cannot contain spaces." };
        if (!url.includes('.')) return { valid: false, error: "URL must have a domain" };


        return { valid: true, url: url }
    }
    catch (err) {
        return { valid: false, error: "URL not valid." };
    }
}

async function isValidShortCode(shortCode) {
    let previousShortCode = await Link.getLinkByShortCode(shortCode);

    if (previousShortCode?.id || shortCode === 'links' || shortCode === 'dashboard' || shortCode === 'login' || shortCode === 'logout'
        || shortCode === 'api' || shortCode === 'register' || shortCode === 'js' || shortCode === 'socket.io' || shortCode === 'css'
        || shortCode === 'favicon.ico'
    ) {

        return { valid: false, error: 'ShortCode already exists or this word is reserved.' };
    }
    else {
        return { valid: true };
    }
}

async function isUrlReachable(url) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    try {
        const response = await fetch(url, { 
            method: 'GET',
            signal: controller.signal,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36',
                'Accept': 'text/html; charset=utf-8'
            }
        });
        
        clearTimeout(timeoutId);
        return response.ok;
    } catch (err) {
        return false;
    }
}

async function validateAll(originalUrl, shortCode, expiresAt) {
    if(!originalUrl) return { validation: false, error: "Original URL is required."}
    if (expiresAt) {
        const checkData = isValidData(expiresAt);
        if (!checkData.valid) {
            return { validation: false, error: checkData.error }
        }
    }

    if (shortCode) {
        const checkShortCode = await isValidShortCode(shortCode);
        if (!checkShortCode.valid) {
            return { validation: false, error: checkShortCode.error }
        }
    }

    const checkUrl = isValidUrl(originalUrl);
    if (!checkUrl.valid) {
        return { validation: false, error: checkUrl.error }
    } else {
        const checkReachable = await isUrlReachable(checkUrl.url);
        if (!checkReachable) {
            return { validation: false, error: "The URL is not reachable in 4s. Check the URL." }
        }
    }

    return { validation: true, url: checkUrl.url }


}
module.exports = { isValidData, isValidUrl, validateAll, isUrlReachable, isValidShortCode }