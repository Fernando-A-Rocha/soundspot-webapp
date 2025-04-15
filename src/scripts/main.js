import translations from './translations.js';
import SessionStats from './sessionstats.js';

import { prepareSoundWalks, loadSoundWalk, unloadSoundWalk, getAvailableSoundWalks,
    getSoundWalkAudioPlaying, hasPointsToGo, isFarFromNextPoints,pauseUnpauseSoundWalkAudio,
    isSoundWalkAudioManuallyPaused, getAudioProgressNice, getTextOfCurrentAudio,
    createFullRouteMarkers, isProcessing, updateLinesToNextPonts, startSoundWalk } from './soundwalks.js';


// -------- CONSTANTS --------

const VERSION = 'SoundSpot v0.1.54';
const VERSION_DATE = '15/04/2025';

// const DEBUG_DONT_SHOW_INTRO = true;
// const DEBUG_IGNORE_CLOSE_PAGE_WRN = true;
// const DEBUG_ALLOW_CONTROL_LOCATION = true;
// const DEBUG_AUTO_START = 'test1';

const DEBUG_DONT_SHOW_INTRO = false;
const DEBUG_IGNORE_CLOSE_PAGE_WRN = false;
const DEBUG_ALLOW_CONTROL_LOCATION = false;
const DEBUG_AUTO_START = false;

// FEUP Parque de estacionamento para visitas junto à secretaria
const DEFAULT_FAKE_LOCATION = [41.177848, -8.598588];

const USER_PREFERENCES = {
    consentStats: {
        defaultValue: true,
        allowedValues: [true, false],
    },
    dontShowAgainTut: {
        defaultValue: false,
        allowedValues: [true, false],
    },
}
const USER_PREFS_STORAGE_KEY_PREFIX = 'SoundSpot-pref_';

const COOLDOWN_UPDATE_WEATHER_MS = 10 * 60 * 1000; // 10 minutes

const ICON_WHEELCHAIR = `<i class="fa-solid fa-wheelchair color-blue fs-medium"></i>`;
const ICON_NATURE = `<i class="fa-solid fa-leaf color-green fs-medium"></i>`;
const ICON_URBAN = `<i class="fa-solid fa-tree-city color-brown fs-medium"></i>`;

const GEOLOCATION_OPTIONS = {
    enableHighAccuracy: true,
    timeout: 25000,
    maximumAge: 0
};

const ZOOM_OPTIONS = {
    min: 18,
    max: 19
}
const MAP_ATTRIBUTION = '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>';

const ACCURACY_TOO_HIGH = 100; // meters

const MAP_PLAYER_ICON_CLASS = 'leaflet-customIcon_player';

const MAP_ICONS = {
    'user_pin': L.icon({
        iconUrl: 'images/mapicons/user_pin.png',
        iconSize: [40, 40],
        iconAnchor: [20, 35],
        className: MAP_PLAYER_ICON_CLASS
    }),
    'user_arrow': L.icon({
        iconUrl: 'images/mapicons/user_arrow.png',
        iconSize: [30, 30],
        iconAnchor: [15, 15],
        className: MAP_PLAYER_ICON_CLASS
    }),
}


// --------VARIABLES --------

let controllableLocation = false;

let loadingDiv = document.getElementById('loading');

let chgLangBtn = document.getElementById('btn_chg_lang');
let startStopBtn = document.getElementById('btn_startstop');
let dlStatsListItem = document.getElementById('li_dl_stats');
let reloadPosBtn = document.getElementById('btn_reload_pos');
let userPrefsBtn = document.getElementById('btn_userprefs');
let aboutBtn = document.getElementById('btn_about');

let navTog = document.getElementById('nav_toggle');
let navContent = document.getElementById('nav_content');
let navWeather = document.getElementById('nav_weather');

let btnTogRoute = document.getElementById('tog_route');

// Store the previous rotation angle to avoid unnecessary updates
let lastRotationAngle = null;

let testAudio;

let gameInfo = {
    // General
    waitingInit: true,
    currentLanguage: null,
    swTranslations: {
        en: {},
        pt: {},
    },

    // Map
    map: null,
    playerMarker: null,
    playerCircle: null,
    mainFGroup: null,
    secondFGroup: null,
    otherMarkers: [],

    // Session
    playing: null,
    viewingTutorial: null,
    pendingStartAfterTutorial: true,
    hasOpenedTextTranscript: false,
    sessionStats: null,
    viewingRoute: false,

    // Geolocation
    watchId: null,
    lastLocationReceivedAt: null,
    currentLocation: null,
    locationIsOutdated: false,
    warnedAboutBadAccuracy: false,

    // Session data
    userPreferences: null,

    // Device Orientation
    orientationHandling: false,
};


// -------- FUNCTIONS --------

// Leaflet JS : Rotate Marker
(function() {
    // save these original methods before they are overwritten
    var proto_initIcon = L.Marker.prototype._initIcon;
    var proto_setPos = L.Marker.prototype._setPos;

    var oldIE = (L.DomUtil.TRANSFORM === 'msTransform');

    L.Marker.addInitHook(function () {
        var iconOptions = this.options.icon && this.options.icon.options;
        var iconAnchor = iconOptions && this.options.icon.options.iconAnchor;
        if (iconAnchor) {
            iconAnchor = (iconAnchor[0] + 'px ' + iconAnchor[1] + 'px');
        }
        this.options.rotationOrigin = this.options.rotationOrigin || iconAnchor || 'center bottom' ;
        this.options.rotationAngle = this.options.rotationAngle || 0;

        // Ensure marker keeps rotated during dragging
        this.on('drag', function(e) { e.target._applyRotation(); });
    });

    L.Marker.include({
        _initIcon: function() {
            proto_initIcon.call(this);
        },

        _setPos: function (pos) {
            proto_setPos.call(this, pos);
            this._applyRotation();
        },

        _applyRotation: function () {
            if(this.options.rotationAngle) {
                this._icon.style[L.DomUtil.TRANSFORM+'Origin'] = this.options.rotationOrigin;

                if(oldIE) {
                    // for IE 9, use the 2D rotation
                    this._icon.style[L.DomUtil.TRANSFORM] = 'rotate(' + this.options.rotationAngle + 'deg)';
                } else {
                    // for modern browsers, prefer the 3D accelerated version
                    this._icon.style[L.DomUtil.TRANSFORM] += ' rotateZ(' + this.options.rotationAngle + 'deg)';
                }
            }
        },

        setRotationAngle: function(angle) {
            this.options.rotationAngle = angle;
            this.update();
            return this;
        },

        setRotationOrigin: function(origin) {
            this.options.rotationOrigin = origin;
            this.update();
            return this;
        }
    });
})();

function handleOrientation(event) {
    // Check if we have compass data
    if (event.webkitCompassHeading !== undefined) {
        // iOS uses webkitCompassHeading (degrees clockwise from magnetic north)
        const compassHeading = event.webkitCompassHeading;
        const rotationAngle = calculateRotationAngle(compassHeading);
        updateMarkerRotation(rotationAngle);
    } else if (event.alpha !== null) {
        // For other devices, we need to calculate from alpha, beta, gamma
        const rotationAngle = calculateRotationAngleFromAlpha(event);
        updateMarkerRotation(rotationAngle);
    }
}

function calculateRotationAngle(compassHeading) {
    // The marker's arrow points up (0°) when facing north
    // So the rotation angle is simply the compass heading
    return compassHeading;
}

function calculateRotationAngleFromAlpha(event) {
    const alpha = event.alpha;  // compass direction (0-360)
    const beta = event.beta;   // front-to-back tilt
    const gamma = event.gamma; // left-to-right tilt
    
    let isPortrait = window.matchMedia("(orientation: portrait)").matches;
    
    // The calculation depends on device orientation
    if (isPortrait) {
        // For portrait mode, alpha is enough
        return alpha;
    } else {
        // For landscape, we need to adjust based on which way the device is held
        if (window.orientation === 90) {
            // Landscape left (device turned clockwise)
            return (alpha - 90 + 360) % 360;
        } else {
            // Landscape right (device turned counter-clockwise)
            return (alpha + 90) % 360;
        }
    }
}

