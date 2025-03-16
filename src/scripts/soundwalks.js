const DISTANCE_WITHIN_POINT = 6; // meters

const SOUND_WALKS = [
    {
        id: 'test1',
        name: 'FEUP #1',
        audioExt: '.m4a',
        hasStartAudio: true,
        hasEndAudio: true,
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

function prepareSoundWalks(settings, gameInfo) {
    swSettings = settings;
    gameInfoRef = gameInfo;

    // Load audio files
    swAudios = {};
    for (let sw of SOUND_WALKS) {
        for (let point of sw.points) {
            swAudios[point.id] = new Audio('audio/soundwalks/' + sw.id + '/' + point.id + sw.audioExt);
        }
        if (sw.hasStartAudio) {
            swAudios[sw.id + '_start'] = new Audio('audio/soundwalks/' + sw.id + '/start' + sw.audioExt);
        }
        if (sw.hasEndAudio) {
            swAudios[sw.id + '_end'] = new Audio('audio/soundwalks/' + sw.id + '/end' + sw.audioExt);
        }
    }
}

function clearSoundWalkMarkers() {
    for (let marker of Object.values(soundWalkInfo.markers)) {
        marker.remove();
    }
    soundWalkInfo.markers = [];
}

function isSoundWalkAudioStillPlaying() {
    if (!soundWalkInfo.audioEndsAt) {
        return false;
    }
    return Date.now() < soundWalkInfo.audioEndsAt;
}

function playSoundWalkAudio(pointId) {
    let audio = swAudios[pointId];
    console.log('Playing audio for point', pointId, audio);
    if (audio) {
        audio.pause();
        audio.currentTime = 0;

        audio.play();
        soundWalkInfo.audioStartedAt = Date.now();
        soundWalkInfo.audioEndsAt = soundWalkInfo.audioStartedAt + audio.duration * 1000;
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
        }).addTo(gameInfoRef.map);
        marker.bindPopup(point.name);

        let circle = L.circle(point.coords, {
            opacity: 0.1,
            radius: DISTANCE_WITHIN_POINT,
            color: 'red',
        }).addTo(gameInfoRef.map);
        
        soundWalkInfo.markers.push(marker);
        soundWalkInfo.markers.push(circle);
    }
}

function checkPlayerPosition() {
    let playerPosition = gameInfoRef.currentLocation.coords;
    let playerCoords = [playerPosition.latitude, playerPosition.longitude];

    // Check if within x m of a point, advance to next point
    let currentPointIds = soundWalkInfo.currentPointIds;
    let nextPointIds = [];
    let withinPointId;
    for (let pointId of currentPointIds) {
        let point = soundWalkInfo.sw.points.find(p => p.id === pointId);
        let distance = L.latLng(point.coords).distanceTo(playerCoords);
        if (distance <= DISTANCE_WITHIN_POINT) {
            withinPointId = pointId;
            if (Array.isArray(point.next)) {
                nextPointIds.push(...point.next);
            } else {
                if (point.next) {
                    nextPointIds.push(point.next);
                }
                else {
                    // End of sound walk
                    finishedSoundWalk();
                }
            }
            break;
        }
    }

    if (withinPointId) {
        if (isSoundWalkAudioStillPlaying()) {
            // Do not advance if audio is still playing
            return;
        }
        if (nextPointIds.length > 0) {
            // Advance to next point
            soundWalkInfo.currentPointIds = nextPointIds;
            playSoundWalkAudio(withinPointId);
            createSoundWalkPoints();
        } else {
            // End of sound walk
            finishedSoundWalk();
        }
    }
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
    clearSoundWalkMarkers();
    checkLocationTimer = null;
    soundWalkInfo = null;
}

function finishedSoundWalk() {
    unloadSoundWalk();
    alert('Sound walk finished');
}

export { prepareSoundWalks, loadSoundWalk, unloadSoundWalk };