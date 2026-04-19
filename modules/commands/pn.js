const axios = require("axios");
const fs = require("fs");
const path = require("path");

module.exports.config = {
    name: "pn",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Santer",
    description: "Search Pinterest for images",
    commandCategory: "Media",
    usages: "[search query]",
    cooldowns: 8
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    const query = args.join(" ");

    if (!query) return api.sendMessage("❌ Usage: |pn [search]\nExample: |pn anime dark", threadID, messageID);

    let waitMsgID = null;
    try {
        const waitInfo = await new Promise((res, rej) => {
            api.sendMessage(`🔍 Searching Pinterest for: "${query}"...`, threadID, (err, info) => err ? rej(err) : res(info));
        });
        waitMsgID = waitInfo.messageID;
    } catch (e) {}

    try {
        const timestamp = Date.now();
        const searchData = encodeURIComponent(JSON.stringify({
            options: { query, scope: "pins", page_size: 20 },
            context: {}
        }));

        const url = `https://www.pinterest.com/resource/BaseSearchResource/get/?source_url=/search/pins/?q=${encodeURIComponent(query)}&data=${searchData}&_=${timestamp}`;

        const res = await axios.get(url, {
            timeout: 15000,
            headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                "X-Requested-With": "XMLHttpRequest",
                "Accept": "application/json",
                "Referer": "https://www.pinterest.com/"
            }
        });

        const results = res.data?.resource_response?.data?.results || [];

        const imgUrls = [];
        for (const pin of results) {
            const imgUrl = pin?.images?.orig?.url || pin?.images?.["736x"]?.url || null;
            if (imgUrl) imgUrls.push(imgUrl);
            if (imgUrls.length >= 4) break;
        }

        if (imgUrls.length === 0) {
            try { if (waitMsgID) api.unsendMessage(waitMsgID); } catch (e) {}
            return api.sendMessage(`❌ No results found for "${query}" on Pinterest.`, threadID, messageID);
        }

        const tempFiles = [];
        const attachments = [];

        for (let i = 0; i < imgUrls.length; i++) {
            try {
                const tempPath = path.join(__dirname, "data", `pn_${Date.now()}_${i}.jpg`);
                const writer = fs.createWriteStream(tempPath);
                const imgRes = await axios({ url: imgUrls[i], method: "GET", responseType: "stream", timeout: 10000 });
                await new Promise((resolve, reject) => {
                    imgRes.data.pipe(writer);
                    writer.on("finish", resolve);
                    writer.on("error", reject);
                });
                tempFiles.push(tempPath);
                attachments.push(fs.createReadStream(tempPath));
                await new Promise(r => setTimeout(r, 300));
            } catch (e) {}
        }

        try { if (waitMsgID) api.unsendMessage(waitMsgID); } catch (e) {}

        if (attachments.length === 0) {
            return api.sendMessage(`❌ Could not download images for "${query}".`, threadID, messageID);
        }

        api.sendMessage({
            body: `📌 Pinterest — "${query}" (${attachments.length} images)`,
            attachment: attachments
        }, threadID, () => {
            for (const f of tempFiles) {
                try { fs.unlinkSync(f); } catch (e) {}
            }
        }, messageID);

    } catch (e) {
        try { if (waitMsgID) api.unsendMessage(waitMsgID); } catch (err) {}
        api.sendMessage(`❌ Pinterest search failed. Try again later.`, threadID, messageID);
    }
};