function updateMarkerRotation(angle) {
    // Only update if the angle changed significantly (to reduce unnecessary updates)
    if (lastRotationAngle === null || Math.abs(angle - lastRotationAngle) > 2) {

        if (!gameInfo.playerMarker) {
            gameInfo.playerMarker = L.marker(DEFAULT_FAKE_LOCATION, {
                icon: MAP_ICONS.user_arrow
            }).addTo(gameInfo.mainFGroup);
        }

        gameInfo.playerMarker.setRotationAngle(angle);
        lastRotationAngle = angle;
    }
}


function initHandleOrientation() {
    if (gameInfo.orientationHandling) return;

    // Add event listener
    if (window.DeviceOrientationEvent) {
        if (typeof DeviceOrientationEvent.requestPermission === 'function') {
            // iOS 13+ requires permission
            DeviceOrientationEvent.requestPermission()
                .then(permissionState => {
                    if (permissionState === 'granted') {
                        window.addEventListener('deviceorientation', handleOrientation);
                    }
                })
                .catch(console.error);
        } else {
            // For other devices
            window.addEventListener('deviceorientation', handleOrientation);
        }
    } else {
        console.log("Device orientation not supported");
    }

    gameInfo.orientationHandling = true;
}

// https://developer.mozilla.org/en-US/docs/Web/API/Device_orientation_events/Orientation_and_motion_data_explained
function initOrientation() {
    if (gameInfo.orientationHandling) return;

    // Check if deviceorientation available
    if (!window.DeviceOrientationEvent) {
        console.error('Device orientation not supported');
        return;
    }

    // Check if permission is granted
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        DeviceOrientationEvent.requestPermission()
            .then(response => {
                if (response === 'granted') {
                    console.log('Device orientation permission granted');

                    initHandleOrientation();
                } else {
                    console.error('Device orientation permission denied');
                }
            })
            .catch(error => {
                console.error('Error requesting device orientation permission:', error);
            });
    } else {
        // No permission required
        console.log('Device orientation permission not required');
        initHandleOrientation();
    }
}

function isViewingTutorial() {
    return gameInfo.viewingTutorial !== null;
}

function destroyTutorialStep() {
    let tutStep = document.getElementById('tutorialStep');
    if (tutStep) {
        const toastInstance = bootstrap.Toast.getInstance(tutStep);
        toastInstance.hide();
    }
}

function createTutorialStep(step, update = false) {
    if (update) {
        gameInfo.viewingTutorial.step = step;
    }

    let tutContent = transl('Tutorial_'+step+'_html');
    let tutHTML = tutContent;

    // Don't show again checkbox
    if (step === 1 || step === 5)
        tutHTML += `
        <div class="form-check form-switch mb-3">
            <input class="form-check-input" role="switch" type="checkbox" value=""
                id="dontShowAgainTut" ${getUserPreference('dontShowAgainTut') ? 'checked' : ''}
                onchange="updateUserPreference('dontShowAgainTut', this.checked)">
            <label class="form-check-label" for="dontShowAgainTut">
                <span data-key="DontShowAgainTut"></span>
            </label>
        </div>
    `;

    // Continue or Finish button
    if (step < 5) {
        tutHTML += `<button class="btn btn-sm btn-dark" onclick="createTutorialStep(${step + 1}, true)">
            <i class="fa-solid fa-arrow-right me-2"></i>${transl('Continue')}
        </button>`;
    }
    else {
        tutHTML += `<button class="btn btn-sm btn-success" onclick="toggleTutorial()">
            <i class="fa-solid fa-circle-check me-2"></i>${transl('Finish Tutorial')}
        </button>`;
    }

    // Back or Skip button
    if (step > 1) {
        tutHTML += `<button class="btn btn-sm btn-warning ms-2" onclick="createTutorialStep(${step - 1}, true)">
            <i class="fa-solid fa-arrow-left me-2"></i>${transl('Back')}
        </button>`;
    } else {
        tutHTML += `<button class="btn btn-sm btn-danger ms-2" onclick="toggleTutorial()">
            <i class="fa-solid fa-xmark me-2"></i>${transl('Skip')}
        </button>`;
    }

    createToastNotif('primary', transl('Tutorial') + ' » ' + step, tutHTML, false, 'tutorialStep', 'light', true);
}

function toggleTutorial() {
    destroyTutorialStep();
    closeAboutModal();

    if (gameInfo.viewingTutorial) {
        // Turn off
        // and start a sound walk if it was pending
        gameInfo.viewingTutorial = null;
        
        if (gameInfo.pendingStartAfterTutorial) {
            gameInfo.pendingStartAfterTutorial = null;

            beginSoundWalk();
        }
    } else {
        // Turn on
        gameInfo.viewingTutorial = {
            step: 1,
        }
        createTutorialStep(1);
    }
}

function onPlayerPositionUpdated() {
    if (!(gameInfo.currentLocation && gameInfo.map)) {
        return;
    }

    const userCoords = [gameInfo.currentLocation.coords.latitude, gameInfo.currentLocation.coords.longitude];
    if (gameInfo.playerMarker)
        gameInfo.playerMarker.setLatLng(userCoords);
    gameInfo.playerCircle.setLatLng(userCoords);
    gameInfo.playerCircle.setRadius(gameInfo.currentLocation.coords.accuracy);
    gameInfo.playerCircle.setPopupContent(transl('Location accuracy: ')
        + (gameInfo.currentLocation.coords.accuracy).toFixed(2) + 'm');

    if (gameInfo.playing) {
        updateLinesToNextPonts();

        if (gameInfo.sessionStats)
            gameInfo.sessionStats.updateWalkedDistance(gameInfo.currentLocation);
    }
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

function transl(key, language) {
    const lang = language || gameInfo.currentLanguage;
    // Check if sound walk translation
    if (gameInfo.swTranslations[lang] && gameInfo.swTranslations[lang][key]) {
        return gameInfo.swTranslations[lang][key];
    }
    // Fallback to English
    if (gameInfo.swTranslations['en'] && gameInfo.swTranslations['en'][key]) {
        return gameInfo.swTranslations['en'][key];
    }
    // Check if general translation
    if (translations[lang] && translations[lang][key]) {
        return translations[lang][key];
    }
    // Fallback to English
    if (translations['en'] && translations['en'][key]) {
        return translations['en'][key];
    }
    // None found
    return key;
}

// Function to apply translations
function applyTranslations(language, onlyThisElement) {
    const lang = language || gameInfo.currentLanguage;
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
            const str = transl(key, lang);
            if (key.endsWith('_html')) {
                element.innerHTML = str;
            } else {
                element.textContent = str;
            }
        };
    });

    onPlayerPositionUpdated();
}

