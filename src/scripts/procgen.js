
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
    let query = `
    [out:json];
    (
        way(around:${radiusMeters}, ${lat}, ${lon}) ["leisure"="park"];
        map_to_area -> .park;
        way(area.park) ["highway"="footway"];
        way(area.park) ["highway"="path"];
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

function generatePointPositions(
  points,
  geoJsonMapData,
  startingPoint,
  {
    minDistance = 60, // metres
    maxDistancePerBranch = 1000, // metres; initial radius cap
  } = {}
) {
  // 1) Build narrative graph --------------------------------------------------
  const narrativeGraph = new graphology.UndirectedGraph();
  points.forEach((p) => narrativeGraph.addNode(p.id));
  points.forEach((p) => {
    if (!p.next) return;
    (Array.isArray(p.next) ? p.next : [p.next]).forEach((id) => {
      if (narrativeGraph.hasNode(id)) narrativeGraph.addEdge(p.id, id);
    });
  });

  // 2) Place POIs -------------------------------------------------------------
  const coordsMap = placePointsOnMap(
    narrativeGraph,
    geoJsonMapData,
    startingPoint,
    minDistance,
    maxDistancePerBranch
  );

  // 3) Copy coords back into caller's array ----------------------------------
    //   save as lat,lon
    points.forEach((p) => {
    if (coordsMap[p.id]) {
      p.coords = [ coordsMap[p.id][1], coordsMap[p.id][0] ];
    }
    });

  return coordsMap; // might be handy to the caller
}



// ─────────────────────────────────────────────────────────────────────────────
// Core mapping logic
// ─────────────────────────────────────────────────────────────────────────────

function placePointsOnMap(
  narrativeGraph,
  geoJsonMapData,
  startingPoint,
  baseMinDist,
  baseMaxRadius
) {
  // Build the walk network ----------------------------------------------------
  const walkGraph = buildWalkableGraph(geoJsonMapData);

  // Normalise & snap the starting point --------------------------------------
  const startCoord = Array.isArray(startingPoint)
    ? startingPoint
    : startingPoint.geometry.coordinates;
  const startKey = nearestWalkableNode(walkGraph, startCoord);
  if (!startKey)
    throw new Error("No walkable path found near the provided starting point.");

  const assigned = /** @type {Record<string, GeoJSON.Position>} */ ({});
  const usedWalkKeys = new Set([startKey]);

  const startNarrativeId = narrativeGraph.nodes()[0];
  assigned[startNarrativeId] = walkGraph.getNodeAttribute(startKey, "coord");

  // BFS across the narrative graph ------------------------------------------
  const q = [startNarrativeId];
  while (q.length) {
    const curId = q.shift();
    const originKey = coordToKey(assigned[curId]);

    narrativeGraph.neighbors(curId).forEach((nextId) => {
      if (assigned[nextId]) return; // already done

      const nextKey = findWalkableNodeWithFallback(
        walkGraph,
        originKey,
        usedWalkKeys,
        Object.values(assigned),
        baseMinDist,
        baseMaxRadius
      );

      assigned[nextId] = walkGraph.getNodeAttribute(nextKey, "coord");
      usedWalkKeys.add(nextKey); // even if fallback reused a key, Set ignores dup
      q.push(nextId);
    });
  }

  return assigned;
}

// ─────────────────────────────────────────────────────────────────────────────
// Fallback search strategy
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Tries increasingly lenient settings until a walk‑node is found.
 * Order of relaxations:
 *   1. Strict   – minDist, maxRadius, unique nodes.
 *   2. Wider     – minDist, ∞ radius, unique.
 *   3. Closer    – (minDist/2), ∞ radius, unique.
 *   4. Any gap   – 0 m, ∞ radius, unique.
 *   5. Re‑use    – 0 m, ∞ radius, **allow reuse**.
 */
function findWalkableNodeWithFallback(
  g,
  originKey,
  usedKeys,
  placedCoords,
  baseMinDist,
  baseMaxRadius
) {
  const stages = [
    {min: baseMinDist, max: baseMaxRadius, reuse: false},
    {min: baseMinDist, max: Infinity, reuse: false},
    {min: baseMinDist / 2, max: Infinity, reuse: false},
    {min: 0, max: Infinity, reuse: false},
    {min: 0, max: Infinity, reuse: true},
  ];

  for (const st of stages) {
    const key = bfsFindCandidate(
      g,
      originKey,
      usedKeys,
      placedCoords,
      st.min,
      st.max,
      st.reuse
    );
    if (key) return key;
  }

  // Extreme edge‑case: still nothing ⇒ return originKey itself (guaranteed).
  return originKey;
}

function bfsFindCandidate(
  g,
  originKey,
  usedKeys,
  placedCoords,
  minDist,
  maxRadius,
  allowReuse
) {
  const kmLimit = maxRadius / 1000;
  const visited = new Set([originKey]);
  const q = [{key: originKey, dist: 0}];

  while (q.length) {
    const {key, dist} = q.shift();

    if ((allowReuse || !usedKeys.has(key)) && key !== originKey) {
      const c = g.getNodeAttribute(key, "coord");
      const ok = placedCoords.every(
        (p) => turf.distance(turf.point(p), turf.point(c)) * 1000 >= minDist
      );
      if (ok) return key;
    }

    if (dist >= kmLimit) continue; // radius cap reached

    g.neighbors(key).forEach((n) => {
      if (visited.has(n)) return;
      const step = turf.distance(
        turf.point(g.getNodeAttribute(key, "coord")),
        turf.point(g.getNodeAttribute(n, "coord"))
      );
      visited.add(n);
      q.push({key: n, dist: dist + step});
    });
  }

  return null;
}

// ─────────────────────────────────────────────────────────────────────────────
// Walk‑graph construction helpers
// ─────────────────────────────────────────────────────────────────────────────

function buildWalkableGraph(fc) {
  const g = new graphology.UndirectedGraph();

  const addNode = (c) => {
    const k = coordToKey(c);
    if (!g.hasNode(k)) g.addNode(k, {coord: c});
    return k;
  };

  const addLine = (coords) => {
    let prev = addNode(coords[0]);
    for (let i = 1; i < coords.length; ++i) {
      const cur = addNode(coords[i]);
      if (!g.hasEdge(prev, cur)) g.addEdge(prev, cur);
      prev = cur;
    }
  };

  fc.features.forEach((f) => {
    const {type} = f.geometry;
    if (type === "LineString") addLine(f.geometry.coordinates);
    else if (type === "MultiLineString")
      f.geometry.coordinates.forEach(addLine);
  });

  return g;
}

function nearestWalkableNode(g, coord) {
  let bestKey = null;
  let bestD = Infinity;
  const p = turf.point(coord);
  g.forEachNode((k, a) => {
    const d = turf.distance(p, turf.point(a.coord));
    if (d < bestD) {
      bestD = d;
      bestKey = k;
    }
  });
  return bestKey;
}

function coordToKey([lon, lat]) {
  // Full precision key to avoid accidental collisions
  return `${lon},${lat}`;
}


export {
    buildOverpassQuery, generatePointPositions,
    filterConnectedWays, findNearestPointOnNetwork,
}
