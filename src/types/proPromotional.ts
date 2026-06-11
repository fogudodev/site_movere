export type ActivityType = "presencial" | "online" | "hibrida";

export type GeocodingProvider = "mapbox" | "viacep" | "manual" | "unknown";

export type GeocodingPrecision = "address" | "street" | "district" | "city" | "unknown";

export type ProPromotionalSignupStep = 1 | 2 | 3 | 4 | 5;

export type SignupAccountData = {
  fullName: string;
  email: string;
  whatsapp: string;
  password: string;
  confirmPassword: string;
  cref: string;
};

export type SignupConsultancyData = {
  name: string;
  activityType: ActivityType | "";
  approximateStudents: string;
  signupOrigin: string;
};

export type SignupAddressData = {
  search: string;
  postalCode: string;
  street: string;
  number: string;
  withoutNumber: boolean;
  complement: string;
  district: string;
  city: string;
  state: string;
  country: string;
  latitude: number | null;
  longitude: number | null;
  geocodingProvider: GeocodingProvider;
  geocodingPrecision: GeocodingPrecision;
};

export type AddressSuggestion = {
  id: string;
  label: string;
  postalCode: string;
  street: string;
  number: string;
  district: string;
  city: string;
  state: string;
  country: string;
  latitude: number | null;
  longitude: number | null;
  geocodingProvider: GeocodingProvider;
  geocodingPrecision: GeocodingPrecision;
};

export type ProPromotionalSignupPayload = {
  account: {
    fullName: string;
    email: string;
    whatsapp: string;
    password: string;
    cref: string | null;
  };
  consultancy: {
    name: string;
    activityType: ActivityType;
    approximateStudents: number | null;
    signupOrigin: string | null;
  };
  address: {
    addressLine1: string;
    addressNumber: string;
    isWithoutNumber: boolean;
    addressComplement: string | null;
    district: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;
    latitude: number | null;
    longitude: number | null;
    geocodingProvider: GeocodingProvider;
    geocodingPrecision: GeocodingPrecision;
  };
  promotion: {
    code: "pro_first_month_299";
    amount: 2.99;
    currency: "BRL";
    durationDays: 30;
    source: "movere_site";
  };
};

export type ProPromotionalPixData = {
  txid?: string;
  qrCode?: string;
  copyPaste?: string;
  expiresAt?: string;
};

export type ProPromotionalSignupResponse = {
  professionalId?: string;
  promotionRedemptionId?: string;
  transactionId?: string;
  status?: "pending_payment" | string;
  pix?: ProPromotionalPixData;
  message?: string;
};
