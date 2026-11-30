import type { SHAPFeatureExplanation } from "../api/client";
import "./ShapExplanationSection.css";
// High-contrast, vibrant color palette for each feature.
// Consistent across the donut chart and feature tables.
const FEATURE_COLORS: Record<string, string> = {
  EC: "#38BDF8",
  Hardness: "#A78BFA",
  Turbidity: "#F59E0B",
  Chloride: "#34D399",
  "Residual Chlorine": "#F472B6",
  TDS: "#FBBF24",
  pH: "#818CF8",
  "Dissolved Oxygen": "#FB7185",
};

const getFeatureColor = (feature: string): string => {
  return FEATURE_COLORS[feature] || "#94a3b8";
};

interface ShapExplanationSectionProps {
  explanation: SHAPFeatureExplanation[];
  predictedClass: string;
}

export function ShapExplanationSection({
  explanation,
  predictedClass,
}: ShapExplanationSectionProps) {
  if (!explanation || explanation.length === 0) {
    return null;
  }

  // Sort by absolute contribution descending
  const sorted = [...explanation].sort(
    (a, b) => Math.abs(b.shap_value) - Math.abs(a.shap_value),
  );

  return (
    <section className="shap-explanation-section">
      <div className="shap-explanation-header">
        <h3 className="shap-explanation-title">
          Why did the model make this prediction?
        </h3>
        <p className="shap-explanation-subtitle">
          The parameters below influenced the{" "}
          <strong className="shap-predicted-class">{predictedClass}</strong>{" "}
          prediction, ranked by the strength of their contribution.
        </p>
      </div>

      <div className="shap-explanation-scroll">
        <table className="shap-explanation-table">
        <thead>
          <tr>
            <th className="shap-th-rank">#</th>
            <th className="shap-th-parameter">Parameter</th>
            <th className="shap-th-input">Input Value</th>
            <th className="shap-th-shap">SHAP Value</th>
            <th className="shap-th-contribution">Contribution (%)</th>
            <th className="shap-th-direction">Influence Direction</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((item, index) => {
            const towards = item.moves_towards_class;
            const sign = item.shap_value >= 0 ? "+" : "";
            const pct = item.contribution_percentage.toFixed(1);
            const color = getFeatureColor(item.feature);
            return (
              <tr
                key={item.feature}
                className={`shap-explanation-row ${towards ? "positive" : "negative"}`}
              >
                <td className="shap-td-rank">
                <span className="shap-rank-badge">
                  {index + 1}
                </span>
                </td>
                <td className="shap-td-parameter">
                <span
                  className="shap-feature-marker"
                  style={{ backgroundColor: color }}
                />
                  {item.feature}
                </td>
                <td className="shap-td-input">{item.input_value}</td>
                <td className="shap-td-shap">
                  <span className={`shap-td-shap-value ${towards ? "positive" : "negative"}`}>
                    {sign}{item.shap_value.toFixed(4)}
                  </span>
                </td>
                <td className="shap-td-contribution">{pct}%</td>
                <td className="shap-td-direction">
                  <span className={`shap-direction-badge ${towards ? "towards" : "away"}`}>
                    {towards ? "↗ Towards" : "↘ Away from"} {predictedClass}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      </div>

      <p className="shap-explanation-note">
        <span>ℹ</span>
        SHAP values show the strength and direction of each parameter&apos;s
        contribution to the model output. They indicate association, not
        causation. The prediction is not a substitute for laboratory testing.
      </p>
    </section>
  );
}

export default ShapExplanationSection;
