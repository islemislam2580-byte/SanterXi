const fs = require("fs");
const path = require("path");
const ytSearch = require("youtube-search-api");
const ytdl = require("@distube/ytdl-core");
const ffmpeg = require("fluent-ffmpeg");
const ffmpegPath = require("@ffmpeg-installer/ffmpeg").path;

ffmpeg.setFfmpegPath(ffmpegPath);

const MAX_DURATION_SEC = 600;
const TMP_DIR = path.join(__dirname, "data");

function cleanFile(filePath) {
    try { if (fs.existsSync(filePath)) fs.unlinkSync(filePath); } catch {}
}

function secondsToTime(s) {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
}

module.exports.config = {
    name: "mu",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Van",
    description: "Search YouTube and send audio as MP3",
    commandCategory: "Media",
    usages: "[song name]",
    cooldowns: 15
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    const query = args.join(" ").trim();

    if (!query) {
        return api.sendMessage(
            "❌ اكتب اسم الأغنية بعد الأمر.\nمثال: |mu faded alan walker",
            threadID, messageID
        );
    }

    let waitMsgID = null;
    try {
        const info = await new Promise((res, rej) =>
            api.sendMessage(`🔍 جاري البحث عن: ${query}...`, threadID, (e, i) => e ? rej(e) : res(i), messageID)
        );
        waitMsgID = info.messageID;
    } catch {}

    let videoID = null;
    let videoTitle = "";
    let videoDuration = 0;
    let videoChannel = "";

    try {
        const results = await ytSearch.GetListByKeyword(query, false, 5);
        const items = results?.items || [];

        const video = items.find(v => {
            if (!v.id || v.type === "playlist") return false;
            if (!v.length || !v.length.simpleText) return true;
            const parts = v.length.simpleText.split(":").map(Number);
            const secs = parts.length === 3
                ? parts[0] * 3600 + parts[1] * 60 + parts[2]
                : parts[0] * 60 + (parts[1] || 0);
            return secs <= MAX_DURATION_SEC;
        });

        if (!video) {
            try { if (waitMsgID) api.unsendMessage(waitMsgID); } catch {}
            return api.sendMessage(
                "❌ لم يتم العثور على نتيجة مناسبة أو الأغنية طويلة جداً (الحد الأقصى 10 دقائق).",
                threadID, messageID
            );
        }

        videoID = video.id;
        videoTitle = video.title || query;
        videoChannel = video.channelTitle || "";

        if (video.length?.simpleText) {
            const parts = video.length.simpleText.split(":").map(Number);
            videoDuration = parts.length === 3
                ? parts[0] * 3600 + parts[1] * 60 + parts[2]
                : parts[0] * 60 + (parts[1] || 0);
        }
    } catch (e) {
        try { if (waitMsgID) api.unsendMessage(waitMsgID); } catch {}
        return api.sendMessage("❌ فشل البحث في يوتيوب. حاول مرة أخرى.", threadID, messageID);
    }

    const videoURL = `https://www.youtube.com/watch?v=${videoID}`;
    const tmpId = `mu_${Date.now()}_${threadID}`;
    const rawPath = path.join(TMP_DIR, `${tmpId}_raw.webm`);
    const mp3Path = path.join(TMP_DIR, `${tmpId}.mp3`);

    try {
        if (!ytdl.validateURL(videoURL)) throw new Error("Invalid URL");

        const info = await ytdl.getInfo(videoURL);
        const durationSec = parseInt(info.videoDetails.lengthSeconds, 10);

        if (durationSec > MAX_DURATION_SEC) {
            try { if (waitMsgID) api.unsendMessage(waitMsgID); } catch {}
            return api.sendMessage(
                `❌ الأغنية طويلة جداً (${secondsToTime(durationSec)}). الحد الأقصى المسموح: ${secondsToTime(MAX_DURATION_SEC)}.`,
                threadID, messageID
            );
        }

        await new Promise((resolve, reject) => {
            const stream = ytdl(videoURL, {
                quality: "highestaudio",
                filter: "audioonly"
            });
            const writeStream = fs.createWriteStream(rawPath);
            stream.pipe(writeStream);
            stream.on("error", reject);
            writeStream.on("finish", resolve);
            writeStream.on("error", reject);
        });

        await new Promise((resolve, reject) => {
            ffmpeg(rawPath)
                .toFormat("mp3")
                .audioBitrate(128)
                .on("end", resolve)
                .on("error", reject)
                .save(mp3Path);
        });

        cleanFile(rawPath);

        try { if (waitMsgID) api.unsendMessage(waitMsgID); } catch {}

        const durationStr = videoDuration ? secondsToTime(videoDuration) : "??:??";

        await api.sendMessage({
            body: `🎵 ${videoTitle}\n🎤 ${videoChannel}\n⏱ ${durationStr}`,
            attachment: [fs.createReadStream(mp3Path)]
        }, threadID, messageID);

    } catch (err) {
        try { if (waitMsgID) api.unsendMessage(waitMsgID); } catch {}
        cleanFile(rawPath);

        let errMsg = "❌ فشل تحميل الأغنية.";
        if (err.message && err.message.includes("unavailable")) {
            errMsg = "❌ هذا الفيديو غير متاح أو محظور في منطقتك.";
        } else if (err.message && err.message.includes("age")) {
            errMsg = "❌ هذا المحتوى مقيد بالعمر ولا يمكن تحميله.";
        } else if (err.message && err.message.includes("private")) {
            errMsg = "❌ هذا الفيديو خاص ولا يمكن الوصول إليه.";
        }

        api.sendMessage(errMsg, threadID, messageID);
    } finally {
        setTimeout(() => {
            cleanFile(rawPath);
            cleanFile(mp3Path);
        }, 30000);
    }
};
