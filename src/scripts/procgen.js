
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
function buildOverpassQuery(lat, lon, radiusMeters, preferences = {}) {
    
//     const query = `
//     [out:json];
// (
//     way(around:${radiusMeters}, ${lat}, ${lon}) ["leisure"="park"];
//     map_to_area -> .park;
//     way(area.park) ["highway"="footway"];
// );
// (._;>;);
// out skel;`;

    let query = `
    [out:json];
    (
        way(around:${radiusMeters}, ${lat}, ${lon}) ["leisure"="park"];
        map_to_area -> .park;
        way(area.park) ["highway"="footway"];
    `;
    
    if (!preferences.onlyParks) query += `
        way(around:${radiusMeters}, ${lat}, ${lon}) ["highway"="pedestrian"];
        way(around:${radiusMeters}, ${lat}, ${lon}) ["highway"="path"]["foot"~"yes|designated"];
        way(around:${radiusMeters}, ${lat}, ${lon}) ["highway"="cycleway"]["foot"~"yes|designated"];
        way(around:${radiusMeters}, ${lat}, ${lon}) ["highway"="track"]["foot"~"yes|designated"];
    `;

    query += `
    );
    (._;>;);
    out skel;
    `;
    return query;
}

function generatePointPositions(points, geoJsonMapData, nearestPoint) {

    // 1. Create the graph structure
    const narrativeGraph = new graphology.UndirectedGraph();
    points.forEach((point) => {
        narrativeGraph.addNode(point.id);
    });
    // Add edges between points
    points.forEach((point) => {
        if (point.next) {
            const nextPoints = Array.isArray(point.next) ? point.next : [point.next];
            nextPoints.forEach(nextId => {
                if (narrativeGraph.hasNode(nextId)) narrativeGraph.addEdge(point.id, nextId);
            });
        }
    });
    
    // Place all points
    const newNarrativeGraph = placePointsOnNetwork(narrativeGraph, geoJsonMapData, nearestPoint);

    // Apply coords attribute to the points
    newNarrativeGraph.forEachNode((node, attributes) => {
        const coords = attributes.coords;
        points.forEach(point => {
            if (point.id === node) {
                point.coords = coords;
            }
        });
    });
}
function placePointsOnNetwork(narrativeGraph, geoJsonMapData, nearestPoint, maxRadius = 0.5) {
    const nodeSet = new Set();
    
    turf.flattenEach(geoJsonMapData, feature => {
        if (feature.geometry.type === 'LineString') {
            const coords = feature.geometry.coordinates;
            coords.forEach(coord => {
                nodeSet.add(coord.join(','));
            });
        }
    });

    const startCoords = nearestPoint.geometry.coordinates;
    const nearestPointTurf = turf.point(startCoords);

    // FILTRAR nós que estejam dentro do raio permitido
    const pathNodes = Array.from(nodeSet)
        .map(str => str.split(',').map(Number))
        .filter(coord => {
            const dist = turf.distance(turf.point(coord), nearestPointTurf);
            return dist <= maxRadius;
        });

    const narrativeNodes = narrativeGraph.nodes();

    if (narrativeNodes.length > pathNodes.length) {
        throw new Error("Not enough path nodes within the given radius to assign all narrative nodes!");
    }

    function computeCost(mapping) {
        let totalDist = 0;
        let distVariance = 0;
        let numPairs = 0;

        narrativeGraph.forEachEdge((edge, attributes, source, target) => {
            const pos1 = mapping[source];
            const pos2 = mapping[target];
            const dist = turf.distance(turf.point(pos1), turf.point(pos2));
            totalDist += dist;
            numPairs++;
        });

        const avgDist = totalDist / numPairs;

        narrativeGraph.forEachEdge((edge, attributes, source, target) => {
            const pos1 = mapping[source];
            const pos2 = mapping[target];
            const dist = turf.distance(turf.point(pos1), turf.point(pos2));
            distVariance += Math.pow(dist - avgDist, 2);
        });

        const distPenalty = distVariance;
        return totalDist + distPenalty;
    }

    let availableNodes = [...pathNodes];
    let mapping = {};

    mapping[narrativeNodes[0]] = startCoords;
    availableNodes = availableNodes.filter(p => !(p[0] === startCoords[0] && p[1] === startCoords[1]));

    for (let i = 1; i < narrativeNodes.length; i++) {
        const idx = Math.floor(Math.random() * availableNodes.length);
        mapping[narrativeNodes[i]] = availableNodes[idx];
        availableNodes.splice(idx, 1);
    }

    let bestMapping = {...mapping};
    let bestCost = computeCost(bestMapping);

    const ITERATIONS = 500;
    const TEMPERATURE = 1.0;
    const COOLING_RATE = 0.003;

    let temp = TEMPERATURE;

    for (let iter = 0; iter < ITERATIONS; iter++) {
        const keys = narrativeNodes.slice(1);
        const idx1 = Math.floor(Math.random() * keys.length);
        const idx2 = Math.floor(Math.random() * keys.length);
        const nodeA = keys[idx1];
        const nodeB = keys[idx2];

        const newMapping = {...mapping};
        const tempPos = newMapping[nodeA];
        newMapping[nodeA] = newMapping[nodeB];
        newMapping[nodeB] = tempPos;

        const newCost = computeCost(newMapping);

        if (newCost < bestCost || Math.random() < Math.exp((bestCost - newCost) / temp)) {
            mapping = newMapping;
            bestCost = newCost;
            bestMapping = {...mapping};
        }

        temp *= (1 - COOLING_RATE);
    }

    narrativeGraph.forEachNode((node) => {
        const [lon, lat] = bestMapping[node];
        narrativeGraph.setNodeAttribute(node, 'coords', [lat, lon]);
    });

    return narrativeGraph;
}

export {
    buildOverpassQuery, generatePointPositions
}
