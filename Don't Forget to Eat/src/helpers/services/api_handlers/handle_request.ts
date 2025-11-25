import type { FoodSearchItem, FoodDetails } from "../usda_fdc";

class FDCError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public remainingRequests?: number
  ) {
    super(message);
    this.name = "FDCError";
  }
}

import {
  getSearchUrl,
  getFoodSearchUrl,
  getFoodDetailsUrl,
} from "./key_handler";

import { enrichWithEnergy } from "./energy_convertor";

// Rate limit tracking
let remainingRequests = 1000; // Default hourly limit
let rateLimitReset = Date.now() + 3600000; // 1 hour from now

/**
 * Update rate limit info from API response headers
 * checks If the API provides a reset timestamp, use it
 * returns remainingRequests and rateLimitReset
 */
function updateRateLimits(headers: Headers) {
  const limit = headers.get("X-RateLimit-Limit");
  const remaining = headers.get("X-RateLimit-Remaining");
  const reset = headers.get("X-RateLimit-Reset");
  if (remaining) remainingRequests = parseInt(remaining, 10);
  if (limit) {
    const limitVal = parseInt(limit, 10);
    if (!isNaN(limitVal))
      remainingRequests = Math.min(remainingRequests, limitVal);
  }

  if (reset) {
    const resetVal = parseInt(reset, 10);
    if (!isNaN(resetVal)) rateLimitReset = resetVal * 1000;
  }
}
// Return the remaining API request budget for the hour
function getRemainingRequests(): number {
  return remainingRequests;
}


function clearDetailsCache(): void {
  detailsCache.clear();
  pendingDetailsFetches.clear();
}




// Make an API request with rate-limit handling and error processing
async function makeRequest<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  if (remainingRequests <= 0 && Date.now() < rateLimitReset) {
    throw new FDCError(
      "Rate limit exceeded. Please try again later.",
      429,
      remainingRequests
    );
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...options.headers,
      },
      mode: "cors",
    });

    updateRateLimits(response.headers);

    if (!response.ok) {
      let errorMessage = `HTTP error ${response.status}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.error?.message || errorMessage;
      } catch {}

      throw new FDCError(errorMessage, response.status, remainingRequests);
    }

    return await response.json();
  } catch (error) {
    if (error instanceof FDCError) {
      throw error;
    }
    throw new FDCError(
      error instanceof Error ? error.message : "Network request failed",
      undefined,
      remainingRequests
    );
  }
}

// Fetch detailed food information for a given FDC ID
async function getFoodDetails(fdcId: number): Promise<FoodDetails> {
  const url = getFoodDetailsUrl(`/${fdcId}`); 
  return await makeRequest<FoodDetails>(url);
}




// Search the USDA FDC API for foods matching a query
export async function processFoodSearch(
  query: string,
  pageSize: number = 20,
  pageNumber: number = 1,
  dataType?: string[]
): Promise<FoodSearchItem[]> {
  // Create request body for POST request
  const requestBody = {
    query: query,
    pageSize,
    pageNumber,
    ...(dataType?.length ? { dataType } : {}),
  };

  const url = getSearchUrl();

  // Use POST method as recommended by the API 
  const options: RequestInit = {
    method: "POST",
    body: JSON.stringify(requestBody),
  };
  try {
    const data = await makeRequest<{ foods: FoodSearchItem[] }>(url, options);
    if (__DEV__) {
      if (data?.foods?.length) {
        console.log("[FDC search] first result", data.foods[0]);
      } else {
        console.log("[FDC search] empty result set for query:", query);
      }
    }
    return (data.foods || []).map(enrichWithEnergy);
  } catch (err) {
    if (__DEV__)
      console.warn("[FDC search] POST failed, attempting GET fallback", err);
    const getParams = new URLSearchParams({
      api_key: 'temp',
      query,
      pageSize: String(pageSize),
      pageNumber: String(pageNumber),
    });
    if (dataType?.length) getParams.append("dataType", dataType.join(","));
    const getUrl = getFoodSearchUrl(getParams);
    const data = await makeRequest<{ foods: FoodSearchItem[] }>(getUrl);
    return (data.foods || []).map(enrichWithEnergy);
  }
}




// Cache for food details to minimize API calls and dedupe concurrent fetches
// Return cached food details or fetch and cache them
const detailsCache = new Map<
  number,
  { details: FoodDetails; timestamp: number }
  >();
const pendingDetailsFetches = new Map<number, Promise<FoodDetails>>();
const CACHE_TTL = 1000 * 60 * 60; // 1 hour

export async function getCachedFoodDetails(
  fdcId: number
): Promise<FoodDetails> {
  const now = Date.now();
  const cached = detailsCache.get(fdcId);

  // Return cached value when fresh
  if (cached && now - cached.timestamp < CACHE_TTL) {
    return cached.details;
  }

  // If a fetch for this id is already in-flight, await it to avoid duplicate requests
  const pending = pendingDetailsFetches.get(fdcId);
  if (pending) return await pending;

  // Otherwise start a fetch, store the promise, and cache the result
  const fetchPromise = (async () => {
    const details = await getFoodDetails(fdcId);
    detailsCache.set(fdcId, { details, timestamp: Date.now() });
    return details;
  })();

  pendingDetailsFetches.set(fdcId, fetchPromise);
  try {
    return await fetchPromise;
  } finally {
    pendingDetailsFetches.delete(fdcId);
  }
}



