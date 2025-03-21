import SOUND_WALKS from './soundwalks_db.js';

const DISTANCE_TOO_FAR_WARNING = 250; // meters
const RADIUS_POINT_DEFAULT = 15; // meteres

let gameInfoRef;
let swAudios;

let checkLocationTimer;
let soundWalkInfo;

let audioSystemInteraction = false;

let mapIcons = {
    'point': L.icon({
        iconUrl: 'images/mapicons/pin.png',
        iconSize: [64, 64],
        iconAnchor: [32, 42],
    }),
    'number-1': L.icon({
        iconUrl: 'images/mapicons/1.png',
        iconSize: [50, 50],
        iconAnchor: [25, 25],
    }),
    'number-2': L.icon({
        iconUrl: 'images/mapicons/2.png',
        iconSize: [50, 50],
        iconAnchor: [25, 25],
    }),
    'number-3': L.icon({
        iconUrl: 'images/mapicons/3.png',
        iconSize: [50, 50],
        iconAnchor: [25, 25],
    }),
    'number-4': L.icon({
        iconUrl: 'images/mapicons/4.png',
        iconSize: [50, 50],
        iconAnchor: [25, 25],
    }),
}

function updateSound(audio, action, isUserAction = false) {
    if (!isUserAction) audioSystemInteraction = true;
    if (action === 'play') {
        audio.play();
    } else if (action === 'pause') {
        audio.pause();
    }
    if (!isUserAction)
        setTimeout(() => audioSystemInteraction = false, 100);
}

function handleAudioEnded(evt) {
    if (!soundWalkInfo.listeningToPointAudio.hasListenedOnce) {
        const swInfo = soundWalkInfo.sw;
        let pointInfo;
        if (!soundWalkInfo.listeningToPointAudio.extra) {
            pointInfo = swInfo.points.find(p => p.id === soundWalkInfo.listeningToPointAudio.pointId);
        } else if (soundWalkInfo.listeningToPointAudio.extra === '_start') {
            pointInfo = swInfo.startAudio;
        }
        if (pointInfo && pointInfo.endMessage) {
            gameInfoRef.createModalPopup('primary', pointInfo.endMessage.title, pointInfo.endMessage.content, [], false, true);
        }
        soundWalkInfo.listeningToPointAudio.hasListenedOnce = true;
    }
}
// Ignore if audio ended (pause event is triggered right before ended event)
function handleSoundPaused(evt) {
    if (!soundWalkInfo) return;
    if (evt.target !== soundWalkInfo.currentAudio) return;
    if (!evt.target.ended && !audioSystemInteraction) {
        soundWalkInfo.manuallyPaused = true;
    }
}
function handleSoundResumed(evt) {
    if (!soundWalkInfo) return;
    if (evt.target !== soundWalkInfo.currentAudio) return;
    if (soundWalkInfo.manuallyPaused && !audioSystemInteraction) {
        soundWalkInfo.manuallyPaused = false;
    }
}

// Init
function prepareSoundWalks(gameInfo) {
    gameInfoRef = gameInfo;

    // Load translations into gameInfo.swTranslations
    for (let sw of SOUND_WALKS) {
        if (sw.introHtml) {
            for (let lang of Object.keys(sw.introHtml)) {
                gameInfoRef.swTranslations[lang][sw.id + '_intro_html'] = sw.introHtml[lang];
            }
        }
        if (sw.shortDescHtml) {
            for (let lang of Object.keys(sw.shortDescHtml)) {
                gameInfoRef.swTranslations[lang][sw.id + '_shortDesc_html'] = sw.shortDescHtml[lang];
            }
        }
    }
    

    // Load audio files
    swAudios = {};
    for (let sw of SOUND_WALKS) {
        for (let point of sw.points) {
            swAudios[point.id] = new Audio('audio/soundwalks/' + sw.id + '/' + point.id + sw.audioExt);
            // swAudios[point.id] = new Audio('audio/test123.mp3');
            swAudios[point.id].volume = sw.pointVolume;
        }
        if (sw.startAudio) {
            swAudios[sw.id + '_start'] = new Audio('audio/soundwalks/' + sw.id + '/start' + sw.audioExt);
            // swAudios[sw.id + '_start'] = new Audio('audio/test123.mp3');
            swAudios[sw.id + '_start'].volume = sw.pointVolume;
        }
        if (sw.endAudio) {
            swAudios[sw.id + '_end'] = new Audio('audio/soundwalks/' + sw.id + '/end' + sw.audioExt);
            // swAudios[sw.id + '_end'] = new Audio('audio/test123.mp3');
            swAudios[sw.id + '_end'].volume = sw.pointVolume;
        }
    }

    for (let audio of Object.values(swAudios)) {
        audio.preload = "auto";
        audio.load();
        
        audio.addEventListener('pause', handleSoundPaused);
        audio.addEventListener('play', handleSoundResumed);
        audio.addEventListener('ended', handleAudioEnded);
    }
}

