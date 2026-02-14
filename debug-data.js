
import { imCurriculum } from './src/services/problemGenerator.js';
import problemBank from './src/data/problemBank.json' assert { type: "json" };

console.log("--- Checking imCurriculum ---");
if (imCurriculum["Geometry"]) {
    console.log("Geometry Course found.");
    const units = Object.keys(imCurriculum["Geometry"]);
    console.log("Units:", units);
    if (units.includes("Coordinates")) {
        console.log("Coordinates unit found.");
    } else {
        console.error("FAIL: Coordinates unit MISSING in Geometry.");
    }
} else {
    console.error("FAIL: Geometry Course MISSING in imCurriculum.");
}

console.log("\n--- Checking problemBank ---");
if (problemBank["Coordinates"]) {
    console.log("Coordinates key found in problemBank.");
    console.log("Problem count:", problemBank["Coordinates"].length);
    if (problemBank["Coordinates"].length > 0) {
        console.log("Sample Problem Problem Text:", problemBank["Coordinates"][0].problemText);
    } else {
        console.error("FAIL: Coordinates array is empty.");
    }
} else {
    console.error("FAIL: Coordinates key MISSING in problemBank.");
}
