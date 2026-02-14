
const fs = require('fs');
const path = require('path');

try {
    const bankPath = path.join(__dirname, 'src/data/problemBank.json');
    const bankData = fs.readFileSync(bankPath, 'utf8');
    const problemBank = JSON.parse(bankData);

    console.log("JSON Parse Success at " + bankPath);

    if (problemBank["Coordinates"]) {
        console.log("SUCCESS: 'Coordinates' key exists in problemBank.");
        console.log("Count:", problemBank["Coordinates"].length);
    } else {
        console.error("FAIL: 'Coordinates' key MISSING in problemBank.");
    }
} catch (e) {
    console.error("JSON Error:", e.message);
}

// Check JS file for "Geometry" and "Coordinates" strings minimally
try {
    const genPath = path.join(__dirname, 'src/services/problemGenerator.js');
    const genData = fs.readFileSync(genPath, 'utf8');

    if (genData.includes('"Geometry": {') && genData.includes('"Coordinates":')) {
        console.log("SUCCESS: 'Geometry' and 'Coordinates' found in problemGenerator.js text.");
    } else {
        console.error("FAIL: Could not find Geometry/Coordinates in problemGenerator.js text.");
    }
} catch (e) {
    console.error("JS Read Error:", e.message);
}