function clearSoundWalkMarkers() {
    for (let marker of Object.values(soundWalkInfo.markers)) {
        gameInfoRef.featureGroup.removeLayer(marker);
    }
    soundWalkInfo.markers = [];
}

function getSoundWalkAudioPlaying(includeFinished = false) {
    if (!soundWalkInfo.currentAudio) {
        // No audio playing or ended
        return false;
    }
    if (soundWalkInfo.manuallyPaused) {
        // Audio paused by user
        return soundWalkInfo.currentAudio;
    }
    if (soundWalkInfo.currentAudio.ended && !includeFinished) {
        // Audio has ended and not included in result
        return false;
    }
    return soundWalkInfo.currentAudio;
}

function getTextOfCurrentAudio() {
    if (!soundWalkInfo.listeningToPointAudio) return;
    let pointId = soundWalkInfo.listeningToPointAudio.pointId;
    let extra = soundWalkInfo.listeningToPointAudio.extra;
    let text;
    let pointNiceName;
    if (extra) {
        pointNiceName = extra;
        if (extra === '_start') {
            text = soundWalkInfo.sw.startAudio.text;
        } else if (extra === '_end') {
            text = soundWalkInfo.sw.endAudio.text;
            pointNiceName = extra;
        }
    } else {
        let point = soundWalkInfo.sw.points.find(p => p.id === pointId);
        text = point.text;
        pointNiceName = point.name;
    }
    return [text, pointNiceName];
}

function pauseUnpauseSoundWalkAudio() {
    if (!getSoundWalkAudioPlaying(true)) return;

    // Check if audio has finished
    if (soundWalkInfo.currentAudio.ended) {
        // Start from beginning
        soundWalkInfo.currentAudio.currentTime = 0;
        updateSound(soundWalkInfo.currentAudio, 'play', true);
    }
    else if (soundWalkInfo.currentAudio.paused) {
        updateSound(soundWalkInfo.currentAudio, 'play', true);
    } else {
        updateSound(soundWalkInfo.currentAudio, 'pause', true);
    }
}
function isSoundWalkAudioManuallyPaused() {
    return soundWalkInfo.manuallyPaused;
}

function formatTime(seconds) {
    let minutes = Math.floor(seconds / 60);
    let secs = Math.floor(seconds % 60);
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
}
function getAudioProgressNice() {
    if (!soundWalkInfo.currentAudio) return '0:00 / 0:00';
    let currentAudioTime = soundWalkInfo.currentAudio.currentTime;
    let duration = soundWalkInfo.currentAudio.duration;
    return `<div>
        <span>${formatTime(currentAudioTime)} / ${formatTime(duration)}</span>
        <br><progress value="${currentAudioTime}" max="${duration}"></progress>
    </div>`;
}

function playSoundWalkAudio(pointId, extra = '') {
    let audio = swAudios[pointId + extra];
    if (audio) {
        // Force stop previous soundWalkInfo.currentAudio if any
        if (soundWalkInfo.currentAudio) {
            updateSound(soundWalkInfo.currentAudio, 'pause');
            soundWalkInfo.currentAudio = null;
        }
        audio.currentTime = 0;
        updateSound(audio, 'play');
        soundWalkInfo.currentAudio = audio;
        soundWalkInfo.listeningToPointAudio = {
            hasListenedOnce: false,
            pointId: pointId,
            extra: extra != '' ? extra : null
        };
    }
}

