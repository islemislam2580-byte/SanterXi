const fs = require("fs");
const path = require("path");

const dataPath = path.join(__dirname, "../commands/data/piProtection.json");

function loadData() {
    try {
        if (!fs.existsSync(dataPath)) return {};
        return JSON.parse(fs.readFileSync(dataPath, "utf-8"));
    } catch { return {}; }
}

module.exports.config = {
    name: "piProtect",
    eventType: ["log:thread-image"],
    version: "1.0.0",
    credits: "Santer",
    description: "حماية صورة الغروب — يُعيد الصورة إذا تم تغييرها من غير ادمن البوت"
};

module.exports.run = async function ({ api, event }) {
    const { threadID } = event;
    const data = loadData();
    if (!data[threadID]) return;

    const botID = String(api.getCurrentUserID());
    const authorID = String(event.author);

    if (authorID === botID) return;

    const globalAdmins = (global.config.ADMINBOT || []).map(String);
    if (globalAdmins.includes(authorID)) return;

    const imgPath = data[threadID].imagePath;
    if (!imgPath || !fs.existsSync(imgPath)) return;

    try {
        await new Promise(r => setTimeout(r, 2000));
        await new Promise((resolve, reject) => {
            api.changeGroupImage(fs.createReadStream(imgPath), threadID, (err) => {
                if (err) reject(err); else resolve();
            });
        });
    } catch (e) {}
};
