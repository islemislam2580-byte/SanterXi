const axios = require("axios");
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

module.exports.config = {
    name: "ol",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Santer",
    description: "البحث عن أغنية وإرسالها صوتاً",
    commandCategory: "وسائط",
    usages: "[اسم الأغنية]",
    cooldowns: 15
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    const songName = args.join(" ");

    if (!songName) return api.sendMessage("❌ اكتب اسم الأغنية\nمثال: |ol فيروز", threadID, messageID);

    api.sendMessage(`🔍 جاري البحث عن: "${songName}"`, threadID, async (err, info) => {
        try {
            const searchUrl = `https://youtube.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(songName + " audio")}&type=video&maxResults=1&key=AIzaSyD8WrLMX7uKAkbhNiexBqjd8a8tDx0J2cY`;
            let videoId, videoTitle;

            try {
                const searchRes = await axios.get(searchUrl, { timeout: 8000 });
                const item = searchRes.data?.items?.[0];
                videoId = item?.id?.videoId;
                videoTitle = item?.snippet?.title || songName;
            } catch (e) {}

            if (!videoId) {
                try {
                    const altSearch = await axios.get(`https://api.popcat.xyz/youtube?search=${encodeURIComponent(songName)}`, { timeout: 8000 });
                    videoId = altSearch.data?.id;
                    videoTitle = altSearch.data?.title || songName;
                } catch (e) {}
            }

            if (!videoId) {
                try { api.unsendMessage(info.messageID); } catch (e) {}
                return api.sendMessage(`❌ لم يتم العثور على "${songName}"`, threadID, messageID);
            }

            const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;

            let audioUrl;
            try {
                const ytRes = await axios.get(`https://api.dreads.ir/ytdl/?url=${encodeURIComponent(videoUrl)}&type=audio`, { timeout: 20000 });
                audioUrl = ytRes.data?.url || ytRes.data?.download || null;
            } catch (e) {}

            if (!audioUrl) {
                try {
                    const ytRes2 = await axios.get(`https://api.simsimi.vn/v2/youtube/mp3?url=${encodeURIComponent(videoUrl)}`, { timeout: 20000 });
                    audioUrl = ytRes2.data?.url || ytRes2.data?.link || null;
                } catch (e) {}
            }

            if (!audioUrl) {
                try { api.unsendMessage(info.messageID); } catch (e) {}
                return api.sendMessage(`❌ لم أتمكن من تحميل الأغنية. جرب اسماً آخر.`, threadID, messageID);
            }

            const tempPath = path.join(__dirname, "data", `audio_${Date.now()}.mp3`);
            const writer = fs.createWriteStream(tempPath);
            const audioRes = await axios({ url: audioUrl, method: "GET", responseType: "stream", timeout: 30000 });
            await new Promise((resolve, reject) => {
                audioRes.data.pipe(writer);
                writer.on("finish", resolve);
                writer.on("error", reject);
            });

            try { api.unsendMessage(info.messageID); } catch (e) {}
            api.sendMessage({
                body: `🎵 ${videoTitle}`,
                attachment: fs.createReadStream(tempPath)
            }, threadID, () => {
                try { fs.unlinkSync(tempPath); } catch (e) {}
            }, messageID);

        } catch (e) {
            try { api.unsendMessage(info.messageID); } catch (err) {}
            api.sendMessage("❌ حدث خطأ أثناء تحميل الأغنية", threadID, messageID);
        }
    });
};
