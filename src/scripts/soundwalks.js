const DISTANCE_TOO_FAR_WARNING = 250; // meters
const RADIUS_POINT_DEFAULT = 15; // meteres

const SOUND_WALKS = [
    {
        id: 'test1',
        name: 'FEUP-1',
        audioExt: '.m4a',
        startAudio: {
            text: "Bem-vindo ao primeiro sound walk teste da FEUP. Dirige-te ao primeiro ponto indicado no mapa. Bom passeio!",
        },
        endAudio: {
            text: "Obrigado por teres feito este passeio connosco. Até à próxima!",
        },
        pointVolume: 1.0,
        points: [
            {
                id: 'a1',
                coords: [41.177988, -8.597939],
                name: 'Escadas secretaria',
                text: "Bem-vindo à Faculdade de Engenharia da Universidade do Porto, o coração da inovação e da engenharia no Porto! Estás a começar a tua jornada nas escadas da secretaria, o ponto de partida para muitos estudantes. Aqui, os sonhos ganham forma, os projetos começam a ser desenhados e as dúvidas encontram respostas. Olha à tua volta: este é o lugar onde tudo começa. Respira fundo e prepara-te para explorar os cantos e recantos desta faculdade que é tão mais do que um edifício — é um universo de possibilidades. Segue em frente, o próximo ponto já te espera!",
                next: 'a2'
            },
            {
                id: 'a2',
                coords: [41.177855, -8.597236],
                name: 'Início do corredor edifício B',
                text: "Estás agora no início do corredor do Edifício B, um dos eixos principais da FEUP. Este corredor já viu milhares de estudantes a caminhar, a correr para as aulas, a discutir projetos ou até a encontrar inspiração para aquela ideia que parecia impossível. Repara nas salas à tua volta: aqui, a teoria encontra a prática, e os desafios transformam-se em soluções. Continua a caminhar e deixa-te levar pelo ritmo deste espaço que pulsa com energia e criatividade.",
                next: 'a3'
            },
            {
                id: 'a3',
                coords: [41.177639, -8.595903],
                name: 'Perto dos anfiteatros',
                text: "Chegaste a um dos pontos mais emblemáticos da FEUP: os anfiteatros. Aqui, as grandes mentes da engenharia partilham conhecimento, e os estudantes dão os primeiros passos para se tornarem os profissionais do futuro. Escuta o silêncio — ou talvez o eco de uma palestra recente. Tens agora uma escolha: segue em frente até ao fim do corredor, onde a aventura continua, ou vira à esquerda e deixa-te levar pelo jardim, um refúgio de tranquilidade no meio do caos académico. A decisão é tua!",
                next: ['b1', 'c1'],
                message: 'Segue em frente até ao fim do corredor ou vira à esquerda saindo para o jardim.',
            },
            {
                id: 'b1',
                coords: [41.177976, -8.595919],
                name: 'Em frente ao dep. de Civil',
                text: "Estás agora em frente ao Departamento de Engenharia Civil, o lugar onde se constroem pontes — tanto literais como metafóricas. Aqui, os estudantes aprendem a moldar o mundo, a criar estruturas que desafiam a gravidade e a pensar em soluções que duram gerações. Repara na atmosfera: há uma sensação de solidez, de algo que está a ser construído, tijolo a tijolo. Continua a tua caminhada e descobre o que te espera no próximo ponto.",
                next: 'b2'
            },
            {
                id: 'b2',
                coords: [41.178337, -8.597231],
                name: 'Perto do bar de Minas',
                text: "Chegaste ao Bar de Minas, um dos locais mais icónicos da FEUP. Este é o ponto de encontro de estudantes, o lugar onde se partilham histórias, se discutem ideias e se fazem amizades para a vida. O cheiro a café mistura-se com o som das risadas e das conversas animadas. Pára um momento, absorve a energia deste espaço e, se quiseres, aproveita para recarregar energias. Afinal, a jornada de um engenheiro também é feita de pequenos momentos como este.",
            },
            {
                id: 'c1',
                coords: [41.177522, -8.594986],
                name: 'Perto do bar da Biblioteca',
                text: "Estás agora perto do Bar da Biblioteca, um oásis para quem precisa de uma pausa entre os livros e os projetos. Este é o lugar onde as ideias se fermentam, onde se discute aquele problema que parece não ter solução ou onde simplesmente se descontrai depois de horas de estudo. Olha à tua volta: este espaço é um misto de tranquilidade e movimento, de silêncio e conversa. Continua a tua caminhada e descobre o que te espera no próximo ponto.",
                next: 'c2'
            },
            {
                id: 'c2',
                coords: [41.177806, -8.594358],
                name: 'Parque de estacionamento para estudantes',
                text: "Chegaste ao parque de estacionamento para estudantes, o ponto final da tua jornada por hoje. Este é o lugar onde muitos começam e terminam o seu dia na FEUP, onde se preparam para enfrentar os desafios que a faculdade traz e onde refletem sobre tudo o que aprenderam. Olha para trás e pensa em tudo o que viste e ouviste: a FEUP é mais do que um conjunto de edifícios — é um lugar onde se constroem sonhos.",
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
        if (sw.startAudio) {
            swAudios[sw.id + '_start'] = new Audio('audio/soundwalks/' + sw.id + '/start' + sw.audioExt);
            swAudios[sw.id + '_start'].volume = sw.pointVolume;
        }
        if (sw.endAudio) {
            swAudios[sw.id + '_end'] = new Audio('audio/soundwalks/' + sw.id + '/end' + sw.audioExt);
            swAudios[sw.id + '_end'].volume = sw.pointVolume;
        }
    }

    for (let audio of Object.values(swAudios)) {
        audio.preload = "auto";
        audio.load();
        
        audio.addEventListener('pause', handleSoundPaused);
        audio.addEventListener('play', handleSoundResumed);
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
    // stopPlayingSoundWalkAudio(); // TEMP cancel prev. one
    let audio = swAudios[pointId + extra];
    if (audio) {
        audio.currentTime = 0;
        updateSound(audio, 'play');
        soundWalkInfo.currentAudio = audio;
        soundWalkInfo.listeningToPointAudio = {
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
            icon: swSettings.pointMapIcon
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
    getSoundWalkAudioPlaying, isReadyToStart, getSoundWalkDuration,
    hasPointsToGo, isFarFromNextPoints, getTextOfCurrentAudio,
    pauseUnpauseSoundWalkAudio, isSoundWalkAudioManuallyPaused, getAudioProgressNice };