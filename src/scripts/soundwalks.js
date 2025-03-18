const DISTANCE_WITHIN_POINT = 6; // meters
const DISTANCE_TOO_FAR_WARNING = 250; // meters

const SOUND_WALKS = [
    {
        id: 'test1',
        name: 'FEUP-1',
        audioExt: '.m4a',
        hasStartAudio: true,
        hasEndAudio: true,
        // hasBgMusic: true,
        // bgMusicFileName: 'bg.wav',
        // bgMusicVolume: 0.5,
        pointVolume: 1.0,
        points: [
            {
                id: 'a1',
                coords: [41.178038, -8.597960],
                name: 'Escadas secretaria',
                next: 'a2'
            },
            {
                id: 'a2',
                coords: [41.177855, -8.597236],
                name: 'Início do corredor edifício B',
                next: 'a3'
            },
            {
                id: 'a3',
                coords: [41.177639, -8.595903],
                name: 'Perto dos anfiteatros',
                next: ['b1', 'c1'],
                message: 'Segue em frente até ao fim do corredor ou vira à esquerda saindo para o jardim.',
            },
            {
                id: 'b1',
                coords: [41.177976, -8.595919],
                name: 'Em frente ao dep. de Civil',
                next: 'b2'
            },
            {
                id: 'b2',
                coords: [41.178337, -8.597231],
                name: 'Perto do bar de Minas',
            },
            {
                id: 'c1',
                coords: [41.177522, -8.594986],
                name: 'Perto do bar da Biblioteca',
                next: 'c2'
            },
            {
                id: 'c2',
                coords: [41.177806, -8.594358],
                name: 'Parque de estacionamento para estudantes',
            },
        ],
    }
];

let swSettings;
let gameInfoRef;
let swAudios;

let checkLocationTimer;
let soundWalkInfo;

let audioSystemInteraction = false;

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

// Ignore if audio ended (pause event is triggered right before ended event)
function handleSoundPaused(evt) {
    if (!soundWalkInfo) return;
    if (evt.target === soundWalkInfo.currentAudio && !evt.target.ended && !audioSystemInteraction) {
        soundWalkInfo.manuallyPaused = true;
    }
}
function handleSoundResumed(evt) {
    if (!soundWalkInfo) return;
    if (evt.target === soundWalkInfo.currentAudio && soundWalkInfo.manuallyPaused && !audioSystemInteraction) {
        soundWalkInfo.manuallyPaused = false;
        // Reset audio end time
        let currentAudioTime = soundWalkInfo.currentAudio.currentTime;
        soundWalkInfo.audioEndsAt = Date.now() + (soundWalkInfo.currentAudio.duration - currentAudioTime) * 1000;
    }
}

// Init
function prepareSoundWalks(settings, gameInfo) {
    swSettings = settings;
    gameInfoRef = gameInfo;

    // Load audio files
    swAudios = {};
    for (let sw of SOUND_WALKS) {
        for (let point of sw.points) {
            swAudios[point.id] = new Audio('audio/soundwalks/' + sw.id + '/' + point.id + sw.audioExt);
            swAudios[point.id].volume = sw.pointVolume;
        }
        if (sw.hasStartAudio) {
            swAudios[sw.id + '_start'] = new Audio('audio/soundwalks/' + sw.id + '/start' + sw.audioExt);
            swAudios[sw.id + '_start'].volume = sw.pointVolume;
        }
        if (sw.hasEndAudio) {
            swAudios[sw.id + '_end'] = new Audio('audio/soundwalks/' + sw.id + '/end' + sw.audioExt);
            swAudios[sw.id + '_end'].volume = sw.pointVolume;
        }
        if (sw.hasBgMusic) {
            swAudios[sw.id + '_bg'] = new Audio('audio/soundwalks/' + sw.id + '/' + sw.bgMusicFileName);
            swAudios[sw.id + '_bg'].addEventListener('ended', function() {
                this.currentTime = 0;
                updateSound(this, 'play');
            }, false);
            swAudios[sw.id + '_bg'].volume = sw.bgMusicVolume;
        }
    }

    // Event listeners
    for (let audio of Object.values(swAudios)) {
        audio.addEventListener('pause', handleSoundPaused);
        audio.addEventListener('play', handleSoundResumed);

        audio.controls = false;
    }
}

function clearSoundWalkMarkers() {
    for (let marker of Object.values(soundWalkInfo.markers)) {
        marker.remove();
    }
    soundWalkInfo.markers = [];
}

function isSoundWalkAudioPlaying() {
    if (!soundWalkInfo.audioEndsAt) {
        return false;
    }
    if (soundWalkInfo.manuallyPaused) {
        return true;
    }
    return Date.now() < soundWalkInfo.audioEndsAt;
}