function stopPlayingSoundWalkAudio() {
    if (soundWalkInfo.currentAudio) {
        updateSound(soundWalkInfo.currentAudio, 'pause');
        soundWalkInfo.currentAudio = null;
        soundWalkInfo.listeningToPointAudio = null;
    }
}

function createSoundWalkPoints() {
    clearSoundWalkMarkers();

    let currentPointIds = soundWalkInfo.currentPointIds;
    let currentPoints = currentPointIds.map(id => soundWalkInfo.sw.points.find(p => p.id === id));

    // Create markers for current points
    for (let point of currentPoints) {
        let marker = L.marker(point.coords, {
            icon: mapIcons[point.icon || 'point']
        }).addTo(gameInfoRef.featureGroup);
        marker.bindPopup(point.name);

        let circle = L.circle(point.coords, {
            opacity: 0.1,
            radius: point.radius || RADIUS_POINT_DEFAULT,
            color: 'red',
        }).addTo(gameInfoRef.featureGroup);
        
        soundWalkInfo.markers.push(marker);
        soundWalkInfo.markers.push(circle);
    }
}

function checkPlayerPosition() {
    let playerPosition = gameInfoRef.currentLocation.coords;
    let playerCoords = [playerPosition.latitude, playerPosition.longitude];

    const anyAudioPlaying = getSoundWalkAudioPlaying();

    if (soundWalkInfo.listeningLastPoint && !anyAudioPlaying) {
        // Already listened to last point's audio
        if (soundWalkInfo.sw.endAudio) {
            // SW has end audio, listen to it before ending
            if (soundWalkInfo.listeningEndAudio) {
                // Already listened to end audio
                // End the sound walk
                finishedSoundWalk();
            } else {
                // Start listening to end audio
                soundWalkInfo.listeningEndAudio = true;
                playSoundWalkAudio(soundWalkInfo.sw.id, '_end');
            }
        } else {
            // End the sound walk
            finishedSoundWalk();
        }
        return;
    }

    for (let pointId of soundWalkInfo.currentPointIds) {
        const point = soundWalkInfo.sw.points.find(p => p.id === pointId);
        const distance = L.latLng(point.coords).distanceTo(playerCoords);

        if (distance <= (point.radius || RADIUS_POINT_DEFAULT)) {
            const withinPointId = pointId;
            let nextPointIds = [];

            if (Array.isArray(point.next)) {
                nextPointIds.push(...point.next);
            } else {
                if (point.next) {
                    nextPointIds.push(point.next);
                }
                else {
                    // No next point, try to end the sound walk
                    if (!anyAudioPlaying) {
                        // Proceed only if audio is not playing
                        if (!soundWalkInfo.listeningLastPoint) {
                            // Clear markers and start listening to last point's audio
                            soundWalkInfo.currentPointIds = [];
                            clearSoundWalkMarkers();
                            soundWalkInfo.listeningLastPoint = true;
                            playSoundWalkAudio(withinPointId);
                        }
                    }
                    return;
                }
            }

            if (nextPointIds.length > 0) {
                if (anyAudioPlaying) {
                    // Do not advance if audio is still playing
                    return;
                }
                // Advance to next point
                soundWalkInfo.currentPointIds = nextPointIds;
                playSoundWalkAudio(withinPointId);
                createSoundWalkPoints();
            }
            return;
        }
    }
}

function isFarFromNextPoints() {
    if (!soundWalkInfo) return;
    let playerPosition = gameInfoRef.currentLocation.coords;
    let playerCoords = [playerPosition.latitude, playerPosition.longitude];

    for (let pointId of soundWalkInfo.currentPointIds) {
        const point = soundWalkInfo.sw.points.find(p => p.id === pointId);
        const distance = L.latLng(point.coords).distanceTo(playerCoords);

        let formattedDistance = distance.toFixed(0);
        if (distance > 1000) {
            formattedDistance = (distance / 1000).toFixed(1) + ' km';
        } else {
            formattedDistance += ' m';
        }
        
        if (distance > DISTANCE_TOO_FAR_WARNING)
            return [true, formattedDistance];
    }
}

