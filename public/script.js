
// Select HTML elements

const bioText = document.getElementById("bioText");
const mode = document.getElementById("mode");
const analyseBtn = document.getElementById("analyseBtn");
const output = document.getElementById("output");
const copyBtn = document.getElementById("copyBtn");

let hasResult = false;

// Analyse button functionality

analyseBtn.addEventListener("click", async () => {

    const text = bioText.value.trim();
    const selectedMode = mode.value;

    // Check whether the user entered text

    if (!text) {
        output.textContent = "Please enter some biological text first.";
        hasResult = false;
        return;
    }

    if (text.length > 12000) {
        output.textContent = "Please enter fewer than 12,000 characters.";
        hasResult = false;
        return;
    }

    // Display loading message

    hasResult = false;
    analyseBtn.disabled = true;
    copyBtn.disabled = true;
    analyseBtn.textContent = "Analysing...";
    output.textContent = "AI is analysing your biological text. Please wait...";

    try {

        // Send text to the backend

        const response = await fetch("/api/analyse", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                text: text,
                mode: selectedMode
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Analysis failed.");
        }

        // Display AI-generated response

        output.textContent = data.result
            .replace(/\*\*/g, "")
            .replace(/^\s*\*\s+/gm, "• ")
            .replace(/\*/g, "")
            .replace(/^#{1,6}\s+/gm, "")
            .replace(/`/g, "");

    } catch (error) {

        output.textContent = "Error: " + error.message;

    } finally {

        analyseBtn.disabled = false;
        copyBtn.disabled = !hasResult;
        analyseBtn.textContent = "Analyse with AI";

    }

});

// Copy result functionality

copyBtn.addEventListener("click", async () => {

    if (!hasResult) {
        return;
    }

    try {

        await navigator.clipboard.writeText(output.textContent);

        copyBtn.textContent = "Copied!";

        setTimeout(() => {
            copyBtn.textContent = "Copy result";
        }, 2000);

    } catch (error) {

        alert("Unable to copy. Please select and copy the text manually.");

    }

});

copyBtn.disabled = true;

const sampleBtn = document.getElementById("sampleBtn");
const clearBtn = document.getElementById("clearBtn");

// Load sample biological text

sampleBtn.addEventListener("click", () => {

    bioText.value = "Mitochondria are double-membrane-bound organelles responsible for ATP production through oxidative phosphorylation. The inner mitochondrial membrane contains electron transport chain complexes that establish a proton gradient, which drives ATP synthesis through ATP synthase.";

});

// Clear the workspace

clearBtn.addEventListener("click", () => {

    if (analyseBtn.disabled) return;

    bioText.value = "";
    output.textContent = "Your analysis will appear here.";
    hasResult = false;
    copyBtn.disabled = true;

});