import translations from './translations.js';
import loadSoundWalk from './soundwalks.js';

const GEOLOCATION_OPTIONS = {
    enableHighAccuracy: true,
    timeout: 30000,
    maximumAge: 30000
};

const webComponentsSupported = 'customElements' in window;

let loadingDiv = document.getElementById('loading');
let appDiv = document.getElementById('app');

let gameInfo = {
    // Game status
    waitingInit: true,
    map: null,
    playerMarker: null,
    playerCircle: null,
    playing: false,

    // Geolocation
    watchId: null,
    lastLocationReceivedAt: null,
    currentLocation: null,
    locationIsOutdated: false,
    
};
function initGameAssetsAndProgress() {
    // Clear existing
    stopTestAudio();

    gameInfo.testAudio = null;
    gameInfo.sounds = [];
    gameInfo.markers = [];
    gameInfo.points = [];

    gameInfo.currPoint = 0;
}

function updatePlayerMarker() {
    if (!(gameInfo.currentLocation && gameInfo.map)) {
        return;
    }

    const userCoords = [gameInfo.currentLocation.coords.latitude, gameInfo.currentLocation.coords.longitude];
    gameInfo.playerMarker.setLatLng(userCoords);
    gameInfo.playerCircle.setLatLng(userCoords);
    gameInfo.playerCircle.setRadius(gameInfo.currentLocation.coords.accuracy);
    gameInfo.playerCircle.setPopupContent(getTranslatedString('Location accuracy: ') + gameInfo.currentLocation.coords.accuracy + 'm');
    gameInfo.map.panTo(userCoords);
}

// Function to get the user's preferred language
function getPreferredLanguage() {
    const savedLanguage = localStorage.getItem('language');
    if (savedLanguage) {
        return savedLanguage;
    }

    const browserLanguage = navigator.language || navigator.userLanguage;
    if (browserLanguage.startsWith('pt')) {
        return 'pt';
    } else {
        return 'en'; // Default to English
    }
}
let currentLanguage = getPreferredLanguage();
console.log("Langauge loaded:", currentLanguage);

function getTranslatedString(key, language) {
    const lang = language || currentLanguage;
    if (translations[lang] && translations[lang][key]) {
        return translations[lang][key];
    }
    // Fallback to English
    if (translations['en'] && translations['en'][key]) {
        return translations['en'][key];
    }
    return key;
}

// Function to apply translations
function applyTranslations(language, onlyThisElement) {
    let elements = onlyThisElement ? [onlyThisElement] : document.querySelectorAll('[data-key]');
    if (onlyThisElement) {
        // Add any children that contain data-key
        onlyThisElement.querySelectorAll('[data-key]').forEach(child => {
            elements.push(child);
        });
    }
    elements.forEach(element => {
        const key = element.getAttribute('data-key');
        if (key) {
            const str = getTranslatedString(key, language);
            if (key.endsWith('_html')) {
                element.innerHTML = str;
            } else {
                element.textContent = str;
            }
        };
    });

    updatePlayerMarker();
}

// Toggle language on button click
const languageToggleButton = document.getElementById('language-toggle');
if (languageToggleButton) {
    languageToggleButton.addEventListener('click', () => {
        currentLanguage = currentLanguage === 'en' ? 'pt' : 'en';
        applyTranslations(currentLanguage);
        localStorage.setItem('language', currentLanguage); // Save preference
    });
}

function initGame() {
    if (loadingDiv) {
        loadingDiv.innerHTML = '';
        loadingDiv.style.display = 'none';
    }
    if (appDiv) {
        appDiv.style.display = 'flex';
    }
    const userCoords = [gameInfo.currentLocation.coords.latitude, gameInfo.currentLocation.coords.longitude];
    gameInfo.map = L.map('map').setView(userCoords, 22);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(gameInfo.map);

    gameInfo.playerMarker = L.marker(userCoords).addTo(gameInfo.map);
    gameInfo.playerCircle = L.circle(userCoords).bindPopup(' ').addTo(gameInfo.map);
    updatePlayerMarker(); // Immediately set the appropriate attributes

    // Ensure the map recalculates its size
    gameInfo.map.invalidateSize();

    console.log('Game initialized');
}

