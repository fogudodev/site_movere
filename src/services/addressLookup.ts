import type { AddressSuggestion, GeocodingPrecision } from "../types/proPromotional";

type MapboxContextItem = {
  id?: string;
  text?: string;
  short_code?: string;
};

type MapboxFeature = {
  id: string;
  place_name?: string;
  text?: string;
  address?: string;
  center?: [number, number];
  place_type?: string[];
  context?: MapboxContextItem[];
};

type MapboxResponse = {
  features?: MapboxFeature[];
};

type ViaCepResponse = {
  cep?: string;
  logradouro?: string;
  bairro?: string;
  localidade?: string;
  uf?: string;
  erro?: boolean;
};

function onlyDigits(value: string) {
  return value.replace(/\D/g, "");
}

function contextText(feature: MapboxFeature, prefix: string) {
  return feature.context?.find((item) => item.id?.startsWith(prefix))?.text ?? "";
}

function contextShortCode(feature: MapboxFeature, prefix: string) {
  const item = feature.context?.find((contextItem) => contextItem.id?.startsWith(prefix));
  return item?.short_code?.split("-").pop()?.toUpperCase() ?? item?.text ?? "";
}

function getMapboxPrecision(feature: MapboxFeature): GeocodingPrecision {
  const placeTypes = feature.place_type ?? [];

  if (placeTypes.includes("address") && feature.address) return "address";
  if (placeTypes.includes("address")) return "street";
  if (placeTypes.includes("neighborhood") || placeTypes.includes("locality")) return "district";
  if (placeTypes.includes("place")) return "city";

  return "unknown";
}

export async function searchMapboxAddresses(query: string, token: string, signal?: AbortSignal): Promise<AddressSuggestion[]> {
  const trimmedQuery = query.trim();

  if (trimmedQuery.length < 3 || !token) {
    return [];
  }

  const params = new URLSearchParams({
    access_token: token,
    country: "br",
    language: "pt",
    limit: "5",
    types: "address,postcode,place,locality,neighborhood",
  });

  const response = await fetch(
    `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(trimmedQuery)}.json?${params.toString()}`,
    { signal },
  );

  if (!response.ok) {
    throw new Error("MAPBOX_LOOKUP_FAILED");
  }

  const data = (await response.json()) as MapboxResponse;

  return (data.features ?? []).map((feature) => {
    const [longitude, latitude] = feature.center ?? [null, null];
    const street = feature.text ?? "";
    const number = feature.address ?? "";
    const city = contextText(feature, "place") || contextText(feature, "locality");
    const district = contextText(feature, "neighborhood") || contextText(feature, "locality");
    const country = contextShortCode(feature, "country") || "BR";

    return {
      id: feature.id,
      label: feature.place_name ?? street,
      postalCode: contextText(feature, "postcode"),
      street,
      number,
      district,
      city,
      state: contextShortCode(feature, "region"),
      country,
      latitude,
      longitude,
      geocodingProvider: "mapbox",
      geocodingPrecision: getMapboxPrecision(feature),
    };
  });
}

export async function lookupBrazilianPostalCode(postalCode: string): Promise<AddressSuggestion> {
  const cleanPostalCode = onlyDigits(postalCode);

  if (cleanPostalCode.length !== 8) {
    throw new Error("INVALID_CEP");
  }

  const response = await fetch(`https://viacep.com.br/ws/${cleanPostalCode}/json/`);

  if (!response.ok) {
    throw new Error("VIACEP_LOOKUP_FAILED");
  }

  const data = (await response.json()) as ViaCepResponse;

  if (data.erro) {
    throw new Error("CEP_NOT_FOUND");
  }

  const street = data.logradouro ?? "";
  const district = data.bairro ?? "";
  const city = data.localidade ?? "";
  const state = data.uf ?? "";
  const precision: GeocodingPrecision = street ? "street" : city ? "city" : "unknown";

  return {
    id: `viacep:${cleanPostalCode}`,
    label: [street, district, city, state].filter(Boolean).join(", "),
    postalCode: data.cep ?? cleanPostalCode,
    street,
    number: "",
    district,
    city,
    state,
    country: "BR",
    latitude: null,
    longitude: null,
    geocodingProvider: "viacep",
    geocodingPrecision: precision,
  };
}
