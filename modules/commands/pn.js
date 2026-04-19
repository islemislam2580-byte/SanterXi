const axios = require("axios");
const fs = require("fs");
const path = require("path");

const TMP_DIR = path.join(__dirname, "data");
const BATCH_SIZE = 5;
const IMAGE_COUNT = 15;

function cleanFiles(paths) {
    for (const p of paths) {
        try { if (fs.existsSync(p)) fs.unlinkSync(p); } catch {}
    }
}

async function downloadImage(url, dest) {
    const res = await axios.get(url, {
        responseType: "arraybuffer",
        timeout: 20000,
        headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
            "Referer": "https://wallhaven.cc/"
        },
        maxContentLength: 20 * 1024 * 1024
    });
    fs.writeFileSync(dest, Buffer.from(res.data));
    return dest;
}

async function searchWallhaven(query, count) {
    const res = await axios.get("https://wallhaven.cc/api/v1/search", {
        params: {
            q: query,
            per_page: Math.min(count, 24),
            sorting: "relevance",
            order: "desc",
            purity: "100"
        },
        headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        },
        timeout: 15000
    });

    const items = res.data?.data || [];
    return items.slice(0, count).map(item => item.path).filter(Boolean);
}

module.exports.config = {
    name: "pn",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Van",
    description: "Search and send 15 high-quality images",
    commandCategory: "Media",
    usages: "[keyword]",
    cooldowns: 20
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    const query = args.join(" ").trim();

    if (!query) return api.sendMessage(
        "❌ اكتب الكلمة بعد الأمر.\nمثال: |pn anime girl\n|pn nature\n|pn cars",
        threadID, messageID
    );

    let waitMsgID = null;
    try {
        const wi = await new Promise((res, rej) =>
            api.sendMessage(`🔍 جاري البحث عن: ${query}...`, threadID, (e, i) => e ? rej(e) : res(i), messageID)
        );
        waitMsgID = wi.messageID;
    } catch {}

    let imageURLs = [];
    try {
        imageURLs = await searchWallhaven(query, IMAGE_COUNT);
    } catch {
        try { if (waitMsgID) api.unsendMessage(waitMsgID); } catch {}
        return api.sendMessage("❌ فشل البحث. حاول مرة أخرى.", threadID, messageID);
    }

    if (imageURLs.length === 0) {
        try { if (waitMsgID) api.unsendMessage(waitMsgID); } catch {}
        return api.sendMessage(`❌ لا توجد نتائج لـ "${query}".`, threadID, messageID);
    }

    try { if (waitMsgID) api.unsendMessage(waitMsgID); } catch {}

    const total = imageURLs.length;
    const tmpFiles = [];

    try {
        let downloaded = 0;
        const dlPaths = [];

        for (let i = 0; i < imageURLs.length; i++) {
            const ext = imageURLs[i].endsWith(".png") ? "png" : "jpg";
            const tmpPath = path.join(TMP_DIR, `pn_${Date.now()}_${i}.${ext}`);
            try {
                await downloadImage(imageURLs[i], tmpPath);
                dlPaths.push(tmpPath);
                tmpFiles.push(tmpPath);
                downloaded++;
            } catch {
                tmpFiles.push(tmpPath);
            }

            if (dlPaths.length === BATCH_SIZE || (i === imageURLs.length - 1 && dlPaths.length > 0)) {
                const batchPaths = [...dlPaths];
                dlPaths.length = 0;
                try {
                    await api.sendMessage({
                        body: i === imageURLs.length - 1
                            ? `🖼️ ${query} — ${downloaded}/${total} صورة`
                            : "",
                        attachment: batchPaths.map(p => fs.createReadStream(p))
                    }, threadID, messageID);
                } catch {}
                await new Promise(r => setTimeout(r, 1500));
            }
        }
    } catch {}

    setTimeout(() => cleanFiles(tmpFiles), 30000);
};