function updateInfoBar() {
    let warningBar = document.getElementById('warning_bar');
    let additionalBar = document.getElementById('additional_bar');
    let wrnStr = "";
    if (isViewingTutorial()) {
        wrnStr += `<h5 class="text-primary">${transl('TutorialTitle_html')}</h5>`;
    } else if (!gameInfo.playing) {
        wrnStr += `<button style="width: 100%;" class="btn btn-lg btn-success"
            onclick="clickStartButton()">${transl('Back to Menu')}</button>
        `;
        if (additionalBar.style.display !== 'none')
            additionalBar.style.display = 'none';
    } else {
        let audioPlaying = getSoundWalkAudioPlaying(true);
        let hasAudioEnded = audioPlaying && audioPlaying.ended;
        if (audioPlaying) {
            if (isSoundWalkAudioManuallyPaused() || hasAudioEnded) {
                // Play button to unpause audio
                if (hasAudioEnded)
                    wrnStr += `<button class="btn btn-lg btn-primary" onclick="pauseUnpauseSoundWalkAudio()"><i class="fa-solid fa-rotate-left"></i></button>`;
                else
                    wrnStr += `<button class="btn btn-lg btn-info" onclick="pauseUnpauseSoundWalkAudio()"><i class="fa-solid fa-play"></i></button>`;
            } else {
                // Pause button
                wrnStr += `<button class="btn btn-lg btn-primary" onclick="pauseUnpauseSoundWalkAudio()"><i class="fa-solid fa-pause"></i></button>`;
            }
            const audioProgress = getAudioProgressNice();
            if (audioProgress)
                wrnStr += audioProgress;
            else
                wrnStr += `<span class="ms-2 me-2 text-muted">${transl('Audio loading...')}</span>`;
            if (getTextOfCurrentAudio()) {
                // Open text modal button
                wrnStr += `<button class="btn btn-lg btn-secondary position-relative"
                onclick="showAudioTextModal()"><i class="fa-solid fa-book-open"></i>`;
                if (!gameInfo.hasOpenedTextTranscript) {
                    wrnStr += `<span class="position-absolute top-0 start-100 translate-middle p-2 bg-danger border border-light rounded-circle">
                                    <span class="visually-hidden">New</span>
                                </span>`;
                }
                wrnStr += `</button>`;
            }
        }
        let additionalStr = "";
        if (gameInfo.locationIsOutdated) {
            additionalStr = `<span class="text-secondary"><strong>${transl('Location outdated')}</strong></span>`;
        } else if (isProcessing()) {
            additionalStr = `<img src="images/loading-circle.gif" width="16" height="16"
            alt="Loading..."><span class="ms-2 text-secondary"><strong>${transl('Loading...')}</strong></span>`;
        } else if (hasPointsToGo()) {
            // Check if too far from the next point
            let isFar = isFarFromNextPoints();
            if (isFar) {
                let distanceText = transl('Too far from next point');
                distanceText = distanceText.replace('{DISTANCE}', isFar[1]);
                additionalStr = `<span class="text-danger"><strong>${distanceText}</strong></span>`;
            } else if (!audioPlaying || hasAudioEnded) {
                additionalStr = `<span class="text-success"><strong>${transl('Proceed to a point')}</strong></span>`;
            }
        }
        if (additionalBar.innerHTML !== additionalStr) {
            additionalBar.innerHTML = additionalStr;
            additionalBar.style.display = 'flex';
        }
    }
    if (warningBar.innerHTML !== wrnStr)
        warningBar.innerHTML = wrnStr;

    let infoBar = document.getElementById('info_bar');
    let infoStr = `<span>${VERSION}</span>`;
    let currDateStr = new Date().toLocaleString();
    infoStr += `<span>${currDateStr}</span>`;
    infoBar.innerHTML = infoStr;
}

// Toggle language on button click
const languageToggleButton = document.getElementById('language-toggle');
if (languageToggleButton) {
    languageToggleButton.addEventListener('click', () => {
        onClickChgLangBtn();
    });
}

function onMapClick(e) {
    if (!controllableLocation)
        return;
    let coords = e.latlng;
    // alert(`[Test] Moved to: ${coords.lat}, ${coords.lng}`);
    gameInfo.currentLocation.coords.latitude = coords.lat;
    gameInfo.currentLocation.coords.longitude = coords.lng;
    // Save in local storage
    localStorage.setItem('TEST_lastLocation', JSON.stringify(
        [coords.lat, coords.lng]
    ));
    onPlayerPositionUpdated();
}

function initMap() {
    gameInfo.map = L.map('map').setView(DEFAULT_FAKE_LOCATION, ZOOM_OPTIONS.min);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: ZOOM_OPTIONS.max,
        attribution: MAP_ATTRIBUTION
    }).addTo(gameInfo.map);
    gameInfo.map.attributionControl.setPrefix(''); // Remove 'Leaflet' from attribution

    // Player marker gets auto created in device orientation event.

    // Used for other markers
    gameInfo.secondFGroup = L.featureGroup();
    gameInfo.secondFGroup.addTo(gameInfo.map);

    gameInfo.mainFGroup = L.featureGroup();

    gameInfo.playerCircle = L.circle(DEFAULT_FAKE_LOCATION, {
        opacity: 0.1,
    }).bindPopup(' ').addTo(gameInfo.mainFGroup);

    // Fit the markers in the map view
    // so the user sees even if far away
    gameInfo.mainFGroup.addTo(gameInfo.map);;

    gameInfo.map.on('click', onMapClick);

    // Check in 5s if playerMarker not initialized, create it with user_pin icon
    setTimeout(() => {
        if (!gameInfo.playerMarker) {
            gameInfo.playerMarker = L.marker(DEFAULT_FAKE_LOCATION, {
                icon: MAP_ICONS.user_pin
            }).addTo(gameInfo.mainFGroup);
        }
    }, 5000);
}

function createToastNotif(type, title, content,
        autoHide = false, customId = null, customBg = null, preventClose = false
) {
    const toastId = customId || 'notif-' + type + '-' + title;
    // Check in DOM if toast with the same id already exists, delete it if so
    let existingToast = document.getElementById(toastId);
    if (existingToast) {
        const toastInstance = bootstrap.Toast.getInstance(existingToast);
        toastInstance.hide();
    }
    let toast = document.createElement('div');
    toast.classList.add('toast', 'fade', 'custom-centered-notif', 'shadow-lg', 'border', ('border-'+type));
    if (customBg) {
        toast.classList.add('text-bg-' + customBg);
    }
    toast.setAttribute('id', toastId);
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'assertive');
    toast.setAttribute('aria-atomic', 'true');
    toast.setAttribute('data-bs-autohide', autoHide ? 'true' : 'false');
    let toastHTML = `<div class="toast-header">`;

    // If title starts with transl_, apply data-key
    if (title.startsWith('transl_')) {
        let key = title.substring(7);
        toastHTML += `<strong class="me-auto text-${type}" data-key="${key}"></strong>`;
    } else {
        toastHTML += `<strong class="me-auto text-${type}">${title}</strong>`;
    }
    if (!preventClose)
        toastHTML += `<button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>`;
    
    toastHTML += `</div>`;

    // If content starts with transl_, apply data-key
    if (content.startsWith('transl_')) {
        let key = content.substring(7);
        toastHTML += `<div class="toast-body" data-key="${key}"></div>`;
    }
    else
        toastHTML += `<div class="toast-body">${content}</div>`;

    toast.innerHTML = toastHTML;
    document.body.appendChild(toast);

    // Delete toast when hidden
    toast.addEventListener('hidden.bs.toast', function() {
        toast.remove();
    });

    let toastInstance = new bootstrap.Toast(toast);
    toastInstance.show();
    applyTranslations(null, toast);
}

function createModalPopup(type, title, content, buttons = [],
    noCloseButton = false, notFullscreen = false, customId = null,
    closeBtnText = 'Close')
{
    const modalId = customId || 'modalPopup-' + type + '-' + Math.floor(Math.random() * 1000);
    // Check in DOM if modal with the same id already exists, delete it if so
    let existingModal = document.getElementById(modalId);
    if (existingModal) {
        const modalInstance = bootstrap.Modal.getInstance(existingModal);
        modalInstance.hide();
    }

    let modal = document.createElement('div');
    modal.classList.add('modal', 'fade', 'shadow-lg', 'border', ('border-'+type));
    modal.setAttribute('id', modalId);
    modal.setAttribute('tabindex', '-1');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-labelledby', 'modalTitle');
    modal.setAttribute('aria-hidden', 'true');
    let modalHTML = `<div class="modal-dialog `;
    if (!notFullscreen) {
        modalHTML += `modal-fullscreen"`;
    }
    modalHTML += `role="document">
            <div class="modal-content">`;
        modalHTML += `<div class="modal-header">`;
    if (title) {
        // If title starts with transl_, apply data-key
        if (title.startsWith('transl_')) {
            let key = title.substring(7);
            modalHTML += `<h2 class="modal-title text-${type}" id="modalTitle" data-key="${key}"></h2>`;
        } else
            modalHTML += `<h2 class="modal-title text-${type}" id="modalTitle">${title}</h2>`;
    }

    if (!noCloseButton) {
        modalHTML += `
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="${closeBtnText}"></button>
        `;
    }
    modalHTML += `</div>`;
    // If content starts with transl_, apply data-key
    if (content.startsWith('transl_')) {
        let key = content.substring(7);
        modalHTML += `<div class="modal-body" data-key="${key}"></div>`;
    }
    else
        modalHTML += `<div class="modal-body">${content}</div>`;
    
    modalHTML += `<div class="modal-footer d-flex justify-content-between text-center">`;
    if (!noCloseButton) {
        modalHTML += `
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" data-key="${closeBtnText}"></button>`;
    }
    if (buttons) {
        buttons.forEach(btn => {
            if (btn.content)
                modalHTML += `<button type="button" class="btn btn-${btn.type}" id="${btn.id}">${btn.content}</button>`;
            else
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
            if (buttonElement && (btn.onclick_func || btn.shouldClose)) {
                buttonElement.addEventListener('click', () => {
                    let shouldClose = btn.shouldClose;
                    if (btn.onclick_func) {
                        const result = btn.onclick_func(btn.onclick_func_data || null);
                        if (btn.closeOnFuncSuccess && result) {
                            shouldClose = true;
                        }
                    }
                    if (shouldClose) {
                        const modalElement = document.getElementById(modalId);
                        const modalInstance = bootstrap.Modal.getInstance(modalElement);
                        modalInstance.hide();
                    }
                });
            }
        });
    }

    // Delete modal when hidden
    modal.addEventListener('hidden.bs.modal', function() {
        modal.remove();
    });

    let modalOptions;
    if (!notFullscreen) {
        modalOptions = {
            backdrop: 'static',
            keyboard: false
        };
    }
    
    let modalInstance = new bootstrap.Modal(modal, modalOptions);
    modalInstance.show();
    
    applyTranslations(null, modal);

    return modalId;
}

