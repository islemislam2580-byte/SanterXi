module.exports = {
    apps: [
        {
            name: "van-bot",
            script: "index.js",
            watch: false,
            autorestart: true,
            restart_delay: 5000,
            max_restarts: 50,
            env: {
                NODE_ENV: "production",
                PORT: 2006
            },
            error_file: "./logs/error.log",
            out_file: "./logs/out.log",
            log_date_format: "YYYY-MM-DD HH:mm:ss",
            merge_logs: true
        }
    ]
};
