
class UserTest {
    constructor() {
        this.data = {};
        this.data.startedAt = new Date();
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

        console.log("User test started at " + this.data.startedAt.toISOString());
    }

    updateGameData(gameData) {
        this.data.gameData = gameData;
    }

    duration() {
        return (this.data.finishedAt - this.data.startedAt) / 1000;
    }

    download() {
        const jsonContent = JSON.stringify(this.data, null, 2);

        // Make client download the JSON file
        if (false) { // TEMP
            const blob = new Blob([jsonContent], {type: "application/json"});
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `SoundSpot_UT-${this.data.startedAt.toISOString()}.json`;
            a.click();
            URL.revokeObjectURL(url);
        }
    }

    finish() {
        this.data.finishedAt = new Date();
        console.log("User test lasted for " + this.duration() + " seconds.");

        this.download();
    }
}

export default UserTest;