function createModalPopup(type, title, content, buttons) {
    let modal = document.createElement('div');
    modal.classList.add('modal', 'fade');
    const modalId = 'modalPopup-' + type + '-' + Math.floor(Math.random() * 1000);
    modal.setAttribute('id', modalId);
    modal.setAttribute('tabindex', '-1');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-labelledby', 'modalTitle');
    modal.setAttribute('aria-hidden', 'true');
    let modalHTML = `
        <div class="modal-dialog" role="document">
            <div class="modal-content">
                <div class="modal-header">
                    <h2 class="modal-title text-${type}" id="modalTitle">${title}</h2>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                    ${content}
                </div>
                <div class="modal-footer d-flex justify-content-between">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" data-key="Close"></button>`;
    if (buttons) {
        buttons.forEach(btn => {
            modalHTML += `<button type="button" class="btn btn-${btn.type}" data-key="${btn.key}" id="${btn.id}"></button>`;
        });
    }
    modalHTML += `
                </div>
            </div>
        </div>
    `;
    modal.innerHTML = modalHTML;
    document.body.appendChild(modal);

    // Attach event listeners to buttons
    if (buttons) {
        buttons.forEach(btn => {
            const buttonElement = modal.querySelector(`#${btn.id}`);
            if (buttonElement && btn.onclick_func) {
                buttonElement.addEventListener('click', () => {
                    btn.onclick_func();
                    if (btn.shouldClose) {
                        const modalElement = document.getElementById(modalId);
                        const modalInstance = bootstrap.Modal.getInstance(modalElement);
                        modalInstance.hide();
                        modalElement.remove();
                    }
                });
            }
        });
    }

    // Delete modal when hidden
    modal.addEventListener('hidden.bs.modal', function() {
        modal.remove();
    });
    
    let modalInstance = new bootstrap.Modal(modal);
    modalInstance.show();
    applyTranslations(currentLanguage, modal);
}

function stopTestAudio() {
    if (gameInfo.testAudio) {
        gameInfo.testAudio.pause();
        gameInfo.testAudio.remove();
        gameInfo.testAudio = null;
    }
}
function testAudio() {
    stopTestAudio();
    gameInfo.testAudio = new Audio('audio/test_guitar.mp3');
    gameInfo.testAudio.play();
}

function beginGame() {
    if (gameInfo.playing) {
        return;
    }

    initGameAssetsAndProgress();

    try {
        loadSoundWalk('test1', gameInfo);
    } catch (error) {
        console.error(error);
        createModalPopup('danger', getTranslatedString('Error'), getTranslatedString('FailedToLoad'));
        return;
    }
    gameInfo.playing = true;
    console.log('Game started');

    updateStartStopButton();
}
function endGame() {
    if (!gameInfo.playing) {
        return;
    }

    
    // Hide stop game modal
    let modal = bootstrap.Modal.getInstance(document.getElementById('stopGameModal'));
    modal.hide();

    gameInfo.playing = false;

    updateStartStopButton();
}

function userPositionError(err) {
    console.error(`ERROR(${err.code}): ${err.message}`);

    if (gameInfo.currentLocation) {
        gameInfo.locationIsOutdated = true;
        console.log('Location cached is outdated');
        return;
    }

    if (loadingDiv) {
        loadingDiv.innerHTML = '';
        var errorImage = document.createElement('img');
        errorImage.src = 'images/error-x.png';
        errorImage.alt = 'Error';
        var h2 = document.createElement('h2');
        h2.style.color = '#ff0000';
        h2.textContent = 'Error';
        var p = document.createElement('p');
        p.innerHTML = getTranslatedString('unable-to-get-location');
        loadingDiv.appendChild(errorImage);
        loadingDiv.appendChild(h2);
        loadingDiv.appendChild(p);
    }

    if (gameInfo.watchId) {
        navigator.geolocation.clearWatch(gameInfo.watchId);
        gameInfo.watchId = null;
    }
}