function destroyAudioTextModalIfExists() {
    let audioTextModal = document.getElementById('audioTextModal');
    // Delete if already exists
    if (audioTextModal) {
        const modalInstance = bootstrap.Modal.getInstance(audioTextModal);
        modalInstance.hide();
    }
}

function showAudioTextModal() {
    if (!gameInfo.playing) return;
    destroyAudioTextModalIfExists();

    if (!getSoundWalkAudioPlaying(true)) return;

    let textInfo = getTextOfCurrentAudio();
    if (!textInfo) return;

    let title;
    if (textInfo[1] == '_start') {
        title = transl('Initial Audio');
    } else if (textInfo[1] == '_end') {
        title = transl('Final Audio');
    } else {
        title = textInfo[1];
    }

    title = `<i class="fa-solid fa-book-open me-2"></i>${title}`;

    gameInfo.hasOpenedTextTranscript = true;

    createModalPopup('primary', title, textInfo[0], [], false, true, 'audioTextModal');
}

function stopTestAudio() {
    if (testAudio) {
        testAudio.pause();
        testAudio.currentTime = 0;
    }
}
function playTestAudio() {
    if (!testAudio)
        testAudio = new Audio('audio/test_guitar.mp3');
    
    if (testAudio.currentTime > 0 && !testAudio.ended) {
        testAudio.pause();
        testAudio.currentTime = 0;
        return;
    }
    
    testAudio.play();
}

function logGameAction(data) {
    if (gameInfo.sessionStats) {
        gameInfo.sessionStats.logGameAction(data, gameInfo.currentLocation);
    }
}

function showGuidelinesBeforeBegin(data) {

    let chosenLang = null;
    // Get selected audio language
    let audioSelector = document.getElementById('audioSelector');
    if (audioSelector) {
        chosenLang = audioSelector.value;
    }
    data.chosenLang = chosenLang;
    
    createModalPopup('secondary', transl('Guidelines'), transl('Guidelines_html'), [

        {
            type: 'warning',
            content: '<i class="fa-solid fa-arrow-left"></i>',
            id: 'button_tgoBack',
            onclick_func: onSelectSoundWalk,
            onclick_func_data: data,
            closeOnFuncSuccess: true
        },
        {
            type: 'success',
            key: 'Start',
            id: 'button_initSoundWalk',
            onclick_func: initSoundWalk,
            onclick_func_data: data,
            closeOnFuncSuccess: true
        },
    ], true);
}

function warnOnUnloadPage(event) {
    if (DEBUG_IGNORE_CLOSE_PAGE_WRN) return;
    event.preventDefault(); // Some browsers require this
    event.returnValue = ''; // This triggers the confirmation dialog
}

function beginSoundWalk() {
    startSoundWalk();
    
    gameInfo.map.fitBounds(gameInfo.mainFGroup.getBounds(), {
        maxZoom: ZOOM_OPTIONS.max
    });

    
    // Force visual bar update
    updateInfoBar();
}

function initSoundWalk(data) {
    if (gameInfo.playing) {
        return false;
    }
    const swID = data.swID;
    const chosenLang = data.chosenLang;

    stopTestAudio();

    try {
        loadSoundWalk(swID, chosenLang);
    } catch (error) {
        console.error(error);
        createModalPopup('danger', transl('Error'), transl('FailedToLoad'));
        return false;
    }
    gameInfo.playing = {
        soundWalkId: swID,
    };

    // destroy previous session data if any
    if (gameInfo.sessionStats) {
        gameInfo.sessionStats = null;
    }

    // Monitor session only if previously allowed
    if (getUserPreference('consentStats'))
        gameInfo.sessionStats = new SessionStats(VERSION, VERSION_DATE, swID);
    else
        console.log("Not tracking session stats due to consent disallow")

    // Hide previously shown download stats nav btn
    dlStatsListItem.style.display = 'none';

    updateNavButtons();

    if (!gameInfo.warnedAboutBadAccuracy && gameInfo.currentLocation.coords.accuracy > ACCURACY_TOO_HIGH) {
        let warnText = transl('location-not-accurate');
        warnText = warnText.replace('{ACCURACY}', ACCURACY_TOO_HIGH);
        
        createToastNotif('danger', transl('Attention'), warnText, true);
        gameInfo.warnedAboutBadAccuracy = true;
    }

    pushPageToHistory('game');

    window.addEventListener('beforeunload', warnOnUnloadPage);

    if (!gameInfo.pendingStartAfterTutorial || getUserPreference('dontShowAgainTut')) {
        // If no tutorial, start
        beginSoundWalk();
    } else if (!gameInfo.viewingTutorial && !getUserPreference('dontShowAgainTut')) {
        // Show tutorial if still pending to start a soundwalk after
        toggleTutorial();
    }

    // Force visual bar update
    updateInfoBar();

    return true;
}

function downloadSessionDataFile() {
    if (gameInfo.sessionStats) {
        gameInfo.sessionStats.download();
    }
}

function endGame(reachedTheEnd) {
    if (!gameInfo.playing) {
        return;
    }

    unloadSoundWalk();

    stopViewingRoute();

    gameInfo.playing = null;

    let contentHtml = transl('GameOver_html');
    if (gameInfo.sessionStats) {
        gameInfo.sessionStats.finish();
        
        // Show additional button in nav
        dlStatsListItem.style.display = 'block';

        contentHtml += `
        <div class="alert alert-info" role="alert">
            ${transl('SessionDataDL_html')}
            <button class="btn btn-info"
                onclick="downloadSessionDataFile()">
                <i class="fa-solid fa-file-arrow-down me-1"></i>
                ${transl('Download')}
            </button>
        </div>
        `;
    } else {
        contentHtml += `
        <div class="alert alert-secondary" role="alert">
            ${transl('NoSessionData_html')}
        </div>
        `;
    }

    // Create ended info game modal
    createModalPopup('success', transl('GameOver'), contentHtml);

    window.removeEventListener('beforeunload', warnOnUnloadPage);

    updateNavButtons();
}

function stopWatchingPosition() {
    if (gameInfo.watchId) {
        navigator.geolocation.clearWatch(gameInfo.watchId);
        gameInfo.watchId = null;
    }
}

function userPositionError(err) {
    if (controllableLocation) return;

    console.error('Geolocation error:', err);
    const errorCode = err.code;

    // Mark the location as outdated if loaded and not controllable
    if (gameInfo.currentLocation) {
        if (gameInfo.locationIsOutdated) return;

        gameInfo.locationIsOutdated = true;
        console.log('Location cached is outdated');

        if (errorCode === 1) {
            // Geolocation Permission denied
            createToastNotif('danger', transl('Error'),
                transl('unable-to-get-location') + `<br><br><strong>` + transl('location-permission-blocked') + `</strong>`
            );
        }
        return;
    }

    loadingDiv.innerHTML = '';
    var errorImage = document.createElement('img');
    errorImage.src = 'images/error-x.png';
    errorImage.width = 100;
    errorImage.height = 100;
    errorImage.alt = 'Error';
    var h2 = document.createElement('h2');
    h2.style.color = '#ff0000';
    h2.textContent = transl('Error');
    var p = document.createElement('p');
    let contentHtml = transl('unable-to-get-location');
    if (errorCode === 1) {
        // Inform that browser has blocked permission
        contentHtml += `<br><br><strong>` + transl('location-permission-blocked') + `</strong>`;
    }
    // Add button to reload the webpage
    contentHtml += `<br><br><button class="btn btn-primary" onclick="window.location.reload();">${transl('Try Again')}</button>`;
    p.innerHTML = contentHtml;
    loadingDiv.style.display = 'flex';
    loadingDiv.appendChild(errorImage);
    loadingDiv.appendChild(h2);
    loadingDiv.appendChild(p);

    // Try obtain location anyway as this may fix the unable to get issue
    obtainLocation();

    stopWatchingPosition();
}