function pauseUnpauseSoundWalkAudio() {
    if (!isSoundWalkAudioPlaying()) return;

    if (soundWalkInfo.currentAudio.paused) {
        updateSound(soundWalkInfo.currentAudio, 'play', true);
    } else {
        updateSound(soundWalkInfo.currentAudio, 'pause', true);
    }
}
function isSoundWalkAudioPaused() {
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

function playSoundWalkAudio(pointId) {
    // stopPlayingSoundWalkAudio(); // TEMP cancel prev. one
    let audio = swAudios[pointId];
    if (audio) {
        audio.currentTime = 0;
        updateSound(audio, 'play');
        soundWalkInfo.audioEndsAt = Date.now() + audio.duration * 1000;
        soundWalkInfo.currentAudio = audio;
    }
}

function stopPlayingSoundWalkAudio() {
    if (soundWalkInfo.currentAudio) {
        updateSound(soundWalkInfo.currentAudio, 'pause');
        soundWalkInfo.currentAudio = null;
        soundWalkInfo.audioEndsAt = null;
    }
}

function startBgMusicIfNotPlaying() {
    if (!soundWalkInfo) return;
    if (soundWalkInfo.sw.hasBgMusic) {
        if (soundWalkInfo.playingBgMusic) return;
        let audio = swAudios[soundWalkInfo.sw.id + '_bg'];
        if (audio) {
            updateSound(audio, 'play');
            soundWalkInfo.playingBgMusic = true;
        }
    }
}
function stopBgMusicIfPlaying() {
    if (!soundWalkInfo) return;
    if (soundWalkInfo.sw.hasBgMusic) {
        if (!soundWalkInfo.playingBgMusic) return;
        let audio = swAudios[soundWalkInfo.sw.id + '_bg'];
        if (audio) {
            updateSound(audio, 'pause');
            soundWalkInfo.playingBgMusic = false;
        }
    }
}

function createSoundWalkPoints() {
    clearSoundWalkMarkers();

    let currentPointIds = soundWalkInfo.currentPointIds;
    let currentPoints = currentPointIds.map(id => soundWalkInfo.sw.points.find(p => p.id === id));

    // Create markers for current points
    for (let point of currentPoints) {
        let marker = L.marker(point.coords, {
            icon: swSettings.pointMapIcon
        }).addTo(gameInfoRef.featureGroup);
        marker.bindPopup(point.name);

        let circle = L.circle(point.coords, {
            opacity: 0.1,
            radius: DISTANCE_WITHIN_POINT,
            color: 'red',
        }).addTo(gameInfoRef.featureGroup);
        
        soundWalkInfo.markers.push(marker);
        soundWalkInfo.markers.push(circle);
    }
}

function checkPlayerPosition() {
    let playerPosition = gameInfoRef.currentLocation.coords;
    let playerCoords = [playerPosition.latitude, playerPosition.longitude];

    const anyAudioPlaying = isSoundWalkAudioPlaying();

    if (soundWalkInfo.listeningLastPoint && !anyAudioPlaying) {
        // Already listened to last point's audio
        if (soundWalkInfo.sw.hasEndAudio) {
            // SW has end audio, listen to it before ending
            if (soundWalkInfo.listeningEndAudio) {
                // Already listened to end audio
                // End the sound walk
                finishedSoundWalk();
            } else {
                // Start listening to end audio
                soundWalkInfo.listeningEndAudio = true;
                playSoundWalkAudio(soundWalkInfo.sw.id + '_end');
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
        if (distance <= DISTANCE_WITHIN_POINT) {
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

function isReadyToStart() {
    // Check if all audios have loaded metadata
    for (let audio of Object.values(swAudios)) {
        if (audio.readyState < 1) { // HTMLMediaElement.HAVE_METADATA
            return false;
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
    if (sw.hasStartAudio) {
        totalDuration += swAudios[sw.id + '_start'].duration;
    }
    if (sw.hasEndAudio) {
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
    if (soundWalk.hasStartAudio) {
        playSoundWalkAudio(soundWalk.id + '_start');
    }

    createSoundWalkPoints();

    checkLocationTimer = setInterval(checkPlayerPosition, 3000);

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

export { prepareSoundWalks, loadSoundWalk, unloadSoundWalk,
    isSoundWalkAudioPlaying, isReadyToStart, getSoundWalkDuration,
    hasPointsToGo, isFarFromNextPoints,
    pauseUnpauseSoundWalkAudio, isSoundWalkAudioPaused, getAudioProgressNice };