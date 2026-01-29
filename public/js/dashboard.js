
document.addEventListener('DOMContentLoaded', () => {
    //Initial fetch if links inside dashboard
    fetchLinks();

    const socket = io();
    //Event Link_Clicked
    socket.on('link_clicked', (data) => {
        const linkCard = document.getElementById(`card-${data.clickedLink.short_code}`);
        console.log("🚀 ~ data.clickedLink:", data.clickedLink)

        if (linkCard) {
            const clickCounter = linkCard.querySelector('.total-clicks');
            const click = clickCounter.textContent.split(': ')[1];
            const newClickCount = parseInt(click) + 1;
            data.clickedLink.click_count = newClickCount;
            clickCounter.textContent = `Tot: ${data.clickedLink.click_count}`;
            clickCounter.style.transition = "color 0.3s";
            clickCounter.style.color = 'green';
            setTimeout(() => clickCounter.style.color = 'black', 500);

            const contNumb = linkCard.querySelector('#bar-count-today')
            const todayClicks = parseInt(contNumb.textContent) + 1;
            contNumb.textContent = `${todayClicks}`;
            contNumb.style.transition = "color 0.3s";
            contNumb.style.color = 'green';
            setTimeout(() => contNumb.style.color = 'black', 500);


            //Update bars
            const maxClick = Math.max(...data.clickedLink.clicksLastSevenDays.map((day) => day.count));
            for (let i = 0; i < 7; i++) {
                const barI = linkCard.querySelector(`#bar-link-${data.clickedLink.short_code}-day-${i}`);
                let newBar = renderBars(data.clickedLink, i, maxClick, data.clickedLink.clicksLastSevenDays[i].count);
                barI.replaceWith(newBar);

            }

        }
    });


    const createForm = document.querySelector('#create-form');
    createForm.addEventListener('submit', (e) => {
        let errMessage = null;
        //Validation Checks
        if (createForm.expiresAt.value) {
            const validityDate = isValidData(createForm.expiresAt.value);
            if (!validityDate.valid) {
                errMessage = validityDate.error;
            }
        }
        //Url Check
        const urlCheck = isValidUrl(createForm.originalUrl.value);
        if (!urlCheck.valid) {
            errMessage = urlCheck.error;
        }
        if (errMessage) {
            e.preventDefault();
            return showError(createForm, errMessage);
        }
    })
});

function renderBars(link, i, maxClick, clickDay) {
    let bar = document.createElement('div');
    bar.id = `bar-link-${link.short_code}-day-${i}`;
    bar.className = 'bar';
    bar.style.height = maxClick === 0 ? '5px' : `${(clickDay / maxClick) * 100}%`;
    bar.style.backgroundColor = 'rgb(152, 2, 152)';
    bar.style.transition = "background-color 0.2s";
    setTimeout(() => bar.style.backgroundColor = '', 500);

    return bar;
}

function renderCards(links) {
    const linkContainer = document.getElementById('links-list');
    if (links.length === 0) {
        const createNew = document.createElement('p');
        linkContainer.textContent = "Create a new link to see it here!";
        linkContainer.appendChild(createNew);
        return;
    }

    //create link cards



    for (let link of links) {
        //CREATE MAIN CARD
        const linkCard = document.createElement('div');
        linkCard.className = 'link-card';
        linkCard.id = `card-${link.short_code}`

        //HEAD
        const linkHead = document.createElement('div');
        linkHead.className = 'link-head';
        linkCard.appendChild(linkHead);
        createLinkHead(linkHead, link);
        //BODY
        const linkBody = document.createElement('div');
        linkBody.className = 'link-body';
        createLinkBody(linkBody, link);
        linkCard.appendChild(linkBody);

        //APPEND MAIN CARD
        linkContainer.appendChild(linkCard);
    }
}

function fetchLinks() {
    fetch('/dashboard/links?lastSevenDays=true')
        .then(response => response.json())
        .then(({ links }) => {

            renderCards(links);
        }).catch(error => {
            console.error('Error fetching links:', error);
            showError(document.getElementById('links-list'), 'Failed to load links.');
        });
}



function createLinkBody(bodyContainer, link) {
    const wrapperMainBody = document.createElement('div');
    wrapperMainBody.className = "body-wrapper-main"

    //contains stats and chart

    // STATS TOT & EXP
    const statsContainer = document.createElement('div');
    statsContainer.className = 'stats-title'
    const totContainer = document.createElement('p');
    totContainer.id = `tot-clicks-link-${link.short_code}`;
    totContainer.className = `total-clicks`;
    totContainer.textContent = `Tot: ${link.click_count}`;
    statsContainer.appendChild(totContainer);

    const expContainer = document.createElement('p');
    expContainer.className = `exp-date`;
    expContainer.textContent = `Exp: ${link.expires_at ? new Date(link.expires_at).toLocaleDateString() : 'Never'}`;
    statsContainer.appendChild(expContainer);




    wrapperMainBody.appendChild(statsContainer);




    //CHART
    const chartContainer = document.createElement('div');
    chartContainer.className = 'chart-container';


    for (let i = 0; i < 7; i++) {
        const barWrapper = document.createElement('div');
        barWrapper.className = 'bar-wrapper';

        const maxClick = Math.max(...link.clicksLastSevenDays.map((day) => day.count));

        const clickDay = link.clicksLastSevenDays[i].count;

        //BAR
        const graphArea = document.createElement('div');
        graphArea.className = 'graph-area';


        const bar = document.createElement('div');
        bar.id = `bar-link-${link.short_code}-day-${i}`;
        bar.className = 'bar';
        bar.style.height = maxClick === 0 ? '5px' : `${(clickDay / maxClick) * 100}%`;
        // bar.style.height = '3px';
        graphArea.appendChild(bar);
        barWrapper.appendChild(graphArea);


        //COUNTER AND DATE

        const countClick = document.createElement('p');
        countClick.className = 'bar-count';
        if (i === 6) countClick.id = 'bar-count-today';
        countClick.textContent = `${link.clicksLastSevenDays[i].count}`;
        barWrapper.appendChild(countClick);


        const barData = document.createElement('p');
        barData.className = 'bar-data';
        barData.textContent = `${link.clicksLastSevenDays[i].date}`;
        barWrapper.appendChild(barData);


        chartContainer.appendChild(barWrapper);


    }


    wrapperMainBody.appendChild(chartContainer)
    //END
    bodyContainer.appendChild(wrapperMainBody);
}




function createLinkHead(headContainer, link) {

    const wrapperMainHead = document.createElement('div');
    wrapperMainHead.className = "head-wrapper-main"
    //contains only qrcode div and left div


    //LEFT WRAPPER
    const wrapperLeft = document.createElement('div');
    wrapperLeft.className = "head-wrapper-left";
    //NAME SHORTCODE CLICKABLE
    const wrapperShortcode = document.createElement('h3');
    //TITLE SHORTCODE
    const shortCodeLink = document.createElement('a');
    shortCodeLink.className = 'shotcode-name';
    shortCodeLink.textContent = `/${link.short_code}`;
    shortCodeLink.href = `/${link.short_code}`
    shortCodeLink.target = "_blank"
    wrapperShortcode.appendChild(shortCodeLink);

    //ORIGINAL URL CLICKABLE
    const originalUrl = document.createElement('h5');
    originalUrl.className = ('original-url');
    originalUrl.textContent = `${link.original_url}`;
    wrapperShortcode.appendChild(originalUrl);

    wrapperLeft.appendChild(wrapperShortcode);


    // BUTTONS
    const mainWrapperButtons = document.createElement('div');
    mainWrapperButtons.className = 'wrapper-btn'

    //BTN 1 
    const btnCopy = document.createElement('button');
    btnCopy.className = 'btn-cards';
    btnCopy.textContent = 'Copy';
    btnCopy.onclick = () => {
        navigator.clipboard.writeText(`${link.shortUrl}`).then(() => {
            btnCopy.textContent = "Copied!";
            setTimeout(() => btnCopy.textContent = "Copy", 2000);
        })
    }
    //BTN 2
    const btnDownload = document.createElement('button');
    btnDownload.className = 'btn-cards';
    btnDownload.textContent = 'Download QR';
    btnDownload.onclick = () => {
        const hiddenLink = document.createElement('a');
        hiddenLink.href = link.qrCode;
        hiddenLink.download = `qr-${link.short_code}.png`;
        document.body.appendChild(hiddenLink);
        hiddenLink.click();
        document.body.removeChild(hiddenLink);
    };

    //BTN 3
    const btnDelete = document.createElement('button');
    btnDelete.className = 'btn-delete btn-cards ';
    btnDelete.textContent = 'Delete';
    btnDelete.onclick = () => {
        fetch(`/dashboard/links/${link.short_code}`, { method: 'DELETE' })
            .then(response => response.json())
            .then(({ message }) => {
                showSuccess(document.getElementById('links-list'), message, true);
                cardRemove(link.short_code);
            }).catch(err => {
                console.error('ERROR DELETING LINK:', err);
                showError(document.getElementById('links-list'), 'ERROR DELETING LINK:' + err);
            });
    };

    mainWrapperButtons.appendChild(btnCopy);
    mainWrapperButtons.appendChild(btnDownload);
    mainWrapperButtons.appendChild(btnDelete);

    //END LEFT WRAPPER

    wrapperLeft.appendChild(mainWrapperButtons);

    wrapperMainHead.appendChild(wrapperLeft);


    //LEFT WRAPPER
    const qrDiv = document.createElement('div');
    qrDiv.className = 'qr-code';
    const qrImg = document.createElement('img');
    qrImg.className = 'qrcode'
    qrImg.src = link.qrCode;
    qrDiv.appendChild(qrImg);
    wrapperMainHead.appendChild(qrDiv);
    wrapperLeft.getElementsB
    //END
    headContainer.appendChild(wrapperMainHead);
    return;

}

