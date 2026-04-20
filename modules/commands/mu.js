const fs = require("fs");
const path = require("path");
const axios = require("axios");
const ytSearch = require("youtube-search-api");
const ffmpeg = require("fluent-ffmpeg");
const ffmpegPath = require("@ffmpeg-installer/ffmpeg").path;

ffmpeg.setFfmpegPath(ffmpegPath);

const MAX_DURATION_SEC = 600;
const TMP_DIR = path.join(__dirname, "data");

function ensureTmpDir() {
    try { if (!fs.existsSync(TMP_DIR)) fs.mkdirSync(TMP_DIR, { recursive: true }); } catch {}
}

function cleanFile(fp) {
    try { if (fs.existsSync(fp)) fs.unlinkSync(fp); } catch {}
}

function parseDuration(simpleText) {
    if (!simpleText) return 0;
    const parts = simpleText.split(":").map(Number);
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    return 0;
}

function formatDuration(s) {
    const m = Math.floor(s / 60), sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
}

async function downloadViaCobalt(videoURL, outPath) {
    const endpoints = [
        "https://co.wuk.sh/api/json",
        "https://api.cobalt.tools/api/json"
    ];

    for (const endpoint of endpoints) {
        try {
            const res = await axios.post(endpoint, {
                url: videoURL,
                isAudioOnly: true,
                aFormat: "mp3",
                filenamePattern: "basic"
            }, {
                headers: {
                    "Accept": "application/json",
                    "Content-Type": "application/json"
                },
                timeout: 20000
            });

            const dlURL = res.data?.url || res.data?.audio;
            if (!dlURL) continue;

            const fileRes = await axios.get(dlURL, {
                responseType: "arraybuffer",
                timeout: 120000,
                maxContentLength: 50 * 1024 * 1024
            });

            fs.writeFileSync(outPath, Buffer.from(fileRes.data));
            return true;
        } catch {}
    }
    return false;
}

