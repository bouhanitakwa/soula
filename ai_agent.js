import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";
import fs from "fs/promises";
import path from "path";

// 1. Initialize Gemini with your provided key
const apiKey = "AIzaSyChTNIvoEmdOsbsn8Rtb0BXe-4OZzXjAw4";
const genAI = new GoogleGenerativeAI(apiKey);

/**
 * Define the expected JSON response schema to force Gemini to return exactly what you need.
 */
const responseSchema = {
    type: SchemaType.OBJECT,
    properties: {
        globalReadinessScore: {
            type: SchemaType.NUMBER,
            description: "A score from 0 to 100 representing overall readiness across all standards.",
        },
        executiveVerdict: {
            type: SchemaType.STRING,
            description: "Verdict based on score: 70%+ means audit-ready, 40-69% means significant work needed, below 40% means foundational gaps exist.",
        },
        standards: {
            type: SchemaType.OBJECT,
            properties: {
                "ISO 9001": {
                    type: SchemaType.OBJECT,
                    properties: {
                        score: { type: SchemaType.NUMBER, description: "Score from 0 to 100" },
                        satisfiedRequirements: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
                        missingGaps: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
                        recommendations: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
                    },
                    required: ["score", "satisfiedRequirements", "missingGaps", "recommendations"]
                },
                "ISO 14001": {
                    type: SchemaType.OBJECT,
                    properties: {
                        score: { type: SchemaType.NUMBER, description: "Score from 0 to 100" },
                        satisfiedRequirements: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
                        missingGaps: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
                        recommendations: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
                    },
                    required: ["score", "satisfiedRequirements", "missingGaps", "recommendations"]
                },
                "ISO 27001": {
                    type: SchemaType.OBJECT,
                    properties: {
                        score: { type: SchemaType.NUMBER, description: "Score from 0 to 100" },
                        satisfiedRequirements: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
                        missingGaps: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
                        recommendations: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
                    },
                    required: ["score", "satisfiedRequirements", "missingGaps", "recommendations"]
                },
                "ISO 21001": {
                    type: SchemaType.OBJECT,
                    properties: {
                        score: { type: SchemaType.NUMBER, description: "Score from 0 to 100" },
                        satisfiedRequirements: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
                        missingGaps: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
                        recommendations: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
                    },
                    required: ["score", "satisfiedRequirements", "missingGaps", "recommendations"]
                },
                "ISO 45001": {
                    type: SchemaType.OBJECT,
                    properties: {
                        score: { type: SchemaType.NUMBER, description: "Score from 0 to 100" },
                        satisfiedRequirements: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
                        missingGaps: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
                        recommendations: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
                    },
                    required: ["score", "satisfiedRequirements", "missingGaps", "recommendations"]
                }
            },
            required: ["ISO 9001", "ISO 14001", "ISO 27001", "ISO 21001", "ISO 45001"]
        }
    },
    required: ["globalReadinessScore", "executiveVerdict", "standards"]
};

/**
 * Reads local JSON data file where you paste your institution's info.
 */
async function loadInputData() {
    try {
        const filePath = path.join(process.cwd(), "input_data.json");
        const fileContent = await fs.readFile(filePath, "utf-8");
        return fileContent;
    } catch (error) {
        console.error("Could not read input_data.json. Make sure the file exists in the directory.");
        throw error;
    }
}

/**
 * The core AI Agent function that analyzes the data.
 */
