const express = require('express');
const multer = require('multer');
const cors = require('cors');
const { spawn } = require('child_process');
const path = require('path');


const app = express();
app.use(cors());
app.use(express.json());


const upload = multer({ storage: multer.memoryStorage() });

app.get('/', (req, res) => {
    res.json({ Message : 'Log Intelligence API is running!' });
});

function normalizeLevel(level) {
    if (!level) return 'UNKNOWN';
    if (level.toUpperCase() === 'WARNING') return 'WARN';
    return level.toUpperCase();
}

function parseLine(line) {

    line = line.trim();
    if (!line) {
    return null;
    }
    // Extract timestamp
    const timestampMatch = line.match(/\d{4}-\d{2}-\d{2}[\sT,]\d{2}:\d{2}:\d{2}|\d{2}\/[A-Za-z]{3}\/\d{4}:\d{2}:\d{2}:\d{2}|[A-Za-z]{3} \d{1,2} \d{2}:\d{2}:\d{2}/);
    const timestamp = timestampMatch ? timestampMatch[0] : 'UNKNOWN';

    // Extract level
    const levelMatch = line.match(/\b(INFO|ERROR|WARN|DEBUG|FATAL|WARNING)\b/i);
    const level = levelMatch ? normalizeLevel(levelMatch[0]): 'UNKNOWN';

    // Extract service
    const serviceMatch = line.match(/\[([^\]]+)\]/);
    const service = serviceMatch ? serviceMatch[1] : 'UNKNOWN';

    // Extract message
    const bracketEnd = line.lastIndexOf(']');
    let message = '';
    if (bracketEnd !== -1 && bracketEnd + 2 < line.length) {
        message = line.substring(bracketEnd + 2).trim();
    } else if (levelMatch) {
        message = line.substring(levelMatch.index + levelMatch[0].length).trim();
    } else {
        message = line.trim();
    }

    return { timestamp, level, service, message };
}

function runPythonAnalysis(logs) {
    return new Promise((resolve, reject) => {
        const scriptPath = path.join(__dirname, '..', 'python', 'analyze.py');
        const pythonProcess = spawn('python', [scriptPath]);

        let stdout = '';
        let stderr = '';

        pythonProcess.stdout.on('data', (data) => {
            stdout += data.toString();
        });

        pythonProcess.stderr.on('data', (data) => {
            stderr += data.toString();
        });

        pythonProcess.on('error', (error) => {
            reject(error);
        });

        pythonProcess.on('close', (code) => {
            if (code !== 0) {
                return reject(new Error(stderr || `Python process exited with code ${code}`));
            }

            try {
                const result = JSON.parse(stdout);
                resolve(result);
            } catch (error) {
                reject(new Error('Failed to parse Python output'));
            }
        });

        pythonProcess.stdin.write(JSON.stringify(logs));
        pythonProcess.stdin.end();
    });
}


app.post('/api/parse', upload.single('file'), async (req, res) => {

    if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
}

    const fileContent = req.file.buffer.toString('utf8');
    const lines = fileContent.split(/\r?\n/);
    
    const parsed = lines
        .map(line => parseLine(line))
        .filter(entry => entry && entry.timestamp !== 'UNKNOWN');

        if (parsed.length === 0) {
    return res.status(400).json({ error: 'No valid log lines found' });
}

    try {
    const analysis = await runPythonAnalysis(parsed);

    res.json({
        parsedLogs: parsed,
        ...analysis
    });
} catch (error) {
    console.error('Python analysis failed:', error.message);
    res.status(500).json({ error: 'Python analysis failed' });
}

});

app.listen(3001, () => {
    console.log('Server running on http://localhost:3001');
});