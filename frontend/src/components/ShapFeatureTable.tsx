import type { SHAPFeatureExplanation } from "../api/client";
import "./ShapFeatureTable.css";
// High-contrast, vibrant color palette for each feature.
// Consistent across the donut chart and feature table.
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

interface ShapFeatureTableProps {
  explanation: SHAPFeatureExplanation[];
  predictedClass: string;
}

export function ShapFeatureTable({
  explanation,
  predictedClass,
}: ShapFeatureTableProps) {
  if (!explanation || explanation.length === 0) {
    return null;
  }

  // Sort by absolute contribution descending (most influential first)
  const sorted = [...explanation].sort(
    (a, b) => Math.abs(b.shap_value) - Math.abs(a.shap_value),
  );

  return (
    <section className="shap-feature-table-section">
      <div className="shap-table-header">
        <h3 className="shap-table-title">
          Feature Contribution Details
        </h3>
        <p className="shap-table-subtitle">
          Detailed feature values and their contribution to the{" "}
          <strong className="shap-table-predicted">{predictedClass}</strong>{" "}
          prediction.
        </p>
      </div>

      <div className="shap-table-scroll">
        <table className="shap-feature-table">
        <thead>
          <tr>
            <th className="shap-th-rank">#</th>
            <th className="shap-th-color">Color</th>
            <th className="shap-th-feature">Parameter</th>
            <th className="shap-th-input">Input Value</th>
            <th className="shap-th-contribution">Contribution (%)</th>
            <th className="shap-th-shap">SHAP Value</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((item, index) => {
            const towards = item.moves_towards_class;
            const sign = item.shap_value >= 0 ? "+" : "";
            const color = getFeatureColor(item.feature);
            return (
              <tr
                key={item.feature}
                className={`shap-table-row ${towards ? "positive" : "negative"}`}
              >
                <td className="shap-td-rank">
                  <span className="shap-rank-badge">{index + 1}</span>
                </td>
                <td className="shap-td-color">
                  <span
                    className="shap-color-indicator"
                    style={{ backgroundColor: color }}
                  />
                </td>
                <td className="shap-td-feature">{item.feature}</td>
                <td className="shap-td-input">{item.input_value}</td>
                <td className="shap-td-contribution">
                  {item.contribution_percentage.toFixed(1)}%
                </td>
                <td className="shap-td-shap">
                  <span className={`shap-shap-value ${towards ? "positive" : "negative"}`}>
                    {sign}{item.shap_value.toFixed(4)}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      </div>

      <p className="shap-table-note">
        <span>ℹ</span>
        Contribution percentage is calculated from the absolute SHAP values.
        Positive SHAP values increase the likelihood of the{" "}
        <strong>{predictedClass}</strong> prediction; negative values decrease
        it. SHAP indicates association, not causation.
      </p>
    </section>
  );
}

export default ShapFeatureTable;
