document.addEventListener('DOMContentLoaded', () => {

});
function showError(form, message) {
    let errorContainer = form.parentElement.querySelector('.error-message');
    
    if (!errorContainer) {
        errorContainer = document.createElement('div');
        errorContainer.className = 'error-message';
        const parentEl = form.parentElement;
        parentEl.insertBefore(errorContainer, form);
    }
    errorContainer.textContent = message;
}

function showSuccess(container, message, deleteOpt = false) {
    let className = 'success-list';
    if(deleteOpt){
            className = 'success-lists-delete';
    }
    let successContainer = container.parentElement.querySelector(`.${className}`);    
    if (!successContainer) {
        successContainer = document.createElement('div');
        successContainer.className = className;
        const parentEl = container.parentElement;
        parentEl.insertBefore(successContainer, container);
    }
    successContainer.textContent = message;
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
        if (!url.includes('.')) return { valid: false, error: "URL doesn't have a domain." };

        return { valid: true, url: url }
    }
    catch (err) {
        return { valid: false, error: "URL not valid." };
    }
}

function isValidData(data) {
    const inputTime = new Date(data).getTime();
    const threshold = Date.now() + (60 * 1000);
    let valid = inputTime > threshold;
    return { valid: valid, error: valid ? null : 'Select a date in the future + 1 min.' }
}

function cardRemove(short_code) {
    const cardToRemove = document.querySelector(`#card-${short_code}`);
    if (cardToRemove) {
        cardToRemove.remove();
    } else {
        console.log("Element not found!")
    }
    
    return;

}