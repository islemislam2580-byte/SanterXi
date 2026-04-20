const axios = require("axios");
const fs = require("fs");
const path = require("path");

const TMP_DIR = path.join(__dirname, "data");
const BATCH_SIZE = 5;
const IMAGE_COUNT = 15;

function ensureTmpDir() {
    try { if (!fs.existsSync(TMP_DIR)) fs.mkdirSync(TMP_DIR, { recursive: true }); } catch {}
}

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
            "Referer": "https://www.pinterest.com/"
        },
        maxContentLength: 20 * 1024 * 1024
    });
    fs.writeFileSync(dest, Buffer.from(res.data));
    return dest;
}

function extractPinterestImages(data, out = []) {
    if (!data) return out;
    if (Array.isArray(data)) {
        for (const item of data) extractPinterestImages(item, out);
        return out;
    }
    if (typeof data !== "object") return out;
    if (data.images) {
        const candidates = [
            data.images.orig,
            data.images["736x"],
            data.images["564x"],
            data.images["474x"],
            data.images["236x"]
        ];
        for (const c of candidates) {
            if (c && c.url && /^https?:\/\//.test(c.url)) {
                out.push(c.url);
                break;
            }
        }
    }
    for (const key of Object.keys(data)) extractPinterestImages(data[key], out);
    return out;
}

async function searchPinterest(query, count) {
    const sourceUrl = `/search/pins/?q=${encodeURIComponent(query)}`;
    const data = {
        options: {
            query,
            scope: "pins",
            page_size: count,
            field_set_key: "unauth_react"
        },
        context: {}
    };
    const res = await axios.get("https://www.pinterest.com/resource/BaseSearchResource/get/", {
        params: {
            source_url: sourceUrl,
            data: JSON.stringify(data),
            _: Date.now()
        },
        headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
            "Accept": "application/json,text/javascript,*/*;q=0.01",
            "Referer": `https://www.pinterest.com/search/pins/?q=${encodeURIComponent(query)}`,
            "X-Requested-With": "XMLHttpRequest"
        },
        timeout: 20000
    });
    return [...new Set(extractPinterestImages(res.data))].slice(0, count);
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
    description: "Search Pinterest and send images",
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

    ensureTmpDir();

    let waitMsgID = null;
    try {
        const wi = await new Promise((res, rej) =>
            api.sendMessage(`🔍 جاري البحث عن: ${query}...`, threadID, (e, i) => e ? rej(e) : res(i), messageID)
        );
        waitMsgID = wi.messageID;
    } catch {}

    let imageURLs = [];
    try {
        imageURLs = await searchPinterest(query, IMAGE_COUNT);
        if (imageURLs.length === 0) imageURLs = await searchWallhaven(query, IMAGE_COUNT);
    } catch {
        try { imageURLs = await searchWallhaven(query, IMAGE_COUNT); } catch {}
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
            const ext = imageURLs[i].includes(".png") ? "png" : "jpg";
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