function hasPointsToGo() {
    return soundWalkInfo.currentPointIds.length > 0;
}

function haveAudiosLoaded(what) {
    if (what === 'metadata') {
        for (let audio of Object.values(swAudios)) {
            if (audio.readyState < 1) { // HTMLMediaElement.HAVE_METADATA
                return false;
            }
        }
    } else if (what === 'ready_to_play') {
        for (let audio of Object.values(swAudios)) {
            // if (audio.readyState < 4) { // HTMLMediaElement.HAVE_ENOUGH_DATA
            if (audio.readyState < 2) { // HTMLMediaElement.HAVE_CURRENT_DATA
                console.log(audio, "ready state: ", audio.readyState);
                return false;
            }
            // console.log(audio, "ready state: ", audio.readyState);
        }
    }
    return true;
}

function getSoundWalkDuration(swId) {
    let sw = SOUND_WALKS.find(sw => sw.id === swId);
    if (!sw) {
        return 0;
    }
    let totalDuration = 0;
    // Sum audio durations of one of the expected paths
    let pointId = sw.points[0].id;
    while (pointId) {
        let point = sw.points.find(p => p.id === pointId);
        let audio = swAudios[point.id];
        totalDuration += audio.duration;
        if (Array.isArray(point.next)) {
            pointId = point.next[0];
        } else {
            pointId = point.next;
        }
    }
    // Add start and end audio durations
    if (sw.startAudio) {
        totalDuration += swAudios[sw.id + '_start'].duration;
    }
    if (sw.endAudio) {
        totalDuration += swAudios[sw.id + '_end'].duration;
    }
    totalDuration = Math.ceil(totalDuration / 60);
    // Round to nearest 5 minutes
    totalDuration = Math.ceil(totalDuration / 5) * 5;
    return totalDuration;
}

function loadSoundWalk(id) {
    if (checkLocationTimer) {
        throw new Error('A sound walk is already loaded');
    }

    let soundWalk = SOUND_WALKS.find(sw => sw.id === id);
    if (!soundWalk) {
        throw new Error(`Sound walk not found: ${id}`);
    }

    soundWalkInfo = {};
    soundWalkInfo.sw = soundWalk;
    soundWalkInfo.markers = [];

    // Set 1st point as current
    const firstPointId = soundWalk.points[0].id;
    soundWalkInfo.currentPointIds = [firstPointId];

    // Play start audio
    if (soundWalk.startAudio) {
        playSoundWalkAudio(soundWalk.id, '_start');
    }

    createSoundWalkPoints();

    checkLocationTimer = setInterval(checkPlayerPosition, 1500);

    return soundWalk;

}
function unloadSoundWalk() {
    if (checkLocationTimer) {
        clearInterval(checkLocationTimer);
    }
    checkLocationTimer = null;
    clearSoundWalkMarkers();
    stopPlayingSoundWalkAudio();
    soundWalkInfo = null;
}

function finishedSoundWalk() {
    gameInfoRef.endGame(true);
}

function getAvailableSoundWalks() {
    let list = [];
    for (let sw of SOUND_WALKS) {
        if (sw.public) {
            list.push({
                id: sw.id,
                name: sw.name,
                creationDate: sw.creationDate,
                previewImageFilename: sw.previewImageFilename,
                audioLang:  sw.audioLang,
            });
        }
    }
    return list;
}

export { prepareSoundWalks, loadSoundWalk, unloadSoundWalk, getAvailableSoundWalks,
    getSoundWalkAudioPlaying, haveAudiosLoaded, getSoundWalkDuration,
    hasPointsToGo, isFarFromNextPoints, getTextOfCurrentAudio,
    pauseUnpauseSoundWalkAudio, isSoundWalkAudioManuallyPaused, getAudioProgressNice };