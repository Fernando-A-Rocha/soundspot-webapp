import {SOUND_WALKS_DB} from './soundwalks_db.js';

import {
    buildOverpassQuery,
    generatePointPositions
} from './procgen.js';


const DISTANCE_TOO_FAR_WARNING = 800; // meters
const RADIUS_POINT_DEFAULT = 30; // meters

const CHECK_UPDATE_INTERVAL_MS = 1500;

let gameInfoRef;
let swAudios = {};

let checkLocationTimer;
let soundWalkInfo;

let audioSystemInteraction = false;

let mapIcons = {
    'done': L.icon({
        iconUrl: 'images/mapicons/greencheck.png',
        iconSize: [28, 28],
        iconAnchor: [14, 14],
    }),
    'ignore': L.icon({
        iconUrl: 'images/mapicons/xcircle.png',
        iconSize: [28, 28],
        iconAnchor: [14, 14],
    }),
    'point': L.icon({
        iconUrl: 'images/mapicons/pin.png',
        iconSize: [40, 40],
        iconAnchor: [20, 30],
    }),
    'point_decision': L.icon({
        iconUrl: 'images/mapicons/pin2.png',
        iconSize: [40, 40],
        iconAnchor: [20, 30],
    }),
    'number-1': L.icon({
        iconUrl: 'images/mapicons/1.png',
        iconSize: [40, 40],
        iconAnchor: [20, 20],
    }),
    'number-2': L.icon({
        iconUrl: 'images/mapicons/2.png',
        iconSize: [40, 40],
        iconAnchor: [20, 20],
    }),
    'number-3': L.icon({
        iconUrl: 'images/mapicons/3.png',
        iconSize: [40, 40],
        iconAnchor: [20, 20],
    }),
    'number-4': L.icon({
        iconUrl: 'images/mapicons/4.png',
        iconSize: [40, 40],
        iconAnchor: [20, 20],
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
            const pointId = soundWalkInfo.listeningToPointAudio.pointId;
            pointInfo = swInfo.points.find(p => p.id === pointId);

            gameInfoRef.logGameAction({
                action: 'finish_listening_audio_point',
                pointId: pointId,
            });
        } else if (soundWalkInfo.listeningToPointAudio.extra === '_start') {
            pointInfo = swInfo.startAudio;
            
            gameInfoRef.logGameAction({
                action: 'finish_listening_audio_start',
            });
        } else if (soundWalkInfo.listeningToPointAudio.extra === '_end') {
            // pointInfo = swInfo.endAudio;

            gameInfoRef.logGameAction({
                action: 'finish_listening_audio_end',
            });
        }
        if (pointInfo && pointInfo.endMessage) {
            const chosenLang = soundWalkInfo.chosenAudioLang;
            gameInfoRef.destroyAudioTextModalIfExists();
            gameInfoRef.createModalPopup('success',
                pointInfo.endMessage[chosenLang].title,
                pointInfo.endMessage[chosenLang].body,
                [], false, true, 'pointEndMessage', 'OK'
            );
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
        gameInfoRef.logGameAction({
            action: 'manually_paused_sound',
            pointId: soundWalkInfo.listeningToPointAudio.pointId,
            extra: soundWalkInfo.listeningToPointAudio.extra,
        });
    }
}
function handleSoundResumed(evt) {
    if (!soundWalkInfo) return;
    if (evt.target !== soundWalkInfo.currentAudio) return;
    if (soundWalkInfo.manuallyPaused && !audioSystemInteraction) {
        soundWalkInfo.manuallyPaused = false;
        gameInfoRef.logGameAction({
            action: 'manually_resumed_sound',
            pointId: soundWalkInfo.listeningToPointAudio.pointId,
            extra: soundWalkInfo.listeningToPointAudio.extra,
        });
    }
}

// Init
function prepareSoundWalks(gameInfo) {
    gameInfoRef = gameInfo;

    // Load translations into gameInfo.swTranslations
    for (let sw of SOUND_WALKS_DB) {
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
}

function clearSoundWalkMarkers() {
    for (let marker of Object.values(soundWalkInfo.markers)) {
        gameInfoRef.mainFGroup.removeLayer(marker);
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
    const chosenLang = soundWalkInfo.chosenAudioLang;
    let pointId = soundWalkInfo.listeningToPointAudio.pointId;
    let extra = soundWalkInfo.listeningToPointAudio.extra;
    let text;
    let pointNiceName;
    if (extra) {
        pointNiceName = extra;
        if (extra === '_start') {
            text = soundWalkInfo.sw.startAudio.content[chosenLang].transcript;
        } else if (extra === '_end') {
            text = soundWalkInfo.sw.endAudio.content[chosenLang].transcript;
        }
    } else {
        let point = soundWalkInfo.sw.points.find(p => p.id === pointId);
        pointNiceName = point.content[chosenLang].name;
        text = point.content[chosenLang].transcript;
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
    if (!soundWalkInfo.currentAudio) return;
    let currentAudioTime = soundWalkInfo.currentAudio.currentTime;
    let duration = soundWalkInfo.currentAudio.duration;
    if (!duration) {
        return;
    }
    return `<div style="flex: 1;" class="p-2">
        <div>${formatTime(currentAudioTime)} / ${formatTime(duration)}</div>
        <div><progress value="${currentAudioTime}" max="${duration}"></progress></div>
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

function createOnePointMarker(point, isFullRoutePreview = false) {
    let mapItemsCreated = [];

    let nextPointIds = [];
    let circleColor = 'red';
    let pointIcon = 'point';
    
    if (Array.isArray(point.next)) {
        nextPointIds.push(...point.next);
        circleColor = 'blue';
        pointIcon = 'point_decision';
    } else if (point.next) {
        nextPointIds.push(point.next);
    }
    const chosenLang = soundWalkInfo.chosenAudioLang;

    // PREVIEW: Don't re-create markers for current point(s)
    if ((isFullRoutePreview && !soundWalkInfo.currentPointIds.includes(point.id))
    || (!isFullRoutePreview)) {

        let icon;
        let iconOpacity = isFullRoutePreview ? 0.4 : 1;
        const hasVisited = soundWalkInfo.visitedPointIds.includes(point.id);
        const wontVisit = soundWalkInfo.wontVisitPointIds.includes(point.id);
        if (hasVisited) {
            icon = mapIcons['done'];
            iconOpacity = 0.8;
        } else if (wontVisit) {
            icon = mapIcons['ignore'];
            iconOpacity = 0.8;
        } else {
            icon = mapIcons[point.icon || pointIcon];

            var circle = L.circle(point.coords, {
                opacity: 0.1,
                radius: point.radius || RADIUS_POINT_DEFAULT,
                color: circleColor,
            });
            mapItemsCreated.push(circle);
            if (!isFullRoutePreview) {
                circle.addTo(gameInfoRef.mainFGroup);
                soundWalkInfo.markers.push(circle);
            }
        }

        var marker = L.marker(point.coords, {
            icon: icon,
            opacity: iconOpacity,
        });
        marker.bindPopup(point.content[chosenLang].name);
        mapItemsCreated.push(marker);
        if (!isFullRoutePreview) {
            marker.addTo(gameInfoRef.mainFGroup);
            soundWalkInfo.markers.push(marker);
        }
    }

    // Draw lines
    if (isFullRoutePreview) {
        for (let nextId of nextPointIds) {
            let nextPoint = soundWalkInfo.sw.points.find(p => p.id === nextId);
            let nextPointCoords = nextPoint.coords;
            let line = L.polyline([nextPointCoords, point.coords], {
                color: 'grey',
                opacity: 0.6,
            });
            mapItemsCreated.push(line);
        }
    }

    return mapItemsCreated;
}


function createSoundWalkPoints() {
    clearSoundWalkMarkers();

    let currentPointIds = soundWalkInfo.currentPointIds;
    let currentPoints = currentPointIds.map(id => soundWalkInfo.sw.points.find(p => p.id === id));

    // Create markers for current points
    for (let point of currentPoints) {
        createOnePointMarker(point);
    }

    // Update existing full route markers if viewing them
    gameInfoRef.makeRoutePreviewMarkers();

    updateLinesToNextPonts();
}

function createFullRouteMarkers() {
    if (!soundWalkInfo) return;
    if (!soundWalkInfo.sw) return;

    let mapItemsCreated = [];
    // Create markers of all points and return this list
    for (let point of soundWalkInfo.sw.points) {
        let newMapItemsCreated = createOnePointMarker(point, true);
        mapItemsCreated.push(...newMapItemsCreated);
    }
    return mapItemsCreated;
}

// Draws line from player marker to next point(s)
function updateLinesToNextPonts() {
    if (!soundWalkInfo) return;

    let playerPosition = gameInfoRef.currentLocation.coords;
    let playerCoords = [playerPosition.latitude, playerPosition.longitude];
    let nextPoints = [];
    for (let pointId of soundWalkInfo.currentPointIds) {
        const point = soundWalkInfo.sw.points.find(p => p.id === pointId);
        if (point.coords) {
            nextPoints.push(point.coords);
        }
    }
    
    
    let existingLines = soundWalkInfo.existingLines || null;
    if (existingLines) {
        for (let line of existingLines) {
            gameInfoRef.mainFGroup.removeLayer(line);
        }
    }
    soundWalkInfo.existingLines = [];
    for (let point of nextPoints) {
        let line = L.polyline([playerCoords, point], {
            color: '#008cff',
            opacity: 0.6,
        });
        line.addTo(gameInfoRef.mainFGroup);
        soundWalkInfo.existingLines.push(line);
    }
}

function updateState() {
    if (gameInfoRef.isViewingTutorial()) return;
    if (soundWalkInfo.processing) return;

    let playerPosition = gameInfoRef.currentLocation.coords;
    let playerCoords = [playerPosition.latitude, playerPosition.longitude];

    const anyAudioPlaying = getSoundWalkAudioPlaying();

    if (soundWalkInfo.listeningLastPoint && !anyAudioPlaying) {
        if (soundWalkInfo.sw.endAudio) {
            // SW has end audio, listen to it before ending
            if (soundWalkInfo.listeningEndAudio) {
                // Already listened to last point's audio
                // End the sound walk
                finishedSoundWalk();
            } else {
                gameInfoRef.logGameAction({
                    action: 'begin_listening_audio_end',
                });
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
                            soundWalkInfo.visitedPointIds.push(withinPointId);
                            // Clear points and update the map
                            soundWalkInfo.currentPointIds = [];
                            createSoundWalkPoints();
                            // Start listening to last point's audio
                            soundWalkInfo.listeningLastPoint = true;
                            playSoundWalkAudio(withinPointId);
                            gameInfoRef.logGameAction({
                                action: 'begin_listening_audio_point',
                                pointId: withinPointId,
                            });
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
                soundWalkInfo.visitedPointIds.push(withinPointId);
                // Mark all points of other branches as won't visit
                for (let pointId2 of soundWalkInfo.currentPointIds) {
                    if (pointId2 !== withinPointId) {
                        markBranchAsWontVisit(pointId2);
                    }        
                }
                soundWalkInfo.currentPointIds = nextPointIds;
                playSoundWalkAudio(withinPointId);
                gameInfoRef.logGameAction({
                    action: 'begin_listening_audio_point',
                    pointId: withinPointId,
                });
                createSoundWalkPoints();
            }
            return;
        }
    }
}

function markBranchAsWontVisit(pointId) {
    let point = soundWalkInfo.sw.points.find(p => p.id === pointId);
    let nextPointIds = [];
    if (Array.isArray(point.next)) {
        nextPointIds.push(...point.next);
    } else {
        if (point.next) {
            nextPointIds.push(point.next);
        }
    }
    soundWalkInfo.wontVisitPointIds.push(pointId);

    // Recursively call for children
    for (let nextPointId of nextPointIds) {
        markBranchAsWontVisit(nextPointId);
    }
}

function isFarFromNextPoints() {
    if (!soundWalkInfo) return;
    let playerPosition = gameInfoRef.currentLocation.coords;
    let playerCoords = [playerPosition.latitude, playerPosition.longitude];

    for (let pointId of soundWalkInfo.currentPointIds) {
        const point = soundWalkInfo.sw.points.find(p => p.id === pointId);
        if (!point.coords) return; // Point not ready yet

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


function loadOneAudio(pointId, special, fileExt, volume) {
    const swId = soundWalkInfo.sw.id;
    const chosenLang = soundWalkInfo.chosenAudioLang;
    let swAudioPath = 'audio/soundwalks/' + swId + '/' + chosenLang + '/';

    let audioId;
    if (special) {
        if (special === 'start') {
            swAudioPath += 'start';
            audioId = swId + '_start';
        } else if (special === 'end') {
            audioId = swId + '_end';
            swAudioPath += 'end';
        }
    } else {
        audioId = pointId;
        swAudioPath += pointId;
    }
    swAudioPath += fileExt;
    
    swAudioPath = "audio/test123.mp3"; // TEMP Testing

    // Get current audio playing time if any
    let wasPlaying = false;
    if (soundWalkInfo.currentAudio && (!soundWalkInfo.currentAudio.ended)
    && !soundWalkInfo.currentAudio.paused
    && soundWalkInfo.currentAudio.currentTime > 0
    && swAudios[audioId] === soundWalkInfo.currentAudio) {
        wasPlaying = true;
    }

    if (swAudios[audioId]) {
        swAudios[audioId].volume = volume;
        swAudios[audioId].src = swAudioPath;
        swAudios[audioId].load();
    } else {
        swAudios[audioId] = new Audio(swAudioPath);
        swAudios[audioId].volume = volume;
        swAudios[audioId].addEventListener('pause', handleSoundPaused);
        swAudios[audioId].addEventListener('play', handleSoundResumed);
        swAudios[audioId].addEventListener('ended', handleAudioEnded);
    }
    swAudios[audioId].preload = "auto";
    swAudios[audioId].load();

    // Restart equivalent audio if it was playing
    if (wasPlaying) {
        swAudios[audioId].currentTime = 0;
        updateSound(swAudios[audioId], 'play');
    }

    // return swAudios[audioId];
}

function loadSoundWalk(id, chosenAudioLang) {
    if (checkLocationTimer) {
        throw new Error('A sound walk is already loaded');
    }

    let sw = SOUND_WALKS_DB.find(sw => sw.id === id);
    if (!sw) {
        throw new Error(`Sound walk not found: ${id}`);
    }

    soundWalkInfo = {};
    soundWalkInfo.sw = sw;
    soundWalkInfo.markers = [];

    const chosenLang = chosenAudioLang || gameInfoRef.currentLanguage;
    soundWalkInfo.chosenAudioLang = chosenLang;

    // Load audio files
    let audioInfo = sw.audios[chosenLang];
    if (!audioInfo) {
        throw new Error(`Sound walk audio files not found for language: ${chosenLang}`);
    }
    
    try {
        for (let point of sw.points) {
            loadOneAudio(point.id, null, audioInfo.fileExt, audioInfo.volume);
        }
        if (sw.startAudio) {
            loadOneAudio(null, 'start', audioInfo.fileExt, audioInfo.volume);
        }
        if (sw.endAudio) {
            loadOneAudio(null, 'end', audioInfo.fileExt, audioInfo.volume);
        }
    } catch (err) {
        throw new Error(`Failed to load sound walk audio files: ${err}`);
    }

    // Set 1st point as current
    const firstPointId = sw.points[0].id;
    soundWalkInfo.currentPointIds = [firstPointId];
    soundWalkInfo.visitedPointIds = [];
    soundWalkInfo.wontVisitPointIds = [];

    try {
        if (sw.type === 'fixed') {
            createSoundWalkPoints();
        } else {
            autoLocateSoundWalkPoints();
        }
    } catch (err) {
        throw new Error(`Failed to create sound walk points: ${err}`);
    }

    gameInfoRef.logGameAction({
        action: 'load_soundwalk',
    });

    return sw;
}

function startSoundWalk() {
    if (!soundWalkInfo || !soundWalkInfo.sw) {
        throw new Error('Sound walk not loaded');
    }
    if (checkLocationTimer) {
        throw new Error('A sound walk is already started');
    }
    
    const sw = soundWalkInfo.sw;
    checkLocationTimer = setInterval(updateState, CHECK_UPDATE_INTERVAL_MS);

    // Play start audio
    if (sw.startAudio) {
        playSoundWalkAudio(sw.id, '_start');

        gameInfoRef.logGameAction({
            action: 'begin_listening_audio_start',
        });
    }

    gameInfoRef.logGameAction({
        action: 'start_soundwalk',
    });
}

async function autoLocateSoundWalkPoints() {
    if (!soundWalkInfo) return;
    if (soundWalkInfo.processing) return;

    soundWalkInfo.processing = {
        startedAt: new Date(),
    }

    // Clear all points coords
    for (let point of soundWalkInfo.sw.points) {
        point.coords = null;
    }

    // Get user location
    let userPosition = gameInfoRef.currentLocation.coords;
    const lat = userPosition.latitude;
    const lon = userPosition.longitude;
    const radiusMeters = 500;
    
    const query = buildOverpassQuery(lat, lon, radiusMeters, {
        onlyParks: true,
    });
    console.log("Overpass query:", query);

    const url = "https://overpass-api.de/api/interpreter";
    try {
        const response = await fetch(url, {
            method: "POST",
            body: query,
            headers: { "Content-Type": "application/x-www-form-urlencoded" }
        });

        if (!response.ok) {
            throw new Error(`Error: ${response.status} ${response.statusText}`);
        }

        const mapData = await response.json();
        console.log("Fetched map data:", mapData);

        // Convert to GeoJSON
        const geoJsonMapData = osmtogeojson(mapData);
        console.log("Geo JSON map data", geoJsonMapData);

        // Find starting position (nearest point on any path to user location)
        const userPoint = turf.point([lon, lat]);
        const nearestPoint = findNearestPointOnNetwork(userPoint, geoJsonMapData);

        // Filter connected ways
        const connectedWays = filterConnectedWays(geoJsonMapData, nearestPoint);
        console.log("Connected ways:", connectedWays);

        // Visualize on leafletjs map
        L.geoJSON(connectedWays, {
            style: function (feature) {
                return {color: "#00eaff", opacity: 0.5};
            }
        }).addTo(gameInfoRef.map);

        generatePointPositions(soundWalkInfo.sw.points, connectedWays, nearestPoint);

        createSoundWalkPoints();

        console.log("Finished processing after", new Date() - (soundWalkInfo.processing.startedAt), "ms");
        soundWalkInfo.processing = null;

        gameInfoRef.updateNavButtons();

    } catch (error) {
        console.error("Failed to fetch/parse Overpass data:", error);
        soundWalkInfo.processing = null;
    }
}

function findNearestPointOnNetwork(point, geoJsonMapData) {
    let nearestPoint = null;
    let minDistance = Infinity;
    
    geoJsonMapData.features.forEach(feature => {
        if (feature.geometry.type === 'LineString') {
            const line = turf.lineString(feature.geometry.coordinates);
            const distance = turf.pointToLineDistance(point, line, { units: 'meters' });
            if (distance < minDistance) {
                minDistance = distance;
                nearestPoint = turf.nearestPointOnLine(line, point, { units: 'meters' });
            }
        }
    });
    if (nearestPoint === null) {
        throw new Error("No nearest point found on the network!");
    }
    
    return nearestPoint;
}

function filterConnectedWays(geoJsonMapData, nearestPoint) {
    // 1. Extract all the coordinates and create a graph of nodes
    const nodeGraph = {};  // Key: [lat, lon] => Value: list of connected nodes
    const nodeSet = new Set();  // To keep track of all unique coordinates

    turf.flattenEach(geoJsonMapData, feature => {
        if (feature.geometry.type === 'LineString') {
            const coords = feature.geometry.coordinates;
            for (let i = 0; i < coords.length - 1; i++) {
                const node1 = coords[i].join(',');
                const node2 = coords[i + 1].join(',');

                if (!nodeGraph[node1]) nodeGraph[node1] = [];
                if (!nodeGraph[node2]) nodeGraph[node2] = [];
                nodeGraph[node1].push(node2);
                nodeGraph[node2].push(node1);

                nodeSet.add(node1);
                nodeSet.add(node2);
            }
        }
    });

    // 2. Perform BFS (or DFS) from the nearest point to find all connected nodes
    // Ajustar nearestNode para o ponto da network mais próximo (não no meio da linha!)
    let minDist = Infinity;
    let adjustedNearestNode = null;

    for (const nodeStr of nodeSet) {
        const [lon, lat] = nodeStr.split(',').map(Number);
        const dist = turf.distance(turf.point([lon, lat]), turf.point(nearestPoint.geometry.coordinates));
        if (dist < minDist) {
            minDist = dist;
            adjustedNearestNode = nodeStr;
        }
    }
    const visited = new Set();
    const toVisit = [adjustedNearestNode];

    while (toVisit.length > 0) {
        const currentNode = toVisit.pop();
        if (visited.has(currentNode)) continue;
        visited.add(currentNode);

        const neighbors = nodeGraph[currentNode] || [];
        neighbors.forEach(neighbor => {
            if (!visited.has(neighbor)) {
                toVisit.push(neighbor);
            }
        });
    }

    // 3. Filter the GeoJSON to keep only the ways connected to the visited nodes
    const connectedWays = [];
    turf.flattenEach(geoJsonMapData, feature => {
        if (feature.geometry.type === 'LineString') {
            const coords = feature.geometry.coordinates;
            const isConnected = coords.some(coord => {
                return visited.has(coord.join(','));
            });

            if (isConnected) {
                connectedWays.push(feature);
            }
        }
    });

    // 4. Return the filtered GeoJSON with only the connected ways
    return turf.featureCollection(connectedWays);
}

function isProcessing() {
    if (!soundWalkInfo) return;
    return soundWalkInfo.processing;
}

function unloadSoundWalk() {
    // Destroy audio objects
    for (let audio of Object.values(swAudios)) {
        audio.volume = 0;
        audio.pause();
        audio.removeEventListener('pause', handleSoundPaused);
        audio.removeEventListener('play', handleSoundResumed);
        audio.removeEventListener('ended', handleAudioEnded);

        audio = null;
    }
    swAudios = {};
    if (checkLocationTimer) {
        clearInterval(checkLocationTimer);
    }
    checkLocationTimer = null;
    clearSoundWalkMarkers();
    stopPlayingSoundWalkAudio();
    soundWalkInfo = null;
}

function finishedSoundWalk() {
    gameInfoRef.logGameAction({
        action: 'finish_soundwalk',
    });
    gameInfoRef.endGame(true);
}

function getAvailableSoundWalks() {
    let list = [];
    for (let sw of SOUND_WALKS_DB) {
        if (sw.public) {
            list.push({
                id: sw.id,
                name: sw.name,
                type: sw.type,
                creationDate: sw.creationDate,
                location: sw.location || '',
                attributes: sw.attributes || [],
                previewImageFilename: sw.previewImageFilename || '',
                durationMin: sw.durationMin,
                audios: sw.audios,
            });
        }
    }
    return list;
}

export { prepareSoundWalks, loadSoundWalk, unloadSoundWalk, getAvailableSoundWalks,
    getSoundWalkAudioPlaying, hasPointsToGo, isFarFromNextPoints, getTextOfCurrentAudio,
    pauseUnpauseSoundWalkAudio, isSoundWalkAudioManuallyPaused, getAudioProgressNice,
    createFullRouteMarkers, isProcessing, updateLinesToNextPonts, startSoundWalk };
