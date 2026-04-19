const fs = require("fs");
const path = require("path");
const axios = require("axios");
const { createCanvas, loadImage } = require("canvas");

const ROOSTER_URL = "https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/A_small_cup_of_coffee.JPG/1200px-A_small_cup_of_coffee.JPG";
const ROOSTER_PATH = path.join(__dirname, "../commands/data/dik.jpg");

async function downloadImage(url, dest) {
    const res = await axios.get(url, { responseType: "arraybuffer", timeout: 10000 });
    fs.writeFileSync(dest, Buffer.from(res.data));
}

async function getAvatar(uid) {
    const url = `https://graph.facebook.com/${uid}/picture?width=512&height=512&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662`;
    try {
        const res = await axios.get(url, { responseType: "arraybuffer", timeout: 8000 });
        return Buffer.from(res.data);
    } catch {
        return null;
    }
}

async function buildWelcomeCard({ memberName, memberUID, adderUID, adderName, groupName, memberCount, groupAvatarURL }) {
    const W = 900, H = 400;
    const canvas = createCanvas(W, H);
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#0d1117";
    ctx.fillRect(0, 0, W, H);

    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, "#1a1f35");
    grad.addColorStop(1, "#0d1117");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "#58a6ff";
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, W - 8, H - 8);

    const drawCircularAvatar = async (imgBuffer, x, y, r) => {
        if (!imgBuffer) return;
        try {
            const img = await loadImage(imgBuffer);
            ctx.save();
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.closePath();
            ctx.clip();
            ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
            ctx.restore();
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.strokeStyle = "#58a6ff";
            ctx.lineWidth = 4;
            ctx.stroke();
        } catch {}
    };

    const memberAvatar = await getAvatar(memberUID);
    const adderAvatar = adderUID ? await getAvatar(adderUID) : null;

    let groupImg = null;
    if (groupAvatarURL) {
        try {
            const res = await axios.get(groupAvatarURL, { responseType: "arraybuffer", timeout: 8000 });
            groupImg = Buffer.from(res.data);
        } catch {}
    }

    if (groupImg) {
        try {
            const bg = await loadImage(groupImg);
            ctx.save();
            ctx.globalAlpha = 0.08;
            ctx.drawImage(bg, 0, 0, W, H);
            ctx.globalAlpha = 1;
            ctx.restore();
        } catch {}
    }

    await drawCircularAvatar(memberAvatar, 160, 190, 100);

    if (groupImg) await drawCircularAvatar(groupImg, W / 2, 150, 70);
    if (adderAvatar) await drawCircularAvatar(adderAvatar, W - 180, 190, 70);

    ctx.fillStyle = "#58a6ff";
    ctx.font = "bold 38px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("𝑾𝑬𝑳𝑪𝑶𝑴𝑬", W / 2, 50);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 28px sans-serif";
    const displayName = memberName.length > 20 ? memberName.slice(0, 20) + "..." : memberName;
    ctx.fillText(displayName, 160, 320);

    ctx.fillStyle = "#8b949e";
    ctx.font = "20px sans-serif";
    ctx.fillText("تمت إضافته بواسطة", W / 2, 240);

    const adderDisplay = adderName ? (adderName.length > 18 ? adderName.slice(0, 18) + "..." : adderName) : "مجهول";
    ctx.fillStyle = "#e3b341";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText(adderDisplay, W - 180, 300);

    ctx.fillStyle = "#58a6ff";
    ctx.font = "bold 24px sans-serif";
    const gName = groupName.length > 28 ? groupName.slice(0, 28) + "..." : groupName;
    ctx.fillText(gName, W / 2, 340);

    ctx.fillStyle = "#3fb950";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText(`👥 الأعضاء: ${memberCount}`, W / 2, 380);

    return canvas.toBuffer("image/jpeg", { quality: 0.95 });
}

module.exports.config = {
    name: "joinNoti",
    eventType: ["log:subscribe"],
    version: "5.0.0",
    credits: "Van",
    description: "Send welcome image + rooster when member joins"
};

module.exports.run = async function ({ api, event, Users }) {
    const { threadID, logMessageData } = event;
    const botID = api.getCurrentUserID();
    const botAdded = logMessageData.addedParticipants.some(p => p.userFbId == botID);

    if (botAdded) {
        try { api.changeNickname("𝑽𝑨𝑵/𝑺𝑨𝑴𝑨-❄", threadID, botID); } catch {}
        const stopTyping = api.sendTypingIndicator(threadID, () => {});
        await new Promise(r => setTimeout(r, 2000));
        try { if (stopTyping) stopTyping(); } catch {}
        const imgPath = path.join(__dirname, "../commands/data/welcome.jpg");
        try {
            const attachment = fs.existsSync(imgPath) ? [fs.createReadStream(imgPath)] : [];
            api.sendMessage({
                body: `مرحباً بالجميع! أنا ${global.config.BOTNAME || "Van"} 🤖\nالبادئة: ${global.config.PREFIX || "|"}\nاكتب ${global.config.PREFIX || "|"}menu لرؤية الأوامر`,
                attachment
            }, threadID);
        } catch {
            api.sendMessage(`مرحباً! أنا ${global.config.BOTNAME || "Van"} 🤖`, threadID);
        }
        return;
    }

    const lockDataPath = path.join(__dirname, "../commands/data/lockData.json");
    try {
        const lockData = JSON.parse(fs.readFileSync(lockDataPath, "utf-8"));
        if (lockData[threadID] === true) return;
    } catch {}

    let threadInfo = null;
    try { threadInfo = await api.getThreadInfo(threadID); } catch {}

    const groupName = threadInfo ? (threadInfo.threadName || "المجموعة") : "المجموعة";
    const memberCount = threadInfo ? (threadInfo.participantIDs ? threadInfo.participantIDs.length : "؟") : "؟";
    const groupAvatarURL = threadInfo && threadInfo.imageSrc ? threadInfo.imageSrc : null;

    const adderUID = logMessageData.author ? String(logMessageData.author).replace("fbid:", "") : null;
    let adderName = null;
    if (adderUID) {
        try {
            const info = await api.getUserInfo(adderUID);
            if (info && info[adderUID]) adderName = info[adderUID].name;
        } catch {}
    }

    const roosterPath = path.join(__dirname, "../commands/data/dik.jpg");
    if (!fs.existsSync(roosterPath)) {
        try {
            const res = await axios.get("https://upload.wikimedia.org/wikipedia/commons/thumb/9/9a/Big_cock.jpg/800px-Big_cock.jpg", { responseType: "arraybuffer", timeout: 10000 });
            fs.writeFileSync(roosterPath, Buffer.from(res.data));
        } catch {}
    }

    for (const p of logMessageData.addedParticipants) {
        if (p.userFbId == botID) continue;
        const userName = p.fullName;
        const memberUID = String(p.userFbId);

        if (!global.data.allUserID.includes(memberUID)) {
            try {
                await Users.createData(memberUID, { name: userName, data: {} });
                global.data.userName.set(memberUID, userName);
                global.data.allUserID.push(memberUID);
            } catch {}
        }

        try {
            if (fs.existsSync(roosterPath)) {
                await api.sendMessage({ attachment: [fs.createReadStream(roosterPath)] }, threadID);
            }
        } catch {}

        await new Promise(r => setTimeout(r, 800));

        const stopTyping = api.sendTypingIndicator(threadID, () => {});
        await new Promise(r => setTimeout(r, 2500));
        try { if (stopTyping) stopTyping(); } catch {}

        try {
            const cardBuffer = await buildWelcomeCard({
                memberName: userName,
                memberUID,
                adderUID,
                adderName,
                groupName,
                memberCount,
                groupAvatarURL
            });

            const tmpPath = path.join(__dirname, "../commands/data/welcome_tmp_" + memberUID + ".jpg");
            fs.writeFileSync(tmpPath, cardBuffer);

            await api.sendMessage({
                body: `👋 أهلاً ${userName}!\n📌 المجموعة: ${groupName}\n👥 عدد الأعضاء: ${memberCount}`,
                attachment: [fs.createReadStream(tmpPath)],
                mentions: [{ tag: userName, id: memberUID }]
            }, threadID);

            setTimeout(() => { try { fs.unlinkSync(tmpPath); } catch {} }, 10000);
        } catch {
            try {
                api.sendMessage({
                    body: `👋 أهلاً ${userName}!\n📌 المجموعة: ${groupName}\n👥 عدد الأعضاء: ${memberCount}`,
                    mentions: [{ tag: userName, id: memberUID }]
                }, threadID);
            } catch {}
        }

        await new Promise(r => setTimeout(r, 500));
    }
};
