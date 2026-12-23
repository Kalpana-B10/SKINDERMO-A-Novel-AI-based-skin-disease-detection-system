
const API_URL = "http://127.0.0.1:8000";

const skinImage = document.getElementById("skinImage");
const analyzeBtn = document.getElementById("analyzeBtn");
const imagePreview = document.getElementById("imagePreview");
const statusMessage = document.getElementById("statusMessage");
const predictionResults = document.getElementById("predictionResults");
const resultsContent = document.getElementById("resultsContent");
const comparisonResults = document.getElementById("comparisonResults");
const majorityPrediction = document.getElementById("majorityPrediction");
const averagePrediction = document.getElementById("averagePrediction");
const modelAgreement = document.getElementById("modelAgreement");
const CLASS_NAMES = ["akiec", "bcc", "bkl", "df", "mel", "nv", "vasc"];

let selectedImage = null;
let previewURL = null;
let skindermoCharts = {};

// 1. Image selection and preview
skinImage.addEventListener("change", function () {

    selectedImage = this.files[0];

    imagePreview.innerHTML = "";
    predictionResults.style.display = "none";
    statusMessage.textContent = "";

    if (previewURL) {
        URL.revokeObjectURL(previewURL);
        previewURL = null;
    }

    if (!selectedImage) return;

    const allowedTypes = ["image/jpeg", "image/png"];

    if (!allowedTypes.includes(selectedImage.type)) {
        statusMessage.textContent = "Please select a JPG or PNG image.";
        selectedImage = null;
        skinImage.value = "";
        return;
    }

    previewURL = URL.createObjectURL(selectedImage);

    const preview = document.createElement("img");
    preview.src = previewURL;
    preview.alt = "Selected skin image";
    preview.style.width = "200px";
    preview.style.borderRadius = "10px";

    imagePreview.appendChild(preview);

    statusMessage.textContent = "Image selected successfully!";
});


// 2. Compare predictions from all three models
function comparePredictions(results) {

    const modelNames = ["ResNet50", "DenseNet121", "InceptionV3"];

    const votes = {};
    const averageProbabilities = {};

    CLASS_NAMES.forEach(className => {
        votes[className] = 0;
        averageProbabilities[className] = 0;
    });

    // Count votes and collect class probabilities
    modelNames.forEach(modelName => {

        const result = results[modelName];

        if (!result || !result.class_probabilities) {
            throw new Error(`Missing probability results for ${modelName}.`);
        }

        votes[result.predicted_class]++;

        CLASS_NAMES.forEach(className => {
            averageProbabilities[className] +=
                Number(result.class_probabilities[className] || 0);
        });
    });

    // Calculate average probability for each class
    CLASS_NAMES.forEach(className => {
        averageProbabilities[className] =
            averageProbabilities[className] / modelNames.length;
    });

    // Find majority-voted class
    const highestVotes = Math.max(...Object.values(votes));

    const majorityClasses = CLASS_NAMES.filter(
        className => votes[className] === highestVotes
    );

    const majorityClass =
        majorityClasses.length === 1 ? majorityClasses[0] : null;

    // Find class with highest average probability
    const highestAverage = Math.max(
        ...Object.values(averageProbabilities)
    );

    const averageClasses = CLASS_NAMES.filter(
        className => averageProbabilities[className] === highestAverage
    );

    const averageClass =
        averageClasses.length === 1 ? averageClasses[0] : null;

    return {
        votes,
        averageProbabilities,
        majorityClass,
        majorityClasses,
        averageClass,
        averageClasses
    };
}

const CLASS_INFORMATION = {
    akiec: {
        name: "Actinic Keratoses / Intraepithelial Carcinoma",
        characteristics: "May appear as rough, dry, scaly or crusty patches on the skin.",
        factors: "Long-term exposure to ultraviolet (UV) radiation is a major associated risk factor."
    },
    bcc: {
        name: "Basal Cell Carcinoma",
        characteristics: "May appear as a pearly bump, shiny patch, or a sore that does not heal.",
        factors: "Long-term UV exposure, including sunlight, is a major risk factor."
    },
    bkl: {
        name: "Benign Keratosis-like Lesion",
        characteristics: "May appear as brown, tan or dark spots, which can be flat or raised.",
        factors: "Some types are associated with ageing and cumulative sun exposure."
    },
    df: {
        name: "Dermatofibroma",
        characteristics: "Usually appears as a small, firm, round skin bump, often brown or reddish.",
        factors: "Sometimes associated with minor skin injuries or insect bites. The exact cause is not always known."
    },
    mel: {
        name: "Melanoma",
        characteristics: "A suspicious mole or spot may show changes in size, shape, colour or appearance.",
        factors: "UV exposure, history of severe sunburn and genetic factors can increase risk."
    },
    nv: {
        name: "Melanocytic Nevus (Mole)",
        characteristics: "Usually appears as a brown, black or skin-coloured spot, which may be flat or raised.",
        factors: "Develops from clusters of pigment-producing cells. Genetic and environmental factors may influence its development."
    },
    vasc: {
        name: "Vascular Lesion",
        characteristics: "May appear as red, purple or bluish spots or patches involving skin blood vessels.",
        factors: "May be associated with blood vessel changes, congenital factors or ageing, depending on the lesion type."
    }
};



