const fs = require("fs");
const path = require("path");

const dataPath = path.join(__dirname, "data", "lockData.json");

function loadData() {
    try {
        if (!fs.existsSync(dataPath)) return {};
        return JSON.parse(fs.readFileSync(dataPath, "utf-8"));
    } catch { return {}; }
}

function saveData(data) {
    fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), "utf-8");
}

module.exports.config = {
    name: "lock",
    version: "1.0.0",
    hasPermssion: 1,
    credits: "Santer",
    description: "قفل البوت للأدمن فقط أو فتحه للجميع",
    commandCategory: "إدارة",
    usages: "on | off",
    cooldowns: 3
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    const action = args[0];

    if (action === "on") {
        const data = loadData();
        data[threadID] = true;
        saveData(data);
        return api.sendMessage("🔒 تم قفل البوت - سيرد على الأدمن فقط", threadID, messageID);
    }

    if (action === "off") {
        const data = loadData();
        delete data[threadID];
        saveData(data);
        return api.sendMessage("🔓 تم فتح البوت - سيرد على الجميع", threadID, messageID);
    }

    api.sendMessage("❌ الاستخدام:\n|lock on — قفل للأدمن فقط\n|lock off — فتح للجميع", threadID, messageID);
};
