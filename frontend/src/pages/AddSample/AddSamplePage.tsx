import { useState } from "react";
import { Link } from "react-router-dom";
import backgroundImage from "../../assets/FluidVision Water Quality Dashboard.jpg";
import fluidVisionLogo from "../../assets/Logo.png";
import { predictWaterQuality, formatPredictionForDisplay, ApiClientError, type SHAPFeatureExplanation, createReading, type ReadingCreate } from "../../api/client";
import ShapPieChart from "../../components/ShapPieChart";
import ShapFeatureTable from "../../components/ShapFeatureTable";
import ShapExplanationSection from "../../components/ShapExplanationSection";
import "./AddSamplePage.css";

const parameters = [
  {
    name: "pH",
    label: "pH Level",
    description: "Acidity or alkalinity of water",
    min: 0.000001,
    max: 14,
    step: "any",
    placeholder: "Enter pH (0-14)",
  },
  {
    name: "residual_chlorine",
    label: "Residual Chlorine",
    description: "Remaining chlorine in water",
    min: 0,
    max: 10,
    step: "any",
    placeholder: "Enter chlorine value (0-10)",
  },
  {
    name: "TDS",
    label: "Total Dissolved Solids (TDS)",
    description: "Dissolved substances in water",
    min: 0,
    max: 5000,
    step: "any",
    placeholder: "Enter TDS value (0-5,000)",
  },
  {
    name: "dissolved_oxygen",
    label: "Dissolved Oxygen",
    description: "Oxygen present in water",
    min: 0,
    max: 20,
    step: "any",
    placeholder: "Enter oxygen value (0-20)",
  },
  {
    name: "turbidity",
    label: "Turbidity",
    description: "Cloudiness of water",
    min: 0,
    max: 1000,
    step: "any",
    placeholder: "Enter turbidity value (0-1000)",
  },
  {
    name: "EC",
    label: "Electrical Conductivity (EC)",
    description: "Water's ability to conduct electricity",
    min: 0,
    max: 10000,
    step: "any",
    placeholder: "Enter conductivity value (0-10,000)",
  },
  {
    name: "hardness",
    label: "Hardness",
    description: "Mineral content of water",
    min: 0,
    max: 2000,
    step: "any",
    placeholder: "Enter hardness value (0-2,000)",
  },
  {
    name: "chloride",
    label: "Chloride",
    description: "Chloride concentration in water",
    min: 0,
    max: 2000,
    step: "any",
    placeholder: "Enter chloride value (0-1,000)",
  },
];

type ParameterName =
  | "pH"
  | "residual_chlorine"
  | "TDS"
  | "dissolved_oxygen"
  | "turbidity"
  | "EC"
  | "hardness"
  | "chloride";

type DisplayResult = {
  predicted_quality?: string;
  model_name?: string;
  model_version?: string;
  class_probabilities?: Record<string, number>;
  disclaimer?: string;
  top_features?: Array<{ feature: string; shap_value: number }>;
  shap_explanation?: SHAPFeatureExplanation[];
};

