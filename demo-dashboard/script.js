const API_URL = "http://127.0.0.1:8000/predict";

const form = document.getElementById("prediction-form");
const button = document.getElementById("predict-button");
const status = document.getElementById("status");
const result = document.getElementById("result");

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const values = new FormData(form);
  const payload = {
    pH: Number(values.get("pH")),
    residual_chlorine: Number(values.get("residual_chlorine")),
    TDS: Number(values.get("TDS")),
    dissolved_oxygen: Number(values.get("dissolved_oxygen")),
    turbidity: Number(values.get("turbidity")),
    EC: Number(values.get("EC")),
    hardness: Number(values.get("hardness")),
    chloride: Number(values.get("chloride")),
  };

  if (
    !Object.values(payload).every(Number.isFinite) ||
    payload.pH <= 0 ||
    payload.pH > 14 ||
    Object.entries(payload).some(([key, value]) => key !== "pH" && value < 0)
  ) {
    status.textContent = "Please enter valid values for all eight parameters.";
    return;
  }

  button.disabled = true;
  button.textContent = "Analyzing sample...";
  status.textContent = "Requesting prediction from the ML backend...";
  status.style.color = "#71848b";
  result.hidden = true;

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || `HTTP ${response.status}`);
    }

    document.getElementById("quality").textContent = data.predicted_quality;
    document.getElementById("model-info").textContent =
      `${data.model_name} · Version ${data.model_version}`;

    const container = document.getElementById("probabilities");
    container.replaceChildren();

    if (data.class_probabilities) {
      for (const [label, probability] of Object.entries(
        data.class_probabilities,
      )) {
        const value = Math.max(0, Math.min(1, Number(probability)));
        const item = document.createElement("div");
        item.className = "probability";

        const heading = document.createElement("div");
        heading.className = "probability-heading";

        const name = document.createElement("span");
        name.textContent = label;

        const percentage = document.createElement("span");
        percentage.textContent = `${(value * 100).toFixed(2)}%`;

        heading.append(name, percentage);

        const track = document.createElement("div");
        track.className = "track";

        const fill = document.createElement("div");
        fill.className = "fill";
        fill.style.width = `${value * 100}%`;

        track.append(fill);
        item.append(heading, track);
        container.append(item);
      }
    } else {
      container.textContent = "Class probabilities are unavailable.";
    }

    document.getElementById("disclaimer").textContent =
      data.disclaimer || "This prediction is not a laboratory certification.";

    result.hidden = false;
    status.textContent = "Prediction received successfully.";
    status.style.color = "#137e79";
  } catch (error) {
    status.textContent = `Prediction failed: ${error.message}. Check that the backend is running.`;
    status.style.color = "#a13c3c";
  } finally {
    button.disabled = false;
    button.innerHTML = "Predict Water Quality <span>→</span>";
  }
});
