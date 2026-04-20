const fs = require("fs");
const path = require("path");
const axios = require("axios");

module.exports.config = {
    name: "appstate",
    version: "1.0.0",
    hasPermssion: 3,
    credits: "Van",
    description: "Update appstate.json from new cookies and restart bot",
    commandCategory: "Admin",
    usages: "[cookies/appstate json]",
    cooldowns: 10
};

function normalizeAppState(input) {
    const text = input.trim();
    try {
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed)) return parsed;
        if (parsed && Array.isArray(parsed.appState)) return parsed.appState;
    } catch {}
    if (text.includes("=") && text.includes(";")) {
        const now = Date.now();
        const cookies = text
            .split(";")
            .map(part => part.trim())
            .filter(Boolean)
            .map(part => {
                const index = part.indexOf("=");
                if (index < 1) return null;
                const key = part.slice(0, index).trim();
                const value = part.slice(index + 1).trim();
                if (!key || !value) return null;
                return {
                    key,
                    value,
                    domain: "facebook.com",
                    path: "/",
                    hostOnly: false,
                    creation: new Date(now).toISOString(),
                    lastAccessed: new Date(now).toISOString()
                };
            })
            .filter(Boolean);
        if (cookies.length) return cookies;
    }
    throw new Error("صيغة appstate أو الكوكيز غير صحيحة");
}

async function readInput(event, args) {
    const inline = args.join(" ").trim();
    if (inline) return inline;
    if (event.messageReply && event.messageReply.body) return event.messageReply.body.trim();
    const attachments = [
        ...((event.attachments) || []),
        ...((event.messageReply && event.messageReply.attachments) || [])
    ];
    const file = attachments.find(a => a.url);
    if (file) {
        const res = await axios.get(file.url, { responseType: "text", timeout: 20000 });
        return typeof res.data === "string" ? res.data : JSON.stringify(res.data);
    }
    return "";
}

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    try {
        const input = await readInput(event, args);
        if (!input) return api.sendMessage("❌ أرسل الكوكيز بعد الأمر أو رد على ملف/رسالة فيها appstate.\nمثال: |appstate c_user=...; xs=...\nأو: |appstate [{...}]", threadID, messageID);
        const appState = normalizeAppState(input);
        const appStatePath = path.join(process.cwd(), global.config.APPSTATEPATH || "appstate.json");
        fs.writeFileSync(appStatePath, JSON.stringify(appState, null, 4), "utf-8");
        await api.sendMessage("✅ تم تحديث appstate.json، سيتم إعادة تشغيل البوت الآن.", threadID, messageID);
        setTimeout(() => process.exit(1), 1500);
    } catch (e) {
        return api.sendMessage("❌ فشل تحديث appstate: " + (e.message || e), threadID, messageID);
    }
};