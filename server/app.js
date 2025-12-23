const express = require('express');
const cors = require('cors');
const { PORT } = require('./config');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static("./uploads"));


app.get("/", (req, res) => {
    res.send("Mini DVWA backend is running 🚀");
});

app.use("/api/sqli", require("./routes/sqli"));
app.use("/api/xss", require("./routes/xss"));
app.use("/api/upload", require("./routes/upload"));
app.use("/api/cmd", require("./routes/command"));
app.use("/api/admin", require("./routes/admin"));

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