function collectUrls(value, found = []) {
    if (!value) return found;
    if (typeof value === "string") {
        if (/^https?:\/\//i.test(value)) found.push(value);
        return found;
    }
    if (Array.isArray(value)) {
        for (const item of value) collectUrls(item, found);
        return found;
    }
    if (typeof value === "object") {
        for (const key of Object.keys(value)) collectUrls(value[key], found);
    }
    return found;
}

async function tryDownloadUrl(url, outPath) {
    try {
        const res = await axios.get(url, {
            responseType: "arraybuffer",
            timeout: 120000,
            maxContentLength: 60 * 1024 * 1024,
            headers: { "User-Agent": "Mozilla/5.0", "Accept": "*/*" }
        });
        const data = Buffer.from(res.data);
        if (data.length < 10000) return false;
        fs.writeFileSync(outPath, data);
        return true;
    } catch {
        return false;
    }
}

async function downloadViaPublicApis(videoURL, outPath) {
    const endpoints = [
        `https://api.agatz.xyz/api/ytmp3?url=${encodeURIComponent(videoURL)}`,
        `https://api.ryzendesu.vip/api/downloader/ytmp3?url=${encodeURIComponent(videoURL)}`,
        `https://api.diioffc.web.id/api/download/ytmp3?url=${encodeURIComponent(videoURL)}`,
        `https://api.vreden.my.id/api/ytmp3?url=${encodeURIComponent(videoURL)}`
    ];

    for (const endpoint of endpoints) {
        try {
            const res = await axios.get(endpoint, {
                timeout: 30000,
                headers: { "User-Agent": "Mozilla/5.0", "Accept": "application/json,text/plain,*/*" }
            });
            const urls = collectUrls(res.data)
                .filter(url => /(mp3|audio|download|cdn|googlevideo|videoplayback)/i.test(url));
            for (const url of urls) {
                if (await tryDownloadUrl(url, outPath)) return true;
            }
        } catch {}
    }
    return false;
}

async function downloadViaYtdl(videoID, outPath) {
    try {
        const ytdl = require("@distube/ytdl-core");
        const videoURL = `https://www.youtube.com/watch?v=${videoID}`;
        const webmPath = outPath.replace(".mp3", ".webm");

        await new Promise((resolve, reject) => {
            const stream = ytdl(videoURL, {
                quality: "highestaudio",
                filter: "audioonly"
            });
            const ws = fs.createWriteStream(webmPath);
            stream.pipe(ws);
            stream.on("error", reject);
            ws.on("finish", resolve);
            ws.on("error", reject);
            setTimeout(() => reject(new Error("Timeout")), 90000);
        });

        await new Promise((resolve, reject) => {
            ffmpeg(webmPath)
                .toFormat("mp3")
                .audioBitrate(128)
                .on("end", resolve)
                .on("error", reject)
                .save(outPath);
        });

        cleanFile(webmPath);
        return fs.existsSync(outPath);
    } catch {
        return false;
    }
}

async function downloadViaSSYoutube(videoID, outPath) {
    try {
        const apiURL = `https://ssyoutube.com/api/convert?url=https://www.youtube.com/watch?v=${videoID}`;
        const res = await axios.get(apiURL, { timeout: 20000 });
        const links = res.data?.links || [];
        const mp3 = links.find(l => l.mimeType === "audio/mp3" || l.ext === "mp3");
        if (!mp3?.url) return false;

        const fileRes = await axios.get(mp3.url, {
            responseType: "arraybuffer",
            timeout: 90000,
            maxContentLength: 50 * 1024 * 1024
        });
        fs.writeFileSync(outPath, Buffer.from(fileRes.data));
        return true;
    } catch { return false; }
}

module.exports.config = {
    name: "mu",
    version: "2.0.0",
    hasPermssion: 0,
    credits: "Van",
    description: "Search YouTube and send audio as MP3",
    commandCategory: "Media",
    usages: "[song name]",
    cooldowns: 20
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    const query = args.join(" ").trim();

    if (!query) return api.sendMessage(
        "❌ اكتب اسم الأغنية.\nمثال: |mu faded",
        threadID, messageID
    );

    ensureTmpDir();

    let waitMsgID = null;
    try {
        const wi = await new Promise((res, rej) =>
            api.sendMessage(`🔍 جاري البحث: ${query}...`, threadID, (e, i) => e ? rej(e) : res(i), messageID)
        );
        waitMsgID = wi.messageID;
    } catch {}

    let videoID = null, videoTitle = query, videoDuration = 0, videoChannel = "";

    try {
        const results = await ytSearch.GetListByKeyword(query, false, 10);
        const items = (results?.items || []).filter(v => v.id && v.type !== "playlist");

        const video = items.find(v => {
            const secs = parseDuration(v.length?.simpleText);
            return secs === 0 || secs <= MAX_DURATION_SEC;
        }) || items[0];

        if (!video) throw new Error("No results");

        videoID = video.id;
        videoTitle = video.title || query;
        videoChannel = video.channelTitle || "";
        videoDuration = parseDuration(video.length?.simpleText);
    } catch {
        try { if (waitMsgID) api.unsendMessage(waitMsgID); } catch {}
        return api.sendMessage("❌ لم يتم العثور على نتائج ليوتيوب.", threadID, messageID);
    }

    if (videoDuration > MAX_DURATION_SEC) {
        try { if (waitMsgID) api.unsendMessage(waitMsgID); } catch {}
        return api.sendMessage(
            `❌ الأغنية طويلة جداً (${formatDuration(videoDuration)}). الحد الأقصى ${formatDuration(MAX_DURATION_SEC)}.`,
            threadID, messageID
        );
    }

    const tmpId = `mu_${Date.now()}`;
    const mp3Path = path.join(TMP_DIR, `${tmpId}.mp3`);
    const videoURL = `https://www.youtube.com/watch?v=${videoID}`;

    try {
        if (waitMsgID) {
            try { api.unsendMessage(waitMsgID); } catch {}
            waitMsgID = null;
        }
        const wi2 = await new Promise((res, rej) =>
            api.sendMessage(`⬇️ جاري التحميل: ${videoTitle}`, threadID, (e, i) => e ? rej(e) : res(i), messageID)
        );
        waitMsgID = wi2.messageID;
    } catch {}

    let success = false;

    success = await downloadViaPublicApis(videoURL, mp3Path);
    if (!success) success = await downloadViaCobalt(videoURL, mp3Path);
    if (!success) success = await downloadViaYtdl(videoID, mp3Path);
    if (!success) success = await downloadViaSSYoutube(videoID, mp3Path);

    try { if (waitMsgID) api.unsendMessage(waitMsgID); } catch {}

    if (!success || !fs.existsSync(mp3Path)) {
        cleanFile(mp3Path);
        return api.sendMessage(
            `❌ تعذر تحميل الأغنية: "${videoTitle}"\nجرّب اسمًا آخر أو رابط يوتيوب مباشر.`,
            threadID, messageID
        );
    }

    try {
        await api.sendMessage({
            body: `🎵 ${videoTitle}\n🎤 ${videoChannel}\n⏱ ${videoDuration ? formatDuration(videoDuration) : "??"}`,
            attachment: [fs.createReadStream(mp3Path)]
        }, threadID, messageID);
    } catch {
        api.sendMessage("❌ فشل إرسال الملف الصوتي.", threadID, messageID);
    }

    setTimeout(() => cleanFile(mp3Path), 15000);
};