function hideLoadingScreen() {
    if (gameInfo.waitingInit) {
        gameInfo.waitingInit = false;
        
        loadingDiv.innerHTML = '';
        loadingDiv.style.display = 'none';

        if (DEBUG_DONT_SHOW_INTRO) return;

        showIntroModal();
    }
}

function getLangEmoji(lang) {
    switch (lang) {
        case 'pt':
            return '🇵🇹';
        case 'en':
            return '🇬🇧';
        default:
            return lang;
    }
}
function getLangName(lang) {
    switch (lang) {
        case 'pt':
            return 'Português';
        case 'en':
            return 'English';
        default:
            return lang;
    }
}

function onSelectSoundWalk(data) {
    if (gameInfo.playing) return;

    const preventCloseButton = data.preventCloseButton;
    const swID = data.swID;

    const soundwalks = getAvailableSoundWalks();
    const swInfo = soundwalks.find(sw => sw.id === swID);
    if (!swInfo) {
        console.error('Soundwalk not found:', swID);
        return;
    }

    let chosenLang = data.chosenLang || gameInfo.currentLanguage;

    // Create audio language dropdown
    let audioSelector = `
    <form class="mb-3">
    <div class="input-group">
        <label class="input-group-text" for="audioSelector">${transl('Audio')}</label>
        <select class="form-select" id="audioSelector">`;
    for (let lang of Object.keys(swInfo.audios)) {
        audioSelector += `<option`;
        if (lang === chosenLang) {
            audioSelector += ` selected`;
        }
        audioSelector += ` value="${lang}">${getLangEmoji(lang)} ${getLangName(lang)}</option>`;
    }
    audioSelector += `</select>
    </div>
    </form>`;
    let contentHtml = '';
    if (swInfo.previewImageFilename)
        contentHtml += `<img class="img-fluid mb-3" src="images/soundwalks/${swID}/${swInfo.previewImageFilename}" alt="${swInfo.name}">`;
    contentHtml += audioSelector;
    contentHtml += `<p data-key="${swID}_intro_html"></p>`;
    contentHtml += `<p><i class="color-red fa-solid fa-map-pin me-2"></i>${swInfo.location}</p>`;

    if (swInfo.attributes.greenArea) {
        contentHtml += `<p>${ICON_NATURE}<span class="ms-2">${transl('Green area')}</span></p>`;
    } else if (swInfo.attributes.urbanArea) {
        contentHtml += `<p>${ICON_URBAN}<span class="ms-2">${transl('Urban area')}</span></p>`;
    }
    if (swInfo.attributes.wheelchairFriendly) {
        contentHtml += `<p>${ICON_WHEELCHAIR}<span class="ms-2">${transl('Wheelchair friendly')}</span></p>`;
    }

    contentHtml += transl('SoundWalkIntro_html');

    // contentHtml = contentHtml.replace('{CREATION_DATE}', swInfo.creationDate);
    contentHtml = contentHtml.replace('{DURATION}', swInfo.durationMin);

    createModalPopup('success', swInfo.name, contentHtml, [
        {
            type: 'warning',
            content: '<i class="fa-solid fa-arrow-left"></i>',
            id: 'button_tgoBack',
            onclick_func: showSelectionMenu,
            onclick_func_data: {
                preventCloseButton: preventCloseButton
            },
            closeOnFuncSuccess: true
        },
        {
            type: 'success',
            key: 'Continue',
            id: 'button_proceedToGuidelines',
            onclick_func: showGuidelinesBeforeBegin,
            onclick_func_data: {
                preventCloseButton: preventCloseButton,
                swID: swID,
                chosenLang: chosenLang
            },
            shouldClose: true,
        },
    ], preventCloseButton);

    return true;
}

function showSelectionMenu(data) {
    const preventCloseButton = data.preventCloseButton;
    const soundwalks = getAvailableSoundWalks();

    // <div class="row">
    //     <img class="d-block mx-auto" style="width: 220px; height: auto;" src="images/soundspot_lightbg.png" alt="SoundSpot Logo">
    // </div>
    let contentHtml = `<div class="container text-center">
    <div class="row mb-2" data-key="SelectorText_html"></div>
    <div class="row">`;
    soundwalks.forEach(sw => {
        let audiosStr = '';
        for (let lang of Object.keys(sw.audios)) {
            audiosStr += `<span class="me-1">${getLangEmoji(lang)}</span>`;
        };
        let accessibilityIcons = '';
        if (sw.attributes.greenArea) {
            accessibilityIcons += `<span class="ms-1">${ICON_NATURE}</span>`;
        } else if (sw.attributes.urbanArea) {
            accessibilityIcons += `<span class="ms-1">${ICON_URBAN}</span>`;
        }
        if (sw.attributes.wheelchairFriendly) {
            accessibilityIcons += `<span class="ms-1">${ICON_WHEELCHAIR}</span>`;
        }
        contentHtml += `<div class="col-sm-6 mb-3 mb-sm-0">
        <div class="card" style="cursor: pointer;" id="card-select-${sw.name}">`;
        if (sw.previewImageFilename)
            contentHtml += `<img class="card-img-top" src="images/soundwalks/${sw.id}/${sw.previewImageFilename}" alt="${sw.name}">`;
        contentHtml += `
            <div class="card-body fs-small">
                <h6 class="card-title">${audiosStr} ${sw.name} ${accessibilityIcons}</h6>
                <p class="card-text" data-key="${sw.id}_shortDesc_html"></p>

                <div class="d-flex justify-content-between">
                    <span><i class="fa-solid fa-clock me-2"></i><strong>${sw.durationMin} min</strong></span>
                    <span><i class="color-red fa-solid fa-map-pin me-2"></i>${sw.location}</span>
                </div>
            </div>
            <div class="card-footer">
                <button type="button" style="width: 100%;" id="btn-select-${sw.name}" class="btn btn-lg btn-primary" data-key='Select'></button>
            </div>
        </div></div>`;
    });
    contentHtml += `</div></div>`;

    let btns = [];
    if (preventCloseButton)
        btns = [
            {
                type: 'dark',
                content: `<i class="fas fa-language"></i><span class="ms-2" data-key="CurrLanguageName"></span>`,
                id: 'button_chglangintro',
                shouldClose: false,
                onclick_func: onClickChgLangBtn
            },
            {
                type: 'secondary',
                key: 'About',
                id: 'button_about',
                shouldClose: false,
                onclick_func: onClickAboutBtn
            },
        ];

    const modalId = createModalPopup('success', transl('Welcome to SoundSpot!'), contentHtml, btns, preventCloseButton);

    
    soundwalks.forEach(sw => {

        function selectThis(evt) {
            evt.stopPropagation();
            const modalElement = document.getElementById(modalId);
            const modalInstance = bootstrap.Modal.getInstance(modalElement);
            modalInstance.hide();
            onSelectSoundWalk({swID: sw.id, preventCloseButton: preventCloseButton});
        }
        
        document.getElementById(`btn-select-${sw.name}`).addEventListener('click', selectThis);
        document.getElementById(`card-select-${sw.name}`).addEventListener('click', selectThis);
    });

    pushPageToHistory('selection', {
        preventCloseButton: preventCloseButton
    });

    return true;
}

function showChangelogPopupIfNewVersion() {
    const lastVersionSaved = localStorage.getItem('SoundSpot-lastVersion');
    if (lastVersionSaved && lastVersionSaved !== VERSION) {
        let contentHtml = transl('HasBeenUpdated_html');
        contentHtml = contentHtml.replace('{VERSION}', VERSION + ' (' + VERSION_DATE + ')');
        createModalPopup('primary', transl('New Version'), contentHtml, [], false, true, 'changelogPopup', 'OK');
    }
    localStorage.setItem('SoundSpot-lastVersion', VERSION);
}

