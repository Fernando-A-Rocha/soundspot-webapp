const SOUND_WALKS = [
    {
        id: 'test1',
        name: 'FEUP #1',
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

let gameInfoRef;
let checkLocationTimer;

function checkPlayerPosition() {
    if (!gameInfoRef) {
        return;
    }

    let playerPosition = gameInfoRef.currentLocation.coords;
}

function loadSoundWalk(id, gameInfo) {
    if (checkLocationTimer) {
        throw new Error('A sound walk is already loaded');
    }

    let soundWalk = SOUND_WALKS.find(sw => sw.id === id);
    if (!soundWalk) {
        throw new Error(`Sound walk not found: ${id}`);
    }

    gameInfoRef = gameInfo;

    checkLocationTimer = setInterval(checkPlayerPosition, 3000);

    return soundWalk;

}
function unloadSoundWalk() {
    gameInfoRef = null;
    if (checkLocationTimer) {
        clearInterval(checkLocationTimer);
        checkLocationTimer = null;
    }
}

export { loadSoundWalk };