

async function loadAnalysisHistory() {
    const historyMessage = document.getElementById("historyMessage");
    const historyContainer = document.getElementById("historyContainer");

    const token = sessionStorage.getItem("access_token");

    if (!token) {
        historyMessage.textContent = "Please log in to view your history.";
        return;
    }

    historyMessage.textContent = "Loading your analysis history...";

    try {
        const response = await fetch(`${API_URL}/history`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Unable to load history.");
        }

        historyContainer.innerHTML = "";

        if (data.history.length === 0) {
            historyMessage.textContent = "No previous analyses found. Upload an image to get started!";
            return;
        }

        historyMessage.textContent =
            `You have completed ${data.total_analyses} analyses.`;

        data.history.forEach((analysis) => {

            const card = document.createElement("div");
            card.className = "history-card";

            const date = analysis.created_at
                ? new Date(analysis.created_at).toLocaleString()
                : "Date unavailable";

            const heading = document.createElement("h3");
            heading.textContent = `Analysis #${analysis.analysis_id}`;

            const filename = document.createElement("p");
            filename.textContent = `File: ${analysis.filename}`;

            const dateElement = document.createElement("p");
            dateElement.className = "history-date";
            dateElement.textContent = date;

            card.appendChild(heading);
            card.appendChild(filename);
            card.appendChild(dateElement);

            Object.entries(analysis.results).forEach(([modelName, result]) => {
                const modelRow = document.createElement("div");
                modelRow.className = "history-model";

                const model = document.createElement("strong");
                model.textContent = modelName;

                const prediction = document.createElement("span");
                prediction.textContent =
                    `${result.predicted_class.toUpperCase()} | ${result.confidence}%`;

                modelRow.appendChild(model);
                modelRow.appendChild(prediction);

                card.appendChild(modelRow);
            });

            historyContainer.appendChild(card);
        });

    } catch (error) {
        historyMessage.textContent = "Error: " + error.message;
    }
}

loadAnalysisHistory();