function showIntroModal() {
    if (DEBUG_AUTO_START) {
        setTimeout(() => {
            if (initSoundWalk({swID: DEBUG_AUTO_START, chosenLang: 'pt'}));
                beginSoundWalk();
        }, 500);
        return;
    }
    let btns = [

        {
            type: 'dark',
            content: `<i class="fas fa-language"></i><span class="ms-2" data-key="CurrLanguageName"></span>`,
            id: 'button_chglangintro',
            shouldClose: false,
            onclick_func: onClickChgLangBtn
        },
        {
            type: 'success',
            key: 'Continue',
            id: 'button_continue',
            onclick_func: showSelectionMenu,
            onclick_func_data: {
                preventCloseButton: true,
            },
            closeOnFuncSuccess: true,
        },
        {
            type: 'secondary',
            key: 'About',
            id: 'button_about',
            shouldClose: false,
            onclick_func: onClickAboutBtn
        },
    ];
    let contentHtml = `
    <div class="container text-center">
        <div class="row">
            <img class="d-block mx-auto" style="width: 220px; height: auto;" src="images/soundspot_lightbg.png" alt="SoundSpot Logo">
        </div>
        <div class="row">
            <div data-key="IntroNotif_html"></div>
        </div>
        <div class="row">
            <div class="alert alert-info" role="alert">
                <div class="form-check form-switch form-check-inline">
                    <input class="form-check-input" role="switch" type="checkbox" value=""
                        id="sessionStatsConsent" ${getUserPreference('consentStats') ? 'checked' : ''}
                        onchange="updateUserPreference('consentStats', this.checked)">
                    <label class="form-check-label" for="sessionStatsConsent">
                        <span data-key="ConsentStatsQuestion"></span>
                    </label>
                </div>
                <div class="fs-small mt-3">
                    ${transl('StatsInfo_html')}
                </div>
            </div>
        </div>
    </div>
    `;
    createModalPopup('success', 'transl_Welcome to SoundSpot!', contentHtml, btns, true);

    pushPageToHistory('intro', {
        preventCloseButton: true
    });

    showChangelogPopupIfNewVersion();
}

function resetLastKnownLocation() {
    if (gameInfo.playing && gameInfo.sessionStats)
        gameInfo.sessionStats.resetLastKnownLocation();
}

function resetWalkedDistance() {
    if (gameInfo.playing && gameInfo.sessionStats)
        gameInfo.sessionStats.resetWalkedDistance();
}


function userPositionSuccess(position) {
    // Ignore if controllable location is enabled
    if (!controllableLocation) {

        // if (gameInfo.lastLocationReceivedAt) {
        //     let diff = new Date() - gameInfo.lastLocationReceivedAt;
        //     console.log('Time since last location received:', diff);
        // }
        gameInfo.lastLocationReceivedAt = new Date();
        if (gameInfo.locationIsOutdated) {
            resetLastKnownLocation();
            gameInfo.locationIsOutdated = false;
        }

        if (gameInfo.currentLocation &&
            gameInfo.currentLocation.coords.latitude === position.coords.latitude
            && gameInfo.currentLocation.coords.longitude === position.coords.longitude
            && gameInfo.currentLocation.coords.accuracy === position.coords.accuracy
        ) {
            return;
        }
            
        
        let panToNewLocation = false;
        if (gameInfo.currentLocation) {
            // Meters
            const distanceToNewLocation = L.latLng(gameInfo.currentLocation.coords.latitude, gameInfo.currentLocation.coords.longitude)
                .distanceTo(L.latLng(position.coords.latitude, position.coords.longitude));
            // If far, pan map to new location
            if (distanceToNewLocation > 20) {
                panToNewLocation = true;
            }
        }

        gameInfo.currentLocation = position;

        onPlayerPositionUpdated();

        if (gameInfo.waitingInit) {
            gameInfo.map.panTo([position.coords.latitude, position.coords.longitude]);

            hideLoadingScreen();
        } else if (panToNewLocation) {
            gameInfo.map.panTo([position.coords.latitude, position.coords.longitude]);
        }
    }
}

function togControllableLocation() {
    if (!DEBUG_ALLOW_CONTROL_LOCATION) {
        console.log("Controllable location is currently disabled.");
        return;
    }
    controllableLocation = !controllableLocation;
    localStorage.setItem('TEST_controllableLocation', controllableLocation ? 'enabled' : 'disabled');

    let textSpan = document.getElementById('controllableLocation_text');
    if (textSpan) {
        textSpan.textContent = controllableLocation ? 'ON' : 'OFF';
        textSpan.classList.remove(controllableLocation ? 'text-secondary' : 'text-success');
        textSpan.classList.add(controllableLocation ? 'text-success' : 'text-secondary');
    }

    let fakeLocation = DEFAULT_FAKE_LOCATION;
    let savedLocation = localStorage.getItem('TEST_lastLocation');
    if (savedLocation) {
        try {
            let coords = JSON.parse(savedLocation);
            fakeLocation = [coords[0], coords[1]];
        } catch (error) {
            fakeLocation = DEFAULT_FAKE_LOCATION;
        }
    }
    gameInfo.currentLocation = {
        coords: {
            latitude: fakeLocation[0],
            longitude: fakeLocation[1],
            accuracy: 5
        },
        timestamp : new Date().getTime()
    };
    gameInfo.locationIsOutdated = controllableLocation ? false : true;
    resetLastKnownLocation();
    resetWalkedDistance();
    onPlayerPositionUpdated();
    gameInfo.map.panTo(fakeLocation);
    obtainLocation();

    hideLoadingScreen();
}

function obtainLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(userPositionSuccess, userPositionError, GEOLOCATION_OPTIONS);
    }
}

function startWatchingPosition() {
    if (navigator.geolocation) {
        gameInfo.watchId = navigator.geolocation.watchPosition(userPositionSuccess, userPositionError, GEOLOCATION_OPTIONS);
    } else {
        userPositionError({ code: 0, message: 'Geolocation is not supported by this web browser.' });
    }
}

function onClickChgLangBtn() {
    gameInfo.currentLanguage = gameInfo.currentLanguage === 'en' ? 'pt' : 'en';
    document.documentElement.lang = gameInfo.currentLanguage;
    localStorage.setItem('language', gameInfo.currentLanguage); // Save preference
    applyTranslations();
}

// Change language button
chgLangBtn.addEventListener('click', function() {
    onClickChgLangBtn();
});

function closeAboutModal() {
    
    // Delete modal with that id if any
    let aboutModal = document.getElementById('aboutModal');
    if (aboutModal) {
        const modalInstance = bootstrap.Modal.getInstance(aboutModal);
        modalInstance.hide();
    }
}