// 3. Display individual model predictions

function displayModelResults(results) {

    resultsContent.innerHTML = "";

    for (const [modelName, result] of Object.entries(results)) {

        const card = document.createElement("div");
        card.className = "model-result-card";

        const predictedCode = result.predicted_class.toLowerCase();
        const info = CLASS_INFORMATION[predictedCode];

        const heading = document.createElement("h4");
        heading.textContent = modelName;

        const label = document.createElement("p");
        label.className = "prediction-label";
        label.textContent = "Predicted class";

        const predictedClass = document.createElement("h3");
        predictedClass.textContent = predictedCode.toUpperCase();

        const confidence = document.createElement("p");
        confidence.textContent = `Confidence: ${result.confidence}%`;

        const bar = document.createElement("div");
        bar.className = "confidence-bar";

        const fill = document.createElement("div");
        fill.className = "confidence-fill";
        fill.style.width = `${Math.min(100, Math.max(0, result.confidence))}%`;

        bar.appendChild(fill);

        card.append(heading, label, predictedClass, confidence, bar);

        if (info) {
            const medicalInfo = document.createElement("div");
            medicalInfo.className = "medical-info";

            const diseaseName = document.createElement("h4");
            diseaseName.textContent = info.name;

            const characteristics = document.createElement("p");
            characteristics.textContent =
                `Possible characteristics: ${info.characteristics}`;

            const factors = document.createElement("p");
            factors.textContent =
                `Associated factors: ${info.factors}`;

            const characteristicsHeading = document.createElement("h5");
characteristicsHeading.textContent = "Possible Characteristics";

const factorsHeading = document.createElement("h5");
factorsHeading.textContent = "Associated Factors";

const disclaimer = document.createElement("p");
disclaimer.className = "medical-disclaimer";
disclaimer.textContent =
    "Educational information only. This AI prediction is not a medical diagnosis. Consult a qualified dermatologist for assessment.";

medicalInfo.append(
    diseaseName,
    characteristicsHeading,
    characteristics,
    factorsHeading,
    factors,
    disclaimer
);

card.appendChild(medicalInfo);
        }

        resultsContent.appendChild(card);
    }
}

// 4. Display automatic comparison

function displayComparison(comparison, results) {

    const {
        votes,
        averageProbabilities,
        majorityClass,
        majorityClasses,
        averageClass,
        averageClasses
    } = comparison;

    // Update Prediction Summary
    majorityPrediction.textContent = majorityClass
        ? majorityClass.toUpperCase()
        : "No majority";

    averagePrediction.textContent = averageClass
        ? `${averageClass.toUpperCase()} (${averageProbabilities[averageClass].toFixed(2)}%)`
        : "No single highest class";

    const highestVotes = Math.max(...Object.values(votes));

    modelAgreement.textContent = majorityClass
        ? `${highestVotes} out of 3 models agree`
        : "No majority agreement";

    // Existing automatic comparison
    let html = `
        <div class="automatic-comparison">
            <h3>Automatic Model Comparison</h3>
            <div class="combined-result-card">
                <h4>Majority Voting Result</h4>
    `;

    html += majorityClass
        ? `<h2>${majorityClass.toUpperCase()}</h2>
           <p>${votes[majorityClass]} out of 3 models agree.</p>`
        : `<h2>No Majority</h2>
           <p>Tie between: ${majorityClasses.map(c => c.toUpperCase()).join(", ")}</p>`;

    html += `<h4>Highest Average Probability</h4>`;

    html += averageClass
        ? `<h2>${averageClass.toUpperCase()}</h2>
           <p>Average probability: ${averageProbabilities[averageClass].toFixed(2)}%</p>`
        : `<p>Tie between: ${averageClasses.map(c => c.toUpperCase()).join(", ")}</p>`;

    html += `
            </div>
            <h3>Class-wise Average Probability</h3>
            <div class="probability-comparison">
    `;

    CLASS_NAMES.forEach(className => {
        const probability = averageProbabilities[className] || 0;

        html += `
            <div class="probability-row">
                <div class="probability-label">
                    <strong>${className.toUpperCase()}</strong>
                    <span>${probability.toFixed(2)}%</span>
                </div>
                <div class="confidence-bar">
                    <div class="confidence-fill"
                         style="width: ${Math.min(100, Math.max(0, probability))}%">
                    </div>
                </div>
                <small>${votes[className] || 0} model vote(s)</small>
            </div>
        `;
    });

    html += `
            </div>
        </div>
        <p class="disclaimer">
            These are experimental AI predictions, not a medical diagnosis.
            Model agreement does not establish medical correctness.
        </p>
    `;

    comparisonResults.innerHTML = html;

    // Draw graphical comparisons
    updatePredictionCharts(results, votes);
}


