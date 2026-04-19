const fs = require("fs");
const path = require("path");

const dataPath = path.join(__dirname, "../commands/data/rnData.json");

function loadData() {
    try {
        if (!fs.existsSync(dataPath)) { fs.writeFileSync(dataPath, "{}", "utf-8"); return {}; }
        return JSON.parse(fs.readFileSync(dataPath, "utf-8"));
    } catch { return {}; }
}

module.exports.config = {
    name: "autorejoin",
    eventType: ["log:unsubscribe"],
    version: "1.0.0",
    credits: "Santer",
    description: "Auto re-add members who leave the group"
};

module.exports.run = async function ({ api, event }) {
    const { threadID } = event;
    const data = loadData();

    if (data[threadID] === false) return;

    const leftID = event.logMessageData.leftParticipantFbId;
    const authorID = String(event.author);
    const botID = String(api.getCurrentUserID());

    if (String(leftID) === botID) return;

    if (authorID !== String(leftID)) return;

    try {
        await new Promise(r => setTimeout(r, 2000));
        api.addUserToGroup(leftID, threadID);
    } catch (e) {}
};