function onClickAboutBtn() {
    let appTesting;
    if (DEBUG_ALLOW_CONTROL_LOCATION) appTesting = `
        <button onclick="togControllableLocation()" type="button" class="btn btn-info"
            data-key="Control Location"></button>
        <span class="ms-1" id="controllableLocation_text">
            ${controllableLocation ? 'ON' : 'OFF'}
        </span>`;
    
    const tutorialBtn = isViewingTutorial() ? `
    <button style="width: 100%;" class="btn btn-success" onclick="toggleTutorial()"><i
        class="fas fa-circle-check me-2"></i><span
        data-key="Finish Tutorial"></span></button></p>
    </button>
    ` : `
    <button style="width: 100%;" class="btn btn-primary" onclick="toggleTutorial()"><i
        class="fas fa-circle-question me-2"></i><span
        data-key="Show Tutorial"></span></button></p>
    </button>`;

    let aboutModalHtml = `
    <div class="modal fade" id="aboutModal" tabindex="-1" aria-labelledby="aboutModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-fullscreen">
            <div class="modal-content">
                <div class="modal-header">
                    <h4 class="modal-title text-success" id="aboutModalLabel">
                        <img class="rounded-circle me-2" src="images/favicon2.png" alt="Logo" width="32" height="32">
                        SoundSpot
                    </h4>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                    <ol>
                        <li>
                            <h5 data-key="Tutorial"></h5>
                            <p>${tutorialBtn}</p>
                        </li>

                        <li>
                            <h5 data-key="Contact Us"></h5>
                            <p><a href="mailto:hello@frocha.net"><i class="fas fa-envelope ms-2 me-2"></i>hello@frocha.net</a></p>
                        </li>

                        <li>
                            <h5 data-key="Credits"></h5>
                            <p data-key="credits-text_html"></p>

                            <h6 data-key="Source Code"></h6>
                            <p><a href="https://github.com/Fernando-A-Rocha/soundspot-webapp" target="_blank">GitHub <i class="fa-brands fa-github"></i></a> (<span data-key="Open Source"></span>) - AGPLv3 License</p>

                            <h6 data-key="Libraries Used"></h6>
                            <ul>
                                <li><p><a href="https://leafletjs.com" target="_blank">LeafletJS</a> - BSD 2-Clause "Simplified" License</p></li>
                            </ul>
                            <h6 data-key="Data Sources/APIs Used"></h6>
                            <ul>
                                <li><p><a href="https://www.openstreetmap.org" target="_blank">OpenStreetMap</a> - Open Database License (ODbL)</p></li>
                                <li><p><a href="https://open-meteo.com/" target="_blank">Open-Meteo Weather API</a> - AGPLv3 License</p></li>
                            </ul>
                        </li>

                        <li>
                            <h5 data-key="Privacy & Data"></h5>
                            <div data-key="privacy-text_html"></div>
                        </li>

                        <li>
                            <h5 data-key="Version"></h5>
                            <p>${VERSION} - ${VERSION_DATE}</p>
                        </li>

                        ${appTesting ? `
                        <li>
                            <h5 data-key="TestWarning"></h5>
                            <p>
                                ${appTesting}
                            </p>
                        </li>
                        ` : ''}
                    </ol>
                    <p>
                    </p>
                </div>
                <div class="modal-footer d-flex justify-content-between">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" data-key="Close"></button>
                </div>
            </div>
        </div>
    </div>
    `;

    closeAboutModal();

    document.body.insertAdjacentHTML('beforeend', aboutModalHtml);

    // show modal
    let aboutModalElement = document.getElementById('aboutModal');
    applyTranslations(null, aboutModalElement);

    // Delete modal when hidden
    aboutModalElement.addEventListener('hidden.bs.modal', function() {
        aboutModalElement.remove();
    });

    let aboutModalInstance = new bootstrap.Modal(aboutModalElement);
    aboutModalInstance.show();
}

// About button
aboutBtn.addEventListener('click', function() {
    onClickAboutBtn();
});
document.getElementById('nav_logo').addEventListener('click', function() {
    onClickAboutBtn();
});

function updateNavButtons() {
    if (gameInfo.playing) {
        startStopBtn.setAttribute('data-key', 'Stop Playing');
        startStopBtn.classList.remove('btn-success');
        startStopBtn.classList.add('btn-danger');
        if (gameInfo.viewingRoute) {
            btnTogRoute.classList.add('tog_route_activated');
        } else {
            btnTogRoute.classList.remove('tog_route_activated');
        }
        btnTogRoute.style.display = 'block';
    } else {
        startStopBtn.setAttribute('data-key', 'Start');
        startStopBtn.classList.remove('btn-danger');
        startStopBtn.classList.add('btn-success');
        btnTogRoute.style.display = 'none';
    }
    applyTranslations(null, startStopBtn);
}

function clickStartButton() {
    if (gameInfo.playing) return;

    showSelectionMenu({
        preventCloseButton: false
    });
}


// Start/Stop button
startStopBtn.addEventListener('click', function() {
    if (gameInfo.playing) {
        createModalPopup('danger', transl('Stop Playing'), transl('stop_playing_confirm_html'), [
            {
                type: 'danger',
                key: 'Stop Playing',
                id: 'button_stopPlaying',
                shouldClose: true,
                onclick_func: endGame
            }
        ]);
    }
    else {
        clickStartButton();
    }
});

function reloadPositionWatch() {
    stopWatchingPosition();
    startWatchingPosition();
}

// Reload position button
reloadPosBtn.addEventListener('click', function() {
    reloadPositionWatch();
});

// Open user preferences window
userPrefsBtn.addEventListener('click', function() {
    let contentHtml = `
        ${transl('PrefsIntro_html')}
        <hr>
        <div class="form-check form-switch form-check-inline">
            <input class="form-check-input" role="switch" type="checkbox" value=""
                id="sessionStatsConsent" ${getUserPreference('consentStats') ? 'checked' : ''}
                onchange="updateUserPreference('consentStats', this.checked)">
            <label class="form-check-label" for="sessionStatsConsent">
                <span data-key="ConsentStatsQuestion"></span>
            </label>
        </div>
        <div class="fs-small mt-3">
            ${transl('StatsInfo_html')}
        </div>
        <hr>
        <div class="form-check form-switch form-check-inline">
            <input class="form-check-input" role="switch" type="checkbox" value=""
                id="dontShowAgainTut" ${getUserPreference('dontShowAgainTut') ? 'checked' : ''}
                onchange="updateUserPreference('dontShowAgainTut', this.checked)">
            <label class="form-check-label" for="dontShowAgainTut">
                <span data-key="DontShowAgainTut"></span>
            </label>
        </div>
    `;
    createModalPopup('primary', transl('Preferences'), contentHtml, [], false, true, 'userPrefsPopup', 'OK');
});

// Click goto_player button
document.getElementById('goto_player').addEventListener('click', function(evt) {
    if (gameInfo.currentLocation) {
        evt.stopImmediatePropagation();
        gameInfo.map.panTo([gameInfo.currentLocation.coords.latitude, gameInfo.currentLocation.coords.longitude]);
    }
    reloadPositionWatch();
});
// Click tog route button
btnTogRoute.addEventListener('click', function(evt) {
    if (!gameInfo.playing) return;
    evt.stopImmediatePropagation();
    if (gameInfo.viewingRoute) {
        stopViewingRoute();
    } else {
        startViewingRoute();
    }
});

function hideNavContent() {
    navContent.style.display = 'none';
    navTog.classList.remove('color-link');
    navContent.classList.remove('fadeIn');
    window.removeEventListener('click', handleClickWindow);
}
navContent.querySelectorAll('button').forEach(btn => {
    if (btn.id === 'btn_chg_lang') return;
    btn.addEventListener('click', hideNavContent);
});

function handleClickWindow(evt) {
    // If click is outside navContent, hide it
    if (!navContent.contains(evt.target)) {
        hideNavContent();
    }
}

// Nav toggle btn
navTog.addEventListener('click', function(evt) {
    evt.stopImmediatePropagation();
    if (navContent.style.display === 'block') {
        hideNavContent();
    } else {
        navContent.style.display = 'block';
        navContent.classList.add('fadeIn');
        navTog.classList.add('color-link');
        window.addEventListener('click', handleClickWindow);
    }
});

function updateUserPreference(key, value) {
    gameInfo.userPreferences[key] = value;
    const prefStorageKey = USER_PREFS_STORAGE_KEY_PREFIX + key;
    localStorage.setItem(prefStorageKey, value);
    console.log("User pref updated", key, value);
}

function getUserPreference(key) {
    return gameInfo.userPreferences[key];
}

function loadUserPreferences() {
    
    let userPrefs = {};
    for (let prefKey of Object.keys(USER_PREFERENCES)) {
        const prefStorageKey = USER_PREFS_STORAGE_KEY_PREFIX + prefKey;
        let userPref = localStorage.getItem(prefStorageKey);
        if (userPref === 'true') userPref = true;
        else if (userPref === 'false') userPref = false;
        else if (userPref === null)
            userPref = USER_PREFERENCES[prefKey].defaultValue;
        else if (!(USER_PREFERENCES[prefKey].allowedValues.includes(userPref))) {
            userPref = USER_PREFERENCES[prefKey].defaultValue;
            localStorage.setItem(prefStorageKey, userPref);
        }
        userPrefs[prefKey] = userPref;
    }
    console.log("User preferences", userPrefs);
    return userPrefs;
}
function getWeatherIcon(code) {
    const weatherIcons = {
        0: "☀️",                                   // Clear sky
        1: "🌤️", 2: "⛅", 3: "☁️",                   // Mainly clear, partly cloudy, overcast
        45: "🌫️", 48: "🌫️",                         // Fog and depositing rime fog
        51: "🌦️", 53: "🌦️", 55: "🌧️",               // Drizzle: Light, moderate, dense
        56: "🌧️❄️", 57: "🌧️❄️",                      // Freezing drizzle: Light, dense
        61: "🌦️", 63: "🌧️", 65: "🌧️",               // Rain: Slight, moderate, heavy
        66: "🌧️❄️", 67: "🌧️❄️",                      // Freezing rain: Light, heavy
        71: "🌨️", 73: "🌨️", 75: "❄️",               // Snowfall: Slight, moderate, heavy
        77: "🌨️",                                   // Snow grains
        80: "🌦️", 81: "🌧️", 82: "⛈️",               // Rain showers: Slight, moderate, violent
        85: "🌨️", 86: "❄️",                         // Snow showers: Slight, heavy
        95: "⛈️",                                    // Thunderstorm: Slight/moderate
        96: "⛈️🧊", 99: "⛈️🧊"                         // Thunderstorm with hail: Slight, heavy
    };
    return weatherIcons[code] || "❓"; // Default if unknown
}

