import translations from './translations.js';

const GEOLOCATION_OPTIONS = {
    enableHighAccuracy: true,
    timeout: 30000,
    maximumAge: 30000
};

let gameInfo = {
    // Game status
    waitingStart: true,
    map: null,
    playerMarker: null,
    playerCircle: null,

    // Geolocation
    watchId: null,
    lastLocationReceivedAt: null,
    currentLocation: null,
    locationIsOutdated: false,
    
};

const webComponentsSupported = 'customElements' in window;

let loadingDiv = document.getElementById('loading');
let appDiv = document.getElementById('app');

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
function applyTranslations(language) {
    const translatableElements = document.querySelectorAll('[data-key]');
    translatableElements.forEach(element => {
        const key = element.getAttribute('data-key');
        const str = getTranslatedString(key, language);
        if (key.endsWith('_html')) {
            element.innerHTML = str;
        } else {
            element.textContent = str;
        }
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

    if (gameInfo.waitingStart) {
        gameInfo.waitingStart = false;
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
    // Create bootstrap 5 modal (full page)
    let modal = new bootstrap.Modal(document.getElementById('aboutModal'));
    modal.show();
});

