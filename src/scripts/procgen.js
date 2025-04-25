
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

function getPositionedPoints(userLat, userLon, points, mapdataGeojson) {

    // 1. Create the graph structure
    const graph = new graphology.UndirectedGraph();
    points.forEach((point) => {
        graph.addNode(point.id);
    });
    // Add edges between points
    points.forEach((point) => {
        if (point.next) {
            const nextPoints = Array.isArray(point.next) ? point.next : [point.next];
            nextPoints.forEach(nextId => {
                if (graph.hasNode(nextId)) graph.addEdge(point.id, nextId);
            });
        }
    });
    
    // 2. Prepare path network from GeoJSON
    const pathNetwork = createPathNetwork(mapdataGeojson);

    // 3. Find starting position (nearest point on any path to user location)
    const userPoint = turf.point([userLon, userLat]);
    const startNodeId = points[0].id;
    const startPosition = findNearestPointOnNetwork(userPoint, pathNetwork);
    
    // 4. Place all points
    const positionedPoints = placePointsOnNetwork(
        graph, 
        points, 
        startNodeId, 
        startPosition, 
        pathNetwork
    );

    console.log(positionedPoints);
    
    return positionedPoints;
}


// Helper functions:

const DEFAULT_SPACING = 0.0005; // ~50 meters in degrees
const MIN_DISTANCE = 0.001; // ~100 meters (minimum separation)

function calculateOffsetPosition(referencePos, distance, network) {
    // Try 4 cardinal directions if normal calculation fails
    const directions = [
        [1, 0],   // East
        [0, 1],   // North
        [-1, 0],  // West
        [0, -1]   // South
    ];

    for (const dir of directions) {
        const candidatePos = [
            referencePos[0] + dir[0] * distance,
            referencePos[1] + dir[1] * distance
        ];
        const snappedPos = findNearestPointOnNetwork(turf.point(candidatePos), network);
        
        if (snappedPos && !isSamePosition(snappedPos, referencePos)) {
            return snappedPos;
        }
    }
    
    // If all directions fail, just offset slightly
    return [
        referencePos[0] + distance,
        referencePos[1] + distance
    ];
}

function enforceMinimumDistance(position, positionedPoints, minDistance, network) {
    let adjustedPosition = [...position];
    let attempts = 0;
    const MAX_ATTEMPTS = 10;

    while (attempts < MAX_ATTEMPTS) {
        let tooClose = false;
        
        for (const existingPos of positionedPoints.values()) {
            if (turf.distance(turf.point(adjustedPosition), turf.point(existingPos)) < minDistance) {
                tooClose = true;
                // Move away from closest point
                const dir = calculateDirectionVector(existingPos, adjustedPosition) || [1, 1];
                adjustedPosition = [
                    adjustedPosition[0] + dir[0] * minDistance,
                    adjustedPosition[1] + dir[1] * minDistance
                ];
                adjustedPosition = findNearestPointOnNetwork(turf.point(adjustedPosition), network);
                break;
            }
        }
        
        if (!tooClose) break;
        attempts++;
    }
    
    return adjustedPosition;
}

function isSamePosition(pos1, pos2, threshold = 0.00001) {
    return turf.distance(turf.point(pos1), turf.point(pos2)) < threshold;
}

function createPathNetwork(geojson) {
    // Convert GeoJSON features to a network of segments with length
    const network = [];
    
    turf.flattenEach(geojson, feature => {
        if (feature.geometry.type === 'LineString') {
            const coords = feature.geometry.coordinates;
            for (let i = 1; i < coords.length; i++) {
                network.push({
                    line: turf.lineString([coords[i-1], coords[i]]),
                    length: turf.length(turf.lineString([coords[i-1], coords[i]])),
                    originalFeature: feature
                });
            }
        }
    });
    
    return network;
}

function findNearestPointOnNetwork(point, network) {
    let nearestPoint = null;
    let minDistance = Infinity;
    
    network.forEach(segment => {
        const snapped = turf.nearestPointOnLine(segment.line, point);
        const distance = turf.distance(point, snapped);
        
        if (distance < minDistance) {
            minDistance = distance;
            nearestPoint = snapped;
        }
    });
    
    return nearestPoint.geometry.coordinates;
}