function getWeatherCached() {
    return JSON.parse(localStorage.getItem('savedWeather')) || null;
}

async function getCurrentWeather() {
    if (!gameInfo.currentLocation) return;

    const lastWeatherUpdate = localStorage.getItem('lastWeatherUpdate');
    
    // Update weather every x minutes
    if (getWeatherCached()
        && lastWeatherUpdate && new Date() - new Date(lastWeatherUpdate) < COOLDOWN_UPDATE_WEATHER_MS) {
        return;
    }
    localStorage.setItem('lastWeatherUpdate', new Date().toISOString());

    const latitude = gameInfo.currentLocation.coords.latitude;
    const longitude = gameInfo.currentLocation.coords.longitude;

    const openMeteoAPI = "https://api.open-meteo.com/v1/forecast?latitude="
        + latitude + "&longitude="
        + longitude + "&current=temperature_2m,weathercode";
    try {
        const response = await fetch(openMeteoAPI);
        if (!response.ok) {
            throw new Error('Failed to fetch weather data');
        }
        const weatherData = await response.json();
        // console.log(weatherData);
        const currTemp = weatherData.current.temperature_2m;
        const tempUnit = weatherData.current_units.temperature_2m;
        const weatherCode = weatherData.current.weathercode;
        const weatherIcon = getWeatherIcon(weatherCode);

        const savedWeather = { currTemp, tempUnit, weatherIcon };
        localStorage.setItem('savedWeather', JSON.stringify(savedWeather));

        return savedWeather;
    } catch (error) {
        console.error('Failed to fetch weather data:', error);
    }
}

function updateWeatherInfo() {
    getCurrentWeather().then(weatherData => {
        if (!weatherData) weatherData = getWeatherCached();
        if (!weatherData) return;
        console.log(weatherData);
        const { currTemp, tempUnit, weatherIcon } = weatherData;
        let weatherText = `${weatherIcon} ${currTemp}${tempUnit}`;
        navWeather.textContent = weatherText;
    });
}

navWeather.addEventListener('click', function() {
    if (!gameInfo.currentLocation) return;
    let weatherInfo = transl('WeatherInfo_html');
    weatherInfo = weatherInfo.replace('{WEATHER_API}', '<strong>Open-meteo</strong> (<a href="https://open-meteo.com/" target="blank">https://open-meteo.com/</a>)');
    weatherInfo = weatherInfo.replace('{CURRENT_COORDS}', `${gameInfo.currentLocation.coords.latitude}, ${gameInfo.currentLocation.coords.longitude}`);
    createToastNotif('primary', transl('Weather'), weatherInfo, false);
});

function makeRoutePreviewMarkers(doFitBounds = false) {
    if (!gameInfo.viewingRoute) {
        gameInfo.map.fitBounds(gameInfo.mainFGroup.getBounds(), {
            maxZoom: ZOOM_OPTIONS.max
        });
        return;
    }

    // Clear any previously created markers (shouldnt happen)
    for (let marker of Object.values(gameInfo.otherMarkers)) {
        gameInfo.secondFGroup.removeLayer(marker);
    }
    gameInfo.otherMarkers = [];

    // Create markers for each location
    let markers = createFullRouteMarkers();
    for (let marker of markers) {
        gameInfo.secondFGroup.addLayer(marker);
        gameInfo.otherMarkers.push(marker);
    }

    if (doFitBounds) {
        gameInfo.map.fitBounds(gameInfo.secondFGroup.getBounds(), {
            maxZoom: ZOOM_OPTIONS.max
        });
    }
}

function startViewingRoute() {
    if (!gameInfo.playing) return;
    if (gameInfo.viewingRoute) return;

    gameInfo.viewingRoute = true;
    
    makeRoutePreviewMarkers(true);

    updateNavButtons();
}
function stopViewingRoute() {
    if (!gameInfo.viewingRoute) return;

    gameInfo.viewingRoute = false;

    // Clear all previously created markers
    for (let marker of Object.values(gameInfo.otherMarkers)) {
        gameInfo.secondFGroup.removeLayer(marker);
    }
    gameInfo.otherMarkers = [];

    gameInfo.map.fitBounds(gameInfo.mainFGroup.getBounds(), {
        maxZoom: ZOOM_OPTIONS.max
    });

    updateNavButtons();
}


function destroyAllOpenModals() {
    let modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        let modalInstance = bootstrap.Modal.getInstance(modal);
        if (modalInstance) {
            modalInstance.hide();
        }
    });
}

function pushPageToHistory(page, options = {}) {
    history.pushState({
        page: page, options: options
    }, '', `?page=${page}`);
}
function replacePageInHistory(page, options = {}) {
    history.replaceState({
        page: page, options: options
    }, '', `?page=${page}`);
}

function gotoPage(page, options = {}) {

    if (page === 'selection') {
        // Force to game if already playing
        if (gameInfo.playing) {
            replacePageInHistory('game');
            return true;
        }

        // Show selection screen if not playing
        destroyAllOpenModals();
        showSelectionMenu({
            preventCloseButton: options.preventCloseButton || true
        });
        return true;
    }
    else if (page === 'intro') {
        // Force to game if already playing
        if (gameInfo.playing) {
            replacePageInHistory('game');
            return true;
        }

        // Show intro if not playing
        destroyAllOpenModals();
        showIntroModal();
        return true;
    }
    else if (page === 'game') {
        // Do nothing if already playing
        if (gameInfo.playing) return;

        // Show intro screen if not playing
        return gotoPage('intro', {
            preventCloseButton: true
        });
    }
}

// History navigation
window.addEventListener("popstate", (event) => {
    const gotoState = event.state;
    if (!gotoState) return;

    if (gotoPage(gotoState.page, gotoState.options)) {
        console.log('Restored page from history:', gotoState.page);
    }
});


// INITIAL EVENT
document.addEventListener('DOMContentLoaded', function() {
    gameInfo.currentLanguage = getPreferredLanguage();
    applyTranslations();

    gameInfo.userPreferences = loadUserPreferences();

    window.pauseUnpauseSoundWalkAudio = pauseUnpauseSoundWalkAudio;
    window.showAudioTextModal = showAudioTextModal;
    window.onSelectSoundWalk = onSelectSoundWalk;
    window.togControllableLocation = togControllableLocation;
    window.playTestAudio = playTestAudio;
    window.downloadSessionDataFile = downloadSessionDataFile;
    window.updateUserPreference = updateUserPreference;
    window.toggleTutorial = toggleTutorial;
    window.clickStartButton = clickStartButton;
    window.createTutorialStep = createTutorialStep;

    initMap();
    initOrientation();

    setInterval(updateInfoBar, 500);
    
    gameInfo.logGameAction = logGameAction;
    gameInfo.endGame = endGame;
    gameInfo.createModalPopup = createModalPopup;
    gameInfo.makeRoutePreviewMarkers = makeRoutePreviewMarkers;
    gameInfo.destroyAudioTextModalIfExists = destroyAudioTextModalIfExists;
    gameInfo.isViewingTutorial = isViewingTutorial;
    prepareSoundWalks(gameInfo);

    if (localStorage.getItem('TEST_controllableLocation') === 'enabled') {
        togControllableLocation();
    }

    updateWeatherInfo();
    setInterval(updateWeatherInfo, COOLDOWN_UPDATE_WEATHER_MS / 2);

    setInterval(startWatchingPosition, 1000);
});
