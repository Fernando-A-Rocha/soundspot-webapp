const SOUND_WALKS = [
    {
        id: 'test1',
        
    }
];

function loadSoundWalk(id, gameInfo) {
    let soundWalk = SOUND_WALKS.find(sw => sw.id === id);
    if (!soundWalk) {
        throw new Error(`Sound walk not found: ${id}`);
    }

}

export default loadSoundWalk;