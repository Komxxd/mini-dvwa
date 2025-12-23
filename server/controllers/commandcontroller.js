const { exec } = require("child_process");
const { getSecureMode } = require("../mode");


const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;

exports.runCommand = (req, res) => {
    const { ip } = req.body;

    if (!ip) {
        return res.json({ error: "IP address required" });
    }

    if (!getSecureMode()) {
        
        const cmd = `ping -n 2 ${ip}`;  

        console.log("UNSAFE CMD:", cmd);

        exec(cmd, (err, stdout, stderr) => {
            if (err) return res.json({ error: stderr });
            res.json({
                mode: "unsafe",
                command: cmd,
                output: stdout
            });
        });

    } else {
        
        if (!ipRegex.test(ip)) {
            return res.json({ 
                mode: "safe", 
                error: "Invalid IP format (safe mode)" 
            });
        }

        const cmd = `ping -n 2 ${ip}`;

        console.log("SAFE CMD:", cmd);

        exec(cmd, (err, stdout, stderr) => {
            if (err) return res.json({ error: stderr });
            res.json({
                mode: "safe",
                output: stdout
            });
        });
    }
};
