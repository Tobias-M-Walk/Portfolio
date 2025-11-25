import Constants from "expo-constants";

const expoExtra =
  (Constants as any).expoConfig?.extra ?? (Constants as any).manifest?.extra;

const API_KEY = expoExtra?.USDA_FDC_API_KEY || "DEMO_KEY";
const API_BASE = "https://api.nal.usda.gov/fdc/v1";

export function getSearchUrl(): string {
  return `${API_BASE}/foods/search?api_key=${encodeURIComponent(API_KEY)}`;
}

export const getFoodSearchUrl = (params: URLSearchParams): string => {

  params.append("api_key", API_KEY);
  return `${API_BASE}/foods/search?${params.toString()}`;
};
export const getFoodDetailsUrl = (path: string): string => {
  const params = new URLSearchParams({ api_key: API_KEY });
  return `${API_BASE}/food${path}?${params.toString()}`;
};