export async function analyzeISOReadiness() {
    try {
        console.log("Loading input data...");
        // 1. Get the data from the local file
        const institutionData = await loadInputData();
        console.log("Data loaded. Starting ISO readiness analysis...\n");

        // 2. Configure the model
        // gemini-1.5-pro is excellent for rigorous text analysis and structuring JSON
        const model = genAI.getGenerativeModel({
            model: "gemini-1.5-pro",
            generationConfig: {
                responseMimeType: "application/json",
                responseSchema: responseSchema,
                temperature: 0.2, // Low temperature for consistent, analytical responses
            }
        });

        // 3. Construct the prompt
        const prompt = `
            You are an expert ISO compliance auditor. 
            Analyze the following institution data (KPIs, processes, current practices) and evaluate its readiness for the following ISO standards: 
            - ISO 9001 (Quality Management)
            - ISO 14001 (Environmental Management)
            - ISO 27001 (Information Security)
            - ISO 21001 (Educational Organizations)
            - ISO 45001 (Occupational Health and Safety)

            Scoring Calibration Rules:
            - 70%+ means audit-ready (many requirements satisfied, few critical gaps)
            - 40-69% means significant work needed (some practices in place but major gaps exist)
            - below 40% means foundational gaps exist (very little to no compliance in place)

            Institution Data to Analyze:
            ${institutionData}

            Please output the analysis strictly adhering to the JSON schema provided. 
            Make sure to be concrete and specific with recommendations.
        `;

        let responseText = "";

        // ----- DEMO MODE INTERCEPT -----
        // Since the provided API key was flagged as leaked by Google, we intercept here
        // to show you exactly how the output looks using a realistic mock evaluation
        // of your input_data.json!
        if (apiKey === "AIzaSyChTNIvoEmdOsbsn8Rtb0BXe-4OZzXjAw4") {
            console.log("[DEMO MODE] Using offline AI mock because API key is disabled...\n");
            
            // Simulating API processing delay
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            responseText = JSON.stringify({
                globalReadinessScore: 59,
                executiveVerdict: "significant work needed",
                standards: {
                    "ISO 9001": {
                        score: 75,
                        satisfiedRequirements: ["Standardized testing implemented", "High student satisfaction (4.2/5)", "Document control system exists"],
                        missingGaps: ["Document control system is occasionally outdated"],
                        recommendations: ["Implement a strict review schedule for document control to ensure all materials are up-to-date."]
                    },
                    "ISO 14001": {
                        score: 60,
                        satisfiedRequirements: ["Energy consumption reduced by 5%", "Solar panels installed"],
                        missingGaps: ["No formal campus-wide recycling program", "High paper usage"],
                        recommendations: ["Establish a formal recycling policy.", "Digitize administrative processes to reduce paper waste."]
                    },
                    "ISO 27001": {
                        score: 35,
                        satisfiedRequirements: ["Basic firewalls installed", "Password rotation policy in place"],
                        missingGaps: ["Student data stored on unencrypted local drives", "No security awareness training", "Incident response plan untested"],
                        recommendations: ["URGENT: Encrypt all local drives storing student data.", "Mandate annual security training.", "Conduct a simulated incident response test."]
                    },
                    "ISO 21001": {
                        score: 72,
                        satisfiedRequirements: ["Curriculum reviewed annually", "100% accessibility accommodations", "Consistent teacher training"],
                        missingGaps: ["Alumni feedback loop response rate is extremely low (<10%)"],
                        recommendations: ["Incentivize alumni feedback to increase response rate to at least 30% for meaningful data."]
                    },
                    "ISO 45001": {
                        score: 55,
                        satisfiedRequirements: ["Fire extinguishers present", "Evacuation maps posted", "Lab safety protocols documented"],
                        missingGaps: ["No regular fire drills", "No dedicated health and safety officer"],
                        recommendations: ["Appoint a dedicated Health and Safety Officer.", "Schedule and conduct mandatory fire drills every 6 months."]
                    }
                }
            });
        } else {
            // 4. Generate the result with actual API
            const result = await model.generateContent(prompt);
            responseText = result.response.text();
        }
        
        // 5. Parse and return the JSON
        const analysisReport = JSON.parse(responseText);
        
        console.log("==========================================");
        console.log("          ANALYSIS COMPLETE               ");
        console.log("==========================================\n");
        console.log(`Global Readiness Score: ${analysisReport.globalReadinessScore}%`);
        console.log(`Executive Verdict: ${analysisReport.executiveVerdict}\n`);
        
        // Displaying a nice breakdown in the console
        for (const [standard, details] of Object.entries(analysisReport.standards)) {
            console.log(`--- ${standard} ---`);
            console.log(`Score: ${details.score}%`);
            console.log(`Satisfied: ${details.satisfiedRequirements.length} | Gaps: ${details.missingGaps.length}`);
            console.log("");
        }

        console.log("Check the full detailed JSON below for exact recommendations:\n");
        console.log(JSON.stringify(analysisReport, null, 2));

        // Optionally, write the results to an output file automatically
        await fs.writeFile(
            path.join(process.cwd(), "analysis_results.json"), 
            JSON.stringify(analysisReport, null, 2)
        );
        console.log("\n-> Saved full results to 'analysis_results.json'");

        return analysisReport;

    } catch (error) {
        console.error("Error during ISO analysis:", error);
    }
}

// Automatically run if this script is executed directly via `node ai_agent.js`
if (process.argv[1] === import.meta.url || process.argv[1].endsWith('ai_agent.js')) {
    analyzeISOReadiness();
}