function placePointsOnNetwork(graph, points, startNodeId, startPosition, network) {
    const positioned = new Map();
    const queue = [];

    // Initialize with starting node
    positioned.set(startNodeId, startPosition);
    queue.push({ nodeId: startNodeId, position: startPosition });

    while (queue.length > 0) {
        const current = queue.shift();
        const neighbors = graph.neighbors(current.nodeId);

        neighbors.forEach(neighborId => {
            if (!positioned.has(neighborId)) {
                // Get all connected positioned nodes
                const connectedPositions = [];
                graph.forEachNeighbor(neighborId, nodeId => {
                    if (positioned.has(nodeId)) {
                        connectedPositions.push(positioned.get(nodeId));
                    }
                });

                let newPosition;
                if (connectedPositions.length === 1) {
                    // For single connection - ensure minimum distance
                    newPosition = calculateOffsetPosition(
                        connectedPositions[0],
                        DEFAULT_SPACING,
                        network
                    );
                } else {
                    // For multiple connections - use average position
                    newPosition = calculateAveragePosition(
                        connectedPositions,
                        DEFAULT_SPACING,
                        network
                    );
                }

                // Ensure minimum separation from all existing points
                newPosition = enforceMinimumDistance(
                    newPosition,
                    positioned,
                    MIN_DISTANCE,
                    network
                );

                positioned.set(neighborId, newPosition);
                queue.push({ nodeId: neighborId, position: newPosition });
            }
        });
    }

    return points.map(point => ({
        ...point,
        position: positioned.get(point.id)
    }));
}

function calculateDirectionVector(pos1, pos2) {
    // Validate inputs
    if (!pos1 || !pos2 || 
        !Array.isArray(pos1) || !Array.isArray(pos2) ||
        pos1.length !== 2 || pos2.length !== 2 ||
        pos1.some(isNaN) || pos2.some(isNaN)) {
        console.error('Invalid positions for direction vector:', pos1, pos2);
        return [0, 0]; // Fallback zero vector
    }

    // Calculate differences
    const dx = pos2[0] - pos1[0];
    const dy = pos2[1] - pos1[1];
    const length = Math.sqrt(dx*dx + dy*dy);

    // Handle zero-length case (identical points)
    if (length < 0.000001) { // Near-zero threshold
        console.warn('Direction calculation: positions are too close');
        return [1, 0]; // Default eastward direction
    }

    // Return normalized vector
    return [dx/length, dy/length];
}

function calculateNewPosition(basePos, direction, distance, network) {
    // 1. Validate inputs
    if (!Array.isArray(basePos) || basePos.some(isNaN) || basePos.length !== 2) {
        throw new Error(`Invalid basePos: ${JSON.stringify(basePos)}`);
    }
    if (!Array.isArray(direction) || direction.some(isNaN) || direction.length !== 2) {
        throw new Error(`Invalid direction: ${JSON.stringify(direction)}`);
    }
    if (isNaN(distance)) {
        throw new Error(`Invalid distance: ${distance}`);
    }

    // 2. Calculate desired position
    const desiredPos = [
        basePos[0] + direction[0] * distance,
        basePos[1] + direction[1] * distance
    ];
    
    // 3. Validate the calculated position
    if (desiredPos.some(isNaN)) {
        console.error('Calculated invalid position:', {
            basePos, direction, distance, desiredPos
        });
        return basePos; // Fallback to original position
    }

    // 4. Snap to nearest path
    const desiredPoint = turf.point(desiredPos);
    const snapped = findNearestPointOnNetwork(desiredPoint, network);
    
    // 5. Validate snapped position
    if (!snapped || snapped.some(isNaN)) {
        console.error('Failed to snap position:', desiredPos);
        return basePos; // Fallback to original position
    }
    
    return snapped;
}

function calculateAveragePosition(positions, network) {
    // Calculate centroid of all connected positions
    const points = positions.map(pos => turf.point(pos));
    const centroid = turf.center(turf.featureCollection(points));
    
    // Snap to nearest path
    return findNearestPointOnNetwork(centroid, network);
}

export {
    buildOverpassQuery, getPositionedPoints
}
