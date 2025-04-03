import {SOUND_WALKS_DB} from './soundwalks_db.js';


const DISTANCE_TOO_FAR_WARNING = 250; // meters
const RADIUS_POINT_DEFAULT = 30; // meteres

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
    if (!soundWalkInfo.currentAudio) return '0:00 / 0:00';
    let currentAudioTime = soundWalkInfo.currentAudio.currentTime;
    let duration = soundWalkInfo.currentAudio.duration;
    if (!duration) {
        return `<div>
            <span>${formatTime(currentAudioTime)} / ??:??</span>
            <br><progress value="0" max="1"></progress>
        </div>`;
    }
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

function dynamicCheckFunction() {
    if (gameInfoRef.isViewingTutorial()) return;
}

function fixedCheckFunction() {
    if (gameInfoRef.isViewingTutorial()) return;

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
    // swAudioPath = "audio/test123.mp3"; // TEMP Testing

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
    if (sw.type === 'fixed') {
        checkLocationTimer = setInterval(fixedCheckFunction, CHECK_UPDATE_INTERVAL_MS);
    } else {
        checkLocationTimer = setInterval(dynamicCheckFunction, CHECK_UPDATE_INTERVAL_MS);
    }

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

function testShortestPath() {

    // Create a new graph instance
    const graph = new graphology.Graph();

    // Add nodes to the graph
    graph.addNode('A');
    graph.addNode('B');
    graph.addNode('C');
    graph.addNode('D');

    // Add weighted edges between nodes
    graph.addEdge('A', 'B', { weight: 1 });
    graph.addEdge('B', 'C', { weight: 2 });
    graph.addEdge('A', 'C', { weight: 4 });
    graph.addEdge('C', 'D', { weight: 1 });

    // Compute the shortest path from node 'A' to node 'D' using Dijkstra's algorithm
    const path = graphologyLibrary.shortestPath.dijkstra.bidirectional(graph, 'A', 'D', 'weight');

    console.log('Shortest path from A to D:', path);
}   


function findNearestNode(userCoords, graph) {
    let nearestNode = null;
    let minDistance = Infinity;
  
    graph.forEachNode((node, attributes) => {
      const distance = turf.distance(
        turf.point(userCoords),
        turf.point(attributes.coordinates)
      );
      if (distance < minDistance) {
        minDistance = distance;
        nearestNode = node;
      }
    });
    return nearestNode;
}

function findShortestPath(graph, startNode, endNode) {
    const path = dijkstra.bidirectional(graph, startNode, endNode, 'weight');
    return path ? path.map((node) => graph.getNodeAttribute(node, 'coordinates')) : null;
}

function buildGraph(geojson) {
    const graph = new graphology.UndirectedGraph();
  
    geojson.features.forEach((feature) => {
      if (feature.geometry.type === 'LineString') {
        const coords = feature.geometry.coordinates;
        for (let i = 0; i < coords.length - 1; i++) {
          const nodeA = coords[i].join(',');
          const nodeB = coords[i + 1].join(',');
  
          const distance = turf.distance(
            turf.point(coords[i]),
            turf.point(coords[i + 1])
          );
  
          if (!graph.hasNode(nodeA)) graph.addNode(nodeA, { coordinates: coords[i] });
          if (!graph.hasNode(nodeB)) graph.addNode(nodeB, { coordinates: coords[i + 1] });
  
          if (!graph.hasEdge(nodeA, nodeB)) {
            graph.addEdge(nodeA, nodeB, { weight: distance });
          }
        }
      }
    });
  
    return graph;
}


/**
 * highway footway = caminhos exclusivos pessoas em parques/jardins (leisure park)
 *  tipo parque da cidade ou parque da Asprela
 * highway pedestrian/path = outras zonas a pé
 *  tipo passeio frente praia Matosinhos
 * highway cycleway foot = passadiços / ciclovias
 *  tipo corredor verde do leça e Rio Tinto
 * highway track = caminhos rurais
 *  tipo serra Valongo
 */
function buildOverpassQuery(lat, lon, radius, preferences = {}) {
    let query = `
    [out:json];
    (
        way(around:${radius}, ${lat}, ${lon}) ["leisure"="park"];
        map_to_area -> .park;
        way(area.park) ["highway"="footway"];
    `;
    
    if (!preferences.onlyParks) query += `
        way(around:${radius}, ${lat}, ${lon}) ["highway"="pedestrian"];
        way(around:${radius}, ${lat}, ${lon}) ["highway"="path"]["foot"~"yes|designated"];
        way(around:${radius}, ${lat}, ${lon}) ["highway"="cycleway"]["foot"~"yes|designated"];
        way(around:${radius}, ${lat}, ${lon}) ["highway"="track"]["foot"~"yes|designated"];
    `;

    query += `
    );
    (._;>;);
    out skel;
    `;
    return query;
}

async function fetchWalkablePaths(lat, lon, radius) {
    const query = buildOverpassQuery(lat, lon, radius, {
        onlyParks: true,
    });
//     const query = `
//     [out:json];
// (
//     way(around:${radius}, ${lat}, ${lon}) ["leisure"="park"];
//     map_to_area -> .park;
//     way(area.park) ["highway"="footway"];
// );
// (._;>;);
// out skel;`;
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

        const data = await response.json();
        console.log("Fetched data:", data);

        // Convert to GeoJSON
        const geoJsonData = osmtogeojson(data);
        console.log("Geo JSON data", geoJsonData);

        // Visualize on map
        L.geoJSON(geoJsonData).addTo(gameInfoRef.map);

        // Convert to graph
        const graph = buildGraph(geoJsonData);
        console.log('graph', graph);

        testShortestPath();

        console.log("Took", new Date() - (soundWalkInfo.processing.startedAt), "ms");
        soundWalkInfo.processing = null;

    } catch (error) {
        console.error("Failed to fetch/parse Overpass data:", error);
        soundWalkInfo.processing = null;
    }
}

function autoLocateSoundWalkPoints() {
    if (!soundWalkInfo) return;
    if (soundWalkInfo.processing) return;
    

    soundWalkInfo.processing = {
        startedAt: new Date(),
    }

    // Get user location
    let userPosition = gameInfoRef.currentLocation.coords;
    let userLat = userPosition.latitude;
    let userLon = userPosition.longitude;
    
    console.log("Fetching walkable paths...");
    
    fetchWalkablePaths(userLat, userLon, 30000);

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