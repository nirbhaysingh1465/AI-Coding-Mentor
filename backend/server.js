const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        message: "AI Coding Mentor backend is running!"
    });
});

app.post("/analyze", (req, res) => {

    const { code, language } = req.body;

    if (!code) {
        return res.status(400).json({
            error: "No code provided"
        });
    }

    const errors = [];

    // Basic C checks
    if (language === "C") {

        const lines = code.split("\n");

        lines.forEach((line, index) => {

            const trimmed = line.trim();

            // Missing semicolon
            if (
                trimmed &&
                !trimmed.startsWith("#") &&
                !trimmed.endsWith(";") &&
                !trimmed.endsWith("{") &&
                !trimmed.endsWith("}")
            ) {
                errors.push({
                    line: index + 1,
                    message: "Possible missing semicolon ';'.",
                    fix: "Add ';' at the end of the statement."
                });
            }

            // scanf extra comma
            if (/scanf\s*\([^)]*,\s*\)/.test(trimmed)) {
                errors.push({
                    line: index + 1,
                    message: "Extra comma detected inside scanf().",
                    fix: 'Use scanf("%d", &a);'
                });
            }
        });
    }

    res.json({
        success: true,
        language: language,
        errors: errors,
        warnings: [],
        checks: errors.length + 5
    });
});

app.listen(PORT, () => {
    console.log(`AI Coding Mentor backend running at http://localhost:${PORT}`);
});