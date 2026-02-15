import { executeMathStep } from './geminiService';

export async function runCommandTests() {
    console.log("Starting Command Parser Tests...");

    const testCases = [
        {
            input: "divide by 2",
            currentState: { equation: "2x = 10" },
            type: "linear_equation",
            expectedValid: true
        },
        {
            input: "subtract 5",
            currentState: { equation: "x + 5 = 15" },
            type: "linear_equation",
            expectedValid: true
        },
        {
            input: "solve",
            currentState: { equation: "3x = 12" },
            type: "linear_equation",
            expectedValid: true
        },
        {
            input: "dance around",
            currentState: { equation: "x = 5" },
            type: "linear_equation",
            expectedValid: false
        },
        {
            input: "solve for x in first equation",
            currentState: { equations: ["2x + y = 10", "x - y = 2"] },
            type: "system_equation",
            expectedValid: true
        }
    ];

    for (const test of testCases) {
        console.log(`Testing: "${test.input}" on "${test.currentState.equation}"`);
        try {
            const result = await executeMathStep(test.currentState, test.input, test.type);
            console.log("Result:", result);
            if (result.isValid === test.expectedValid) {
                console.log("✅ PASS");
            } else {
                console.error("❌ FAIL", result);
            }
        } catch (e) {
            console.error("❌ ERROR", e);
        }
        console.log("---");
    }
    console.log("Tests Complete.");
}