function AddSamplePage() {
  const [sampleName, setSampleName] = useState("");
  const [values, setValues] = useState<Record<ParameterName, string>>({
    pH: "",
    residual_chlorine: "",
    TDS: "",
    dissolved_oxygen: "",
    turbidity: "",
    EC: "",
    hardness: "",
    chloride: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<DisplayResult | null>(null);

  const handleChange = (name: ParameterName, value: string) => {
    setValues((previous) => ({ ...previous, [name]: value }));
    setError("");
    setResult(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setResult(null);

    for (const parameter of parameters) {
      const value = values[parameter.name as ParameterName];

      if (value.trim() === "") {
        setError(`Please enter a value for ${parameter.label}.`);
        return;
      }

      const numericValue = Number(value);

      if (!Number.isFinite(numericValue)) {
        setError(`${parameter.label} must be a valid number.`);
        return;
      }

      if (numericValue < parameter.min) {
        setError(`${parameter.label} must be at least ${parameter.min}.`);
        return;
      }

      if (parameter.max !== undefined && numericValue > parameter.max) {
        setError(`${parameter.label} must not exceed ${parameter.max}.`);
        return;
      }
    }

    setLoading(true);

    try {
      const input = Object.fromEntries(
        Object.entries(values).map(([key, value]) => [key, Number(value)])
      ) as Record<ParameterName, number>;

      const data = await predictWaterQuality(input);
      const displayResult = formatPredictionForDisplay(data);
      setResult(displayResult);

      // Save the reading to the database for the authenticated user
      const readingCreate: ReadingCreate = {
        source: "manual",
        device_id: undefined,
        timestamp: new Date().toISOString(),
        config: "B",
        values: input,
      };
      try {
        await createReading(readingCreate);
      } catch {
        // Reading save failure should not block the prediction result display
      }
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(`${err.detail}. Check that the backend is running and the API is reachable.`);
      } else {
        setError(
          err instanceof Error
            ? `${err.message}. Check that the backend is running and the API is reachable.`
            : "Unable to connect to the prediction server."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      className="sample-page"
      style={{
        backgroundImage: `linear-gradient(135deg, rgba(4, 25, 35, 0.35), rgba(3, 28, 38, 0.52)), url(${backgroundImage})`,
      }}
    >
      <div className="sample-shell">
        <aside className="sample-sidebar">
          <Link to="/" className="sample-brand">
            <img src={fluidVisionLogo} alt="FluidVision" />
            <span>
              <strong>FluidVision</strong>
              <small>Water Quality Monitoring</small>
            </span>
          </Link>

          <div className="sample-nav-label">WORKSPACE</div>

          <nav className="sample-nav" aria-label="Main navigation">
            <Link to="/dashboard" className="sample-nav-item">
              <span>⌂</span> Dashboard
            </Link>

            <Link
              to="/add-sample"
              className="sample-nav-item active"
              aria-current="page"
            >
              <span>＋</span> Add Sample
            </Link>

            <button
              type="button"
              className="sample-nav-item"
              onClick={() => alert("Prediction History will be added later.")}
            >
              <span>▤</span> Prediction History
            </button>

            <button
              type="button"
              className="sample-nav-item"
              onClick={() => alert("Reports will be added later.")}
            >
              <span>▧</span> Reports
            </button>
          </nav>

          <div className="sample-sidebar-footer">
            <span className="sample-status-dot" />
            <span>
              <strong>Prediction System</strong>
              
            </span>
          </div>
        </aside>

        <section className="sample-main">
          <header className="sample-topbar">
            <Link to="/dashboard" className="sample-back-link">
              <span>←</span> Back to Dashboard
            </Link>
            <span className="sample-topbar-tag">
              <span /> NEW ANALYSIS
            </span>
          </header>

          <div className="sample-heading">
            <p className="sample-eyebrow">WATER QUALITY LABORATORY</p>
            <h1>Add New <span>Water Sample</span></h1>
            <p>
              Enter the measured parameters below to analyse your
              water sample and request an AI prediction.
            </p>
          </div>

          <form className="sample-form" onSubmit={handleSubmit}>
            <section className="sample-form-panel">
              <div className="sample-panel-heading">
                <div className="sample-panel-symbol">⌁</div>
                <div>
                  <h2>Sample Information</h2>
                  <p>Give your sample a name for easy identification.</p>
                </div>
              </div>

              <label className="sample-name-label" htmlFor="sampleName">
                Sample Name <span>(optional)</span>
              </label>
              <input
                id="sampleName"
                className="sample-name-input"
                type="text"
                value={sampleName}
                onChange={(event) => setSampleName(event.target.value)}
                placeholder="e.g. River Water Sample 01"
                maxLength={100}
              />
            </section>

            <section className="sample-form-panel">
              <div className="sample-panel-heading">
                <div className="sample-panel-symbol">⚗</div>
                <div>
                  <h2>Water Quality Parameters</h2>
                  <p>
                    Enter all eight readings from your water sample.
                  </p>
                </div>
                <span className="sample-required-badge">
                  8 REQUIRED
                </span>
              </div>

              <div className="sample-parameter-grid">
                {parameters.map((parameter, index) => (
                  <div className="sample-field" key={parameter.name}>
                    <label htmlFor={`parameter-${parameter.name}`}>
                      <span className="sample-field-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {parameter.label}
                      <span className="sample-required">*</span>
                    </label>

                    <input
                      id={`parameter-${parameter.name}`}
                      type="number"
                      inputMode="decimal"
                      required
                      min={parameter.min}
                      max={parameter.max}
                      step={parameter.step}
                      value={values[parameter.name as ParameterName]}
                      onChange={(event) =>
                        handleChange(
                          parameter.name as ParameterName,
                          event.target.value
                        )
                      }
                      placeholder={parameter.placeholder}
                    />

                    <small>{parameter.description}</small>
                  </div>
                ))}
              </div>

              <div className="sample-info-note">
                <span>ⓘ</span>
                <p>
                  Use the same measurement units and parameter order
                  expected by your trained ML model. The accepted units
                  should be confirmed with your backend/model team.
                </p>
              </div>
            </section>

            {error && (
              <div className="sample-error" role="alert">
                <span>!</span>
                <p>{error}</p>
              </div>
            )}

            {result && (
              <div className="sample-result-reveal">
                <div className="sample-result-reveal-inner">
                  <section className="sample-result" aria-live="polite">
                <div className="sample-result-icon">✓</div>
                <div className="sample-result-content">
                  <p className="sample-eyebrow">PREDICTION RESPONSE</p>
                  <h2 className={`sample-quality-${result.predicted_quality?.toLowerCase() || ""}`}>
                    {result.predicted_quality || "Prediction received"}
                  </h2>

                  {result.class_probabilities && (
                    <div className="sample-probabilities">
                      {Object.entries(result.class_probabilities).map(
                        ([label, probability]) => (
                      <div
                        key={label}
                        className={`sample-probability-${label.toLowerCase().replace(/\s+/g, "-")}`}
                      >
                        <span>{label}</span>
                        <strong>
                          {`${(probability * 100).toFixed(1)}%`}
                        </strong>
                      </div>
                        )
                      )}
                    </div>
                  )}
                  {result.top_features && result.top_features.length > 0 && (
                    <div className="sample-top-features">
                      <h4>Key Factors (SHAP)</h4>
                      {result.top_features.map((f, i) => (
                        <div key={i} className="sample-feature-item">
                          <span className="sample-feature-name">{f.feature}</span>
                          <span className={`sample-feature-value ${f.shap_value >= 0 ? "positive" : "negative"}`}>
                            {f.shap_value >= 0 ? "+" : ""}{f.shap_value.toFixed(4)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {result.shap_explanation && result.shap_explanation.length > 0 && (
                    <div className="sample-shap-panel">
                      <ShapPieChart
                        explanation={result.shap_explanation}
                        predictedClass={result.predicted_quality || "Unknown"}
                      />
                      <ShapFeatureTable
                        explanation={result.shap_explanation}
                        predictedClass={result.predicted_quality || "Unknown"}
                      />
                      <ShapExplanationSection
                        explanation={result.shap_explanation}
                        predictedClass={result.predicted_quality || "Unknown"}
                      />
                    </div>
                  )}

                  {result.disclaimer && (
                    <p className="sample-disclaimer">
                      {result.disclaimer}
                    </p>
                  )}
                </div>
                </section>
              </div>
            </div>
          )}

            <div className="sample-form-actions">
              <Link to="/dashboard" className="sample-cancel-button">
                Cancel
              </Link>

              <button
                type="submit"
                className="sample-submit-button"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="sample-spinner" />
                    Analysing Sample...
                  </>
                ) : (
                  <>
                    <span>✧</span>
                    Predict Water Quality
                    <span>→</span>
                  </>
                )}
              </button>
            </div>

            <p className="sample-form-footnote">
            
            </p>
          </form>

          <footer className="sample-footer">
            FLUIDVISION <span>·</span> AI WATER QUALITY MONITORING
          </footer>
        </section>
      </div>
    </main>
  );
}

export default AddSamplePage;