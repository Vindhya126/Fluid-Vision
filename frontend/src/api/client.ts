// API Client for Fluid Vision Backend
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export interface WaterQualityInput {
  pH: number;
  residual_chlorine: number;
  TDS: number;
  dissolved_oxygen: number;
  turbidity: number;
  EC: number;
  hardness: number;
  chloride: number;
}

export interface SHAPFeature {
  feature: string;
  shap_value: number;
}

export interface SHAPFeatureExplanation {
  feature: string;
  input_value: number;
  shap_value: number;
  contribution_percentage: number;
  contribution_direction: "positive" | "negative";
  moves_towards_class: boolean;
}

export interface PredictionResponse {
  quality_class: string;
  probabilities: Record<string, number>;
  top_features: SHAPFeature[];
  config: string;
  model_version: string;
  shap_explanation: SHAPFeatureExplanation[];
}

export interface ReadingCreate {
  source: "manual" | "sensor";
  device_id?: string;
  timestamp: string;
  config: "A" | "B" | "C";
  values: WaterQualityInput;
}

export interface ReadingResponse {
  reading_id: string;
  source: string;
  device_id?: string;
  timestamp: string;
  config: string;
  values: WaterQualityInput;
}

export interface ReadingListResponse {
  readings: ReadingResponse[];
  total: number;
  limit: number;
  offset: number;
}

export interface HealthResponse {
  status: string;
}

export interface ApiErrorResponse {
  detail: string;
}

export class ApiClientError extends Error {
  constructor(public status: number, public detail: string) {
    super(detail);
    this.name = "ApiClientError";
    Object.setPrototypeOf(this, ApiClientError.prototype);
  }
}

// Get the stored auth token
export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("fluidvision_token");
}

// Set the auth token
export function setAuthToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) {
    localStorage.setItem("fluidvision_token", token);
  } else {
    localStorage.removeItem("fluidvision_token");
  }
}

function extractErrorMessage(data: unknown): string {
  if (typeof data === "string") return data;
  if (Array.isArray(data)) {
    return data
      .map((item) => {
        if (typeof item === "string") return item;
        if (item && typeof item === "object" && "msg" in item)
          return String((item as { msg?: string }).msg);
        return String(item);
      })
      .join("; ");
  }
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    if (typeof obj.detail === "string") return obj.detail;
    if (typeof obj.message === "string") return obj.message;
    if (typeof obj.msg === "string") return obj.msg;
    return JSON.stringify(obj);
  }
  return "An unknown error occurred.";
}

async function handleResponse<T>(response: Response): Promise<T> {
  const data = await response.json();
  if (!response.ok) {
    throw new ApiClientError(response.status, extractErrorMessage(data.detail ?? data));
  }
  return data as T;
}

function getAuthHeaders(): HeadersInit {
  const token = getAuthToken();
  const headers: HeadersInit = { "Content-Type": "application/json" };
  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

export async function checkHealth(): Promise<HealthResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v1/health`);
  return handleResponse(response);
}

export async function predictWaterQuality(input: WaterQualityInput): Promise<PredictionResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v1/predict`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(input),
  });
  return handleResponse(response);
}

export async function createReading(reading: ReadingCreate): Promise<ReadingResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v1/readings`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(reading),
  });
  return handleResponse(response);
}

export async function getReadings(params?: {
  limit?: number;
  offset?: number;
  source?: "manual" | "sensor";
  device_id?: string;
  config?: "A" | "B" | "C";
}): Promise<ReadingListResponse> {
  const searchParams = new URLSearchParams();
  if (params?.limit) searchParams.set("limit", params.limit.toString());
  if (params?.offset) searchParams.set("offset", params.offset.toString());
  if (params?.source) searchParams.set("source", params.source);
  if (params?.device_id) searchParams.set("device_id", params.device_id);
  if (params?.config) searchParams.set("config", params.config);

  const response = await fetch(`${API_BASE_URL}/api/v1/readings?${searchParams}`, {
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
}

// Helper to convert frontend format to backend format
export function formatPredictionForDisplay(prediction: PredictionResponse) {
  return {
    predicted_quality: prediction.quality_class,
    model_name: "Hist Gradient Boosting", // From model metadata
    model_version: prediction.model_version,
    class_probabilities: prediction.probabilities,
    disclaimer: "This is an ML prediction based on training data, not a laboratory certification.",
    top_features: prediction.top_features,
    shap_explanation: prediction.shap_explanation,
  };
}

export default {
  checkHealth,
  predictWaterQuality,
  createReading,
  getReadings,
  getAuthToken,
  setAuthToken,
};