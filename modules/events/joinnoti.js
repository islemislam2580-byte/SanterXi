const fs = require("fs");
const path = require("path");
const axios = require("axios");
const { createCanvas, loadImage } = require("canvas");

async function getAvatar(uid) {
    try {
        const url = `https://graph.facebook.com/${uid}/picture?width=512&height=512&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662`;
        const res = await axios.get(url, { responseType: "arraybuffer", timeout: 8000 });
        return Buffer.from(res.data);
    } catch { return null; }
}

async function buildWelcomeCard({ memberName, memberUID, adderName, groupName, memberCount, groupAvatarURL }) {
    const W = 900, H = 420;
    const canvas = createCanvas(W, H);
    const ctx = canvas.getContext("2d");

    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, "#0f0c29");
    grad.addColorStop(0.5, "#302b63");
    grad.addColorStop(1, "#24243e");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "#a78bfa";
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, W - 12, H - 12);

    ctx.strokeStyle = "rgba(167,139,250,0.3)";
    ctx.lineWidth = 1;
    ctx.strokeRect(12, 12, W - 24, H - 24);

    const drawCircle = async (buffer, x, y, r, borderColor = "#a78bfa") => {
        if (!buffer) return;
        try {
            const img = await loadImage(buffer);
            ctx.save();
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.clip();
            ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
            ctx.restore();
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.strokeStyle = borderColor;
            ctx.lineWidth = 4;
            ctx.stroke();
        } catch {}
    };

    const memberBuf = await getAvatar(memberUID);

    let groupBuf = null;
    if (groupAvatarURL) {
        try {
            const r = await axios.get(groupAvatarURL, { responseType: "arraybuffer", timeout: 8000 });
            groupBuf = Buffer.from(r.data);
        } catch {}
    }

    if (groupBuf) {
        try {
            const bg = await loadImage(groupBuf);
            ctx.save();
            ctx.globalAlpha = 0.07;
            ctx.drawImage(bg, 0, 0, W, H);
            ctx.globalAlpha = 1;
            ctx.restore();
        } catch {}
    }

    await drawCircle(memberBuf, 170, 200, 110, "#c4b5fd");
    if (groupBuf) await drawCircle(groupBuf, W / 2, 150, 65, "#818cf8");

    ctx.font = "bold 42px sans-serif";
    ctx.fillStyle = "#c4b5fd";
    ctx.textAlign = "center";
    ctx.fillText("✦ WELCOME ✦", W / 2, 55);

    ctx.font = "bold 30px sans-serif";
    ctx.fillStyle = "#ffffff";
    const dName = memberName.length > 22 ? memberName.slice(0, 22) + "…" : memberName;
    ctx.fillText(dName, 170, 345);

    ctx.font = "18px sans-serif";
    ctx.fillStyle = "#94a3b8";
    ctx.fillText("Added by", W / 2, 245);

    const adderDisplay = (adderName && adderName !== "Unknown") ? (adderName.length > 20 ? adderName.slice(0, 20) + "…" : adderName) : "Admin";
    ctx.font = "bold 22px sans-serif";
    ctx.fillStyle = "#fbbf24";
    ctx.fillText(adderDisplay, W / 2, 275);

    const gDisplay = groupName.length > 30 ? groupName.slice(0, 30) + "…" : groupName;
    ctx.font = "bold 22px sans-serif";
    ctx.fillStyle = "#818cf8";
    ctx.fillText(gDisplay, W / 2, 360);

    ctx.font = "bold 20px sans-serif";
    ctx.fillStyle = "#4ade80";
    ctx.fillText(`Members: ${memberCount}`, W / 2, 395);

    return canvas.toBuffer("image/jpeg", { quality: 0.95 });
}

module.exports.config = {
    name: "joinNoti",
    eventType: ["log:subscribe"],
    version: "6.0.0",
    credits: "Van",
    description: "Send welcome image when member joins"
};

module.exports.run = async function ({ api, event, Users }) {
    const { threadID, logMessageData } = event;
    const botID = api.getCurrentUserID();
    const botAdded = logMessageData.addedParticipants.some(p => p.userFbId == botID);

    if (botAdded) {
        try { api.changeNickname("𝑽𝑨𝑵/𝑺𝑨𝑴𝑨-❄", threadID, botID); } catch {}
        await new Promise(r => setTimeout(r, 800));
        const imgPath = path.join(__dirname, "../commands/data/welcome.jpg");
        try {
            if (fs.existsSync(imgPath)) {
                api.sendMessage({ attachment: [fs.createReadStream(imgPath)] }, threadID);
            }
        } catch {}
        return;
    }

    const lockDataPath = path.join(__dirname, "../commands/data/lockData.json");
    try {
        const lockData = JSON.parse(fs.readFileSync(lockDataPath, "utf-8"));
        if (lockData[threadID] === true) return;
    } catch {}

    let threadInfo = null;
    try { threadInfo = await api.getThreadInfo(threadID); } catch {}

    const groupName = threadInfo ? (threadInfo.threadName || "Group") : "Group";
    const memberCount = threadInfo ? (threadInfo.participantIDs ? threadInfo.participantIDs.length : "?") : "?";
    const groupAvatarURL = threadInfo && threadInfo.imageSrc ? threadInfo.imageSrc : null;

    const adderUID = event.author ? String(event.author).replace("fbid:", "") : null;
    let adderName = null;
    if (adderUID && adderUID !== String(botID)) {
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
        const userName = p.fullName || "Member";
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

        await new Promise(r => setTimeout(r, 700));

        try { api.sendTypingIndicator(threadID); } catch {}
        await new Promise(r => setTimeout(r, 2500));

        try {
            const cardBuffer = await buildWelcomeCard({
                memberName: userName,
                memberUID,
                adderName,
                groupName,
                memberCount,
                groupAvatarURL
            });

            const tmpPath = path.join(__dirname, "../commands/data/wc_" + memberUID + ".jpg");
            fs.writeFileSync(tmpPath, cardBuffer);

            await api.sendMessage({
                body: `👋 Welcome ${userName}!\n📌 Group: ${groupName}\n👥 Members: ${memberCount}`,
                attachment: [fs.createReadStream(tmpPath)],
                mentions: [{ tag: userName, id: memberUID }]
            }, threadID);

            setTimeout(() => { try { fs.unlinkSync(tmpPath); } catch {} }, 12000);
        } catch {
            try {
                api.sendMessage({
                    body: `👋 Welcome ${userName}!\n📌 Group: ${groupName}\n👥 Members: ${memberCount}`,
                    mentions: [{ tag: userName, id: memberUID }]
                }, threadID);
            } catch {}
        }

        await new Promise(r => setTimeout(r, 500));
    }
};
