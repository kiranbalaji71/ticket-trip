import axios, { type AxiosRequestConfig } from "axios";

import type {
  AdventureDetail,
  AdventuresResponse,
  City,
  Reservation,
} from "@/types/ticket-trip";

const API_URL = "/api";

const STALE_TIME = 30_000;

const http = axios.create({
  baseURL: API_URL,
});

interface CacheEntry<T> {
  data: T;
  updatedAt: number;
}

const cache = new Map<string, CacheEntry<unknown>>();
const inFlight = new Map<string, Promise<unknown>>();

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string } | undefined;

    return data?.message || error.message || "Request failed";
  }

  return error instanceof Error ? error.message : "Request failed";
}

async function get<T>(
  url: string,
  config?: AxiosRequestConfig,
): Promise<T> {
  try {
    const { data } = await http.get<T>(url, config);

    return data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
}

function revalidate<T>(key: string, request: () => Promise<T>): Promise<T> {
  const pending = inFlight.get(key) as Promise<T> | undefined;

  if (pending) {
    return pending;
  }

  const promise = request()
    .then((data) => {
      cache.set(key, { data, updatedAt: Date.now() });

      return data;
    })
    .finally(() => {
      inFlight.delete(key);
    });

  inFlight.set(key, promise);

  return promise;
}

async function swr<T>(key: string, request: () => Promise<T>): Promise<T> {
  const entry = cache.get(key) as CacheEntry<T> | undefined;

  if (!entry) {
    return revalidate(key, request);
  }

  if (Date.now() - entry.updatedAt > STALE_TIME) {
    void revalidate(key, request).catch(() => {});
  }

  return entry.data;
}

function invalidate(prefix: string) {
  for (const key of cache.keys()) {
    if (key.startsWith(prefix)) {
      cache.delete(key);
    }
  }
}

export async function fetchCities(): Promise<City[]> {
  return swr("cities", () => get<City[]>("/cities"));
}

export async function fetchAdventures(
  city: string,
  category?: string,
  duration?: string,
): Promise<AdventuresResponse> {
  const params = new URLSearchParams();

  params.set("city", city);

  if (category && category !== "all") {
    params.set("category", category);
  }

  if (duration && duration !== "all") {
    params.set("duration", duration);
  }

  const query = params.toString();

  return swr(`adventures?${query}`, () =>
    get<AdventuresResponse>(`/adventures?${query}`),
  );
}

export async function fetchAdventure(id: string): Promise<AdventureDetail> {
  return swr(`adventure:${id}`, () =>
    get<AdventureDetail>(`/adventures/detail?adventure=${id}`),
  );
}

export async function fetchReservations(): Promise<Reservation[]> {
  return swr("reservations", () => get<Reservation[]>("/reservations"));
}

export async function createReservation(data: {
  name: string;
  date: string;
  person: number;
  adventure: string;
}) {
  try {
    const response = await http.post<{ success: boolean }>(
      "/reservations/new",
      data,
    );

    invalidate("reservations");
    invalidate("adventure:");
    invalidate("adventures?");

    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
}