// Chart creation and updating

function updatePredictionCharts(results, votes) {

    Chart.register(ChartDataLabels);

    // Destroy previous charts
    Object.values(skindermoCharts).forEach(chart => {
        if (chart) chart.destroy();
    });

    const modelNames = ["ResNet50", "DenseNet121", "InceptionV3"];
    const modelColors = ["#3B82F6", "#16A34A", "#9333EA"];

    // 1. Class-wise Probability Comparison
    skindermoCharts.classProbability = new Chart(
        document.getElementById("classProbabilityChart"),
        {
            type: "bar",
            data: {
                labels: CLASS_NAMES.map(c => c.toUpperCase()),
                datasets: modelNames.map((name, index) => ({
                    label: name,
                    data: CLASS_NAMES.map(c =>
                        results[name].class_probabilities[c]
                    ),
                    backgroundColor: modelColors[index]
                }))
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100
                    }
                },
                plugins: {
                    datalabels: {
    color: "#1e293b",
    anchor: "end",
    align: "top",
    offset: 2,
    formatter: value => value.toFixed(1) + "%",
    font: {
        weight: "bold",
        size: 8
    },
    clamp: true
}
                }
            }
        }
    );

    // 2. Model Confidence Comparison
    skindermoCharts.modelConfidence = new Chart(
        document.getElementById("modelConfidenceChart"),
        {
            type: "bar",
            data: {
                labels: modelNames,
                datasets: [{
                    label: "Prediction Confidence (%)",
                    data: modelNames.map(name =>
                        results[name].confidence
                    ),
                    backgroundColor: modelColors
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100
                    }
                },
                plugins: {
                    datalabels: {
                        color: "#1e293b",
                        anchor: "end",
                        align: "top",
                        formatter: value => value + "%"
                    }
                }
            }
        }
    );

    // 3. Model Prediction Agreement
    skindermoCharts.modelAgreement = new Chart(
        document.getElementById("modelAgreementChart"),
        {
            type: "doughnut",
            data: {
                labels: CLASS_NAMES.map(c => c.toUpperCase()),
                datasets: [{
                    data: CLASS_NAMES.map(c => votes[c] || 0),
                    backgroundColor: [
                        "#F59E0B",
                        "#EF4444",
                        "#8B5CF6",
                        "#06B6D4",
                        "#EC4899",
                        "#16A34A",
                        "#64748B"
                    ]
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    datalabels: {
    color: "#ffffff",
    display: (context) =>
        context.dataset.data[context.dataIndex] > 0,
    formatter: value =>
        value === 1 ? "1 vote" : `${value} votes`,
    font: {
        weight: "bold",
        size: 11
    }
}
                }
            }
        }
    );

    // 4. Overall Model Performance
   
const performance = {
    "ResNet50": [69.6151, 62.87, 70.3012, 60.5496],
    "DenseNet121": [79.0682, 66.30, 74.2669, 63.2470],
    "InceptionV3": [75.0844, 61.78, 68.4199, 58.5413]
};


    skindermoCharts.modelPerformance = new Chart(
        document.getElementById("modelPerformanceChart"),
        {
            type: "bar",
            data: {
                labels: ["Accuracy", "Precision", "Recall", "F1-score"],
                datasets: modelNames.map((name, index) => ({
                    label: name,
                    data: performance[name],
                    backgroundColor: modelColors[index]
                }))
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100
                    }
                },
                plugins: {
                    
datalabels: {
    display: "auto",
    anchor: "end",
    align: "top",
    offset: 3,
    color: "#334155",
    formatter: value => value.toFixed(2) + "%",
    font: {
        weight: "bold",
        size: 9
    }
}

                }
            }
        }
    );
}


// 5. Send image to FastAPI and display results
analyzeBtn.addEventListener("click", async function () {

    if (!selectedImage) {
        statusMessage.textContent = "Please select an image first.";
        return;
    }

    const token = sessionStorage.getItem("access_token");

    if (!token) {
        statusMessage.textContent = "Please log in before analysing an image.";
        return;
    }

    const formData = new FormData();
    formData.append("file", selectedImage);

    statusMessage.textContent = "Analysing image. Please wait...";
    analyzeBtn.disabled = true;
    predictionResults.style.display = "none";

    try {

        const response = await fetch(`${API_URL}/predict`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`
            },
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Prediction failed.");
        }

        if (!data.results) {
            throw new Error("No model results received from the backend.");
        }

        // Display individual model predictions
        displayModelResults(data.results);

        // Automatically compare all three models
        const comparison = comparePredictions(data.results);

        // Display comparison summary and probabilities
        displayComparison(comparison, data.results);

        predictionResults.style.display = "block";

        statusMessage.textContent = "Analysis and model comparison completed successfully!";

    } catch (error) {

        statusMessage.textContent = "Error: " + error.message;

    } finally {

        analyzeBtn.disabled = false;
    }
});
