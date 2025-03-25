const LOC_ACCURACY_MAX_METERS = 20; // in meters

const MIN_DISTANCE_METERS_TO_CONSIDER_MOVE = 10; // in meters

// This is graceful because realistically a person will never
// walk faster than 1-2 m/s, and that's already a fast walk
const MAX_METERS_SEC_HUMANS_MOVE = 6; // in m/s

class SessionStats {
    constructor(version, versionDate, soundwalkID) {
        this.data = {};
        this.data.version = version;
        this.data.versionDate = versionDate;
        this.data.soundwalkID = soundwalkID;

        // Init game session
        this.data.startedAt = new Date();
        this.data.gameActions = [];
        this.data.totalDistWalked = 0;
        this.data.totalDistWalkedUpdatedAt = null;
        this.data.previousLocation = null;
        this.data.finishedAt = null;

        // Get browser info
        this.data.browser = {
            userAgent: navigator.userAgent,
            platform: navigator.platform,
        }

        // Get screen info
        this.data.screen = {
            width: window.screen.width,
            height: window.screen.height,
            colorDepth: window.screen.colorDepth,
            pixelDepth: window.screen.pixelDepth,
        }

        // Get window info
        this.data.window = {
            width: window.innerWidth,
            height: window.innerHeight,
        }

        console.log("Started monitoring session at " + this.data.startedAt.toISOString());
    }

    getTimeElapsedSinceLastAction() {
        if (this.data.gameActions.length === 0) {
            return 0;
        }

        const lastAction = this.data.gameActions[this.data.gameActions.length - 1];
        return (new Date() - lastAction.timestamp) / 1000;
    }

    getDistanceBetweenCoordinates(point1, point2) {
        return point1.distanceTo(point2); // in meters

    }

    resetLastKnownLocation() {
        this.data.previousLocation = null;
    }

    resetWalkedDistance() {
        this.data.totalDistWalked = 0;
        this.data.totalDistWalkedUpdatedAt = new Date();
    }

    updateWalkedDistance(location) {
        if (location.coords.accuracy > LOC_ACCURACY_MAX_METERS) {
            return;
        }
        const locationCoords = L.latLng(location.coords.latitude, location.coords.longitude);

        // First movement, don't do anything except store the location
        if (!this.data.previousLocation) {
            this.data.previousLocation = locationCoords;
            this.data.totalDistWalkedUpdatedAt = new Date();
            return;
        }

        var ignoreMove = false;
        var distance = this.getDistanceBetweenCoordinates(this.data.previousLocation, locationCoords);
        // console.log("Distance: " + distance + " meters");

        // Ignore small movements and            
        ignoreMove = (distance < MIN_DISTANCE_METERS_TO_CONSIDER_MOVE);
        if (ignoreMove) {
            console.log("Movement too small")
        }
        else {
            
            // Considering humans walk/run at most x m/s, ignore distance updates that are too big to be real
            var timeSinceLastUpdate = (Date.now() - this.data.totalDistWalkedUpdatedAt) / 1000;
            if (distance > (MAX_METERS_SEC_HUMANS_MOVE * timeSinceLastUpdate)) {
                ignoreMove = true;
                console.log("Movement not real")
            }
            else {
                console.log("Moved " + distance + " meters in " + timeSinceLastUpdate + " seconds");
                this.data.totalDistWalked += distance;
                this.data.totalDistWalkedUpdatedAt = new Date();

                console.log("  New total distance walked: " + this.data.totalDistWalked + " meters");
            }
        }
    
        // Update previous location for next run
        if (!ignoreMove)
            this.data.previousLocation = locationCoords;
    }

    logGameAction(data, currentLocation) {
        data.timestamp = new Date();
        data.timeElapsedSinceLastAction = this.getTimeElapsedSinceLastAction();
        data.timeElapsedSinceStart = (data.timestamp - this.data.startedAt) / 1000;
        data.totalDistWalkedNow = this.data.totalDistWalked;
        if (currentLocation) {
            data.currentLocation = {
                latitude: currentLocation.coords.latitude,
                longitude: currentLocation.coords.longitude,
                accuracy: currentLocation.coords.accuracy,
            }
        }
        this.data.gameActions.push(data);
    }

    duration() {
        return (this.data.finishedAt - this.data.startedAt) / 1000;
    }

    // Make client download the JSON file
    download() {
        const jsonContent = JSON.stringify(this.data, null, 2);

        const blob = new Blob([jsonContent], {type: "application/json"});
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `SoundSpot_UT-${this.data.startedAt.toISOString()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }

    finish() {
        this.data.finishedAt = new Date();
        console.log("Session monitoring lasted for " + this.duration() + " seconds.");
    }
}

export default SessionStats;