function userPositionSuccess(position) {
    if (gameInfo.lastLocationReceivedAt) {
        let diff = new Date() - gameInfo.lastLocationReceivedAt;
        console.log('Time since last location received:', diff);
    }
    gameInfo.lastLocationReceivedAt = new Date();

    if (gameInfo.currentLocation &&
        gameInfo.currentLocation.coords.latitude === position.coords.latitude
        && gameInfo.currentLocation.coords.longitude === position.coords.longitude
        && gameInfo.currentLocation.coords.accuracy === position.coords.accuracy
    ) {
        return;
    }
        
    console.log('Location changed');
    gameInfo.currentLocation = position;

    if (gameInfo.waitingInit) {
        gameInfo.waitingInit = false;
        initGame();
    } else {
        updatePlayerMarker();
    }
}

function loadGame() {
    if (navigator.geolocation) {
        gameInfo.watchId = navigator.geolocation.watchPosition(userPositionSuccess, userPositionError, GEOLOCATION_OPTIONS);
    } else {
        userPositionError({ code: 0, message: 'Geolocation is not supported by this web browser.' });
    }
}

document.addEventListener('DOMContentLoaded', function() {
    applyTranslations(currentLanguage);

    if (!webComponentsSupported) {
        if (loadingDiv) {
            loadingDiv.innerHTML = '';
            var errorImage = document.createElement('img');
            errorImage.src = 'images/error-x.png';
            errorImage.alt = 'Error';
            var h2 = document.createElement('h2');
            h2.style.color = '#ff0000';
            h2.textContent = 'Incompatible Web Browser';
            var p = document.createElement('p');
            p.innerHTML = getTranslatedString('browser-not-supported_html');
            loadingDiv.appendChild(errorImage);
            loadingDiv.appendChild(h2);
            loadingDiv.appendChild(p);
        }
        return;
    }

    loadGame();

});

// Change language button
document.getElementById('link_chg_lang').addEventListener('click', function() {
    currentLanguage = currentLanguage === 'en' ? 'pt' : 'en';
    applyTranslations(currentLanguage);
    localStorage.setItem('language', currentLanguage); // Save preference
});

// About button
document.getElementById('link_about').addEventListener('click', function() {
    let modal = bootstrap.Modal.getInstance(document.getElementById('aboutModal')) || new bootstrap.Modal(document.getElementById('aboutModal'));
    modal.show();
});

function updateStartStopButton() {
    let startStopBtn = document.getElementById('link_startstop');
    if (gameInfo.playing) {
        startStopBtn.setAttribute('data-key', 'Stop');
        startStopBtn.classList.remove('btn-success');
        startStopBtn.classList.add('btn-danger');
    } else {
        startStopBtn.setAttribute('data-key', 'Start');
        startStopBtn.classList.remove('btn-danger');
        startStopBtn.classList.add('btn-success');
    }
    applyTranslations(currentLanguage, startStopBtn);
}

// Start/Stop button
document.getElementById('link_startstop').addEventListener('click', function() {
    if (gameInfo.playing) {
        // Show stop game modal
        let stopGameModal = document.getElementById('stopGameModal');
        let modal = bootstrap.Modal.getInstance(stopGameModal) || new bootstrap.Modal(stopGameModal);
        modal.show();
    }
    else {
        // Ask Start game
        createModalPopup('success', getTranslatedString('Start'), getTranslatedString('GameIntroText_html'), [
            {
                type: 'info',
                key: 'Test Audio',
                id: 'button_testAudio',
                shouldClose: false,
                onclick_func: testAudio
            },
            {
                type: 'success',
                key: 'Start',
                id: 'button_beginGame',
                shouldClose: true,
                onclick_func: beginGame
            },
        ]);
    }
});

// Stop playing button
document.getElementById('button_stopPlaying').addEventListener('click', function() {
    endGame();
});

