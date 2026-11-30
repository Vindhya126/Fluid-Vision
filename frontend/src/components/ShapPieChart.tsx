

import {
  PieChart,
  Pie,
  Tooltip,
  Sector,
  Cell,
  ResponsiveContainer,
} from "recharts";
import type { SHAPFeatureExplanation } from "../api/client";
import "./ShapPieChart.css";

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

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const renderFeatureLabel = (props: any) => {
  const {
    x,
    y,
    textAnchor,
    payload,
    percent,
  } = props;

  if (typeof x !== "number" || typeof y !== "number") {
    return null;
  }

  const color = getFeatureColor(payload.feature);
  const isRight = textAnchor === "start";
  const textX = x + (isRight ? 13 : -13);

  return (
    <g>
      <circle
        cx={x}
        cy={y}
        r={5}
        fill={color}
        stroke="#eafcff"
        strokeWidth={1}
      />

      <text
        x={textX}
        y={y - 7}
        textAnchor={textAnchor}
        fill="#f2fcff"
        fontSize={13}
        fontWeight={800}
      >
        {payload.feature}
      </text>

      <text
        x={textX}
        y={y + 15}
        textAnchor={textAnchor}
        fill={color}
        fontSize={13}
        fontWeight={800}
      >
        {(percent * 100).toFixed(1)}%
      </text>
    </g>
  );
};


interface TooltipPayloadItem {
  payload: SHAPFeatureExplanation;
}

function TooltipContent({
  active,
  payload,
  predictedClass,
  coordinate,
}: {
  active: boolean;
  payload: readonly TooltipPayloadItem[];
  predictedClass: string;
  coordinate?: { x: number; y: number };
  viewBox?: { x: number; y: number; width: number; height: number };
}) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const data = payload[0].payload;
  const sign = data.shap_value >= 0 ? "+" : "";
  const directionLabel =
    data.contribution_direction === "positive" ? "towards" : "away from";

  // Find which side of the donut is being hovered.
let tooltipDirection = "right";

if (coordinate) {
  const centerX = 425; // Chart center X
  const centerY = 280; // Chart center Y

  const dx = coordinate.x - centerX;
  const dy = coordinate.y - centerY;

  if (Math.abs(dx) >= Math.abs(dy)) {
    tooltipDirection = dx >= 0 ? "right" : "left";
  } else {
    tooltipDirection = dy >= 0 ? "bottom" : "top";
  }
}

  return (
    <div
          className={`shap-tooltip shap-tooltip-${tooltipDirection}`}
          style={{
            transformOrigin:
              tooltipDirection === "right"
                ? "0% 50%"
                : tooltipDirection === "left"
                ? "100% 50%"
                : tooltipDirection === "top"
                ? "50% 100%"
                : "50% 0%",
          }}
        >
      <div className="shap-tooltip-name">{data.feature}</div>

      <div className="shap-tooltip-row">
        <span className="shap-tooltip-label">Input value:</span>
        <span>{data.input_value}</span>
      </div>

      <div className="shap-tooltip-row">
        <span className="shap-tooltip-label">SHAP value:</span>
          <span className={`shap-tooltip-shap ${data.shap_value >= 0 ? "positive" : "negative"}`}>
            {sign}{data.shap_value.toFixed(4)}
          </span>
      </div>

      <div className="shap-tooltip-row">
        <span className="shap-tooltip-label">Contribution:</span>
        <span>{data.contribution_percentage.toFixed(1)}%</span>
      </div>

      <div className="shap-tooltip-row">
        <span className="shap-tooltip-label">Direction:</span>
        <span>
          Moves {directionLabel} the {predictedClass} class
        </span>
      </div>
    </div>
  );
}

interface ShapPieChartProps {
  explanation: SHAPFeatureExplanation[];
  predictedClass: string;
}

export function ShapPieChart({
  explanation,
  predictedClass,
}: ShapPieChartProps) {
  if (!explanation || explanation.length === 0) {
    return null;
  }

  const totalPercentage = explanation.reduce(
    (sum, item) => sum + item.contribution_percentage,
    0,
  );


  return (
    <section className="shap-pie-chart-section">
      <div className="shap-chart-header">
        <h2 className="shap-chart-title">Prediction Impact Overview</h2>
        <p className="shap-chart-subtitle">
          Feature contributions to the{" "}
          <strong className="shap-chart-predicted">{predictedClass}</strong>{" "}
          prediction
        </p>
      </div>

      <div className="shap-chart-panel">
        <div className="shap-pie-visual">
          <div className="shap-pie-chart-wrap">
            <ResponsiveContainer width="100%" height={560}>
              <PieChart>
                
<Pie
  data={explanation}
  dataKey="contribution_percentage"
  nameKey="feature"
  cx="50%"
  cy="50%"
  innerRadius={125}
  outerRadius={195}
  paddingAngle={2}
  fill="#888"
  label={renderFeatureLabel}
  labelLine={true}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
  activeShape={(props: any) => {
    const {
      cx,
      cy,
      innerRadius,
      outerRadius,
      startAngle,
      endAngle,
      fill,
    } = props;

    return (
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + 9}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        stroke="#082a36"
        strokeWidth={2}
      />
    );
  }}
>
  {explanation.map((entry) => (
    <Cell
      key={entry.feature}
      fill={getFeatureColor(entry.feature)}
      stroke="#082a36"
      strokeWidth={2}
    />
  ))}
</Pie>

                <Tooltip
                  allowEscapeViewBox={{ x: true, y: true }}
                  content={({ active, payload, coordinate, }) => (
                    <TooltipContent
                      active={!!active}
                      payload={payload as readonly TooltipPayloadItem[]}
                      predictedClass={predictedClass}
                      coordinate={coordinate}
                      
                    />
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        <div className="shap-center-label">
          <div className="shap-center-value">{predictedClass}</div>
          <div className="shap-center-percentage">
            {totalPercentage.toFixed(0)}%
          </div>
          <div className="shap-center-caption">Total Contribution</div>
        </div>
        </div>
      </div>
    </section>
  );
}

export default ShapPieChart;
