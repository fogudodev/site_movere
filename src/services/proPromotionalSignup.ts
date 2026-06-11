import type { ProPromotionalSignupPayload, ProPromotionalSignupResponse } from "../types/proPromotional";

type SignupErrorBody = {
  code?: string;
  message?: string;
};

const SIGNUP_FUNCTION_PATH = "functions/v1/create-pro-promo-pix";

function trimTrailingSlash(value: string) {
  return value.replace(/\/+$/, "");
}

function getSignupEndpoint() {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();

  if (!supabaseUrl) {
    return "";
  }

  return `${trimTrailingSlash(supabaseUrl)}/${SIGNUP_FUNCTION_PATH}`;
}

function getPublicSupabaseKey() {
  return import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
}

function getFriendlySignupError(status: number, body?: SignupErrorBody) {
  if (status === 409 || body?.code === "email_already_registered") {
    return "Já existe um cadastro com este e-mail. Acesse sua conta ou use outro e-mail.";
  }

  if (status === 410) {
    return "Esta versão do cadastro foi encerrada. Atualize a página e gere o Pix promocional novamente.";
  }

  if (status === 429 || body?.code === "rate_limited") {
    return "Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente novamente.";
  }

  if (status >= 400 && status < 500) {
    return body?.message || "Revise os dados informados e tente gerar o Pix novamente.";
  }

  return "Não foi possível gerar o Pix agora. Tente novamente em alguns minutos.";
}

export function getProfessionalAppUrl() {
  return import.meta.env.VITE_PROFESSIONAL_APP_URL?.trim() ?? "";
}

export async function submitProPromotionalSignup(
  payload: ProPromotionalSignupPayload,
): Promise<ProPromotionalSignupResponse> {
  const endpoint = getSignupEndpoint();
  const publishableKey = getPublicSupabaseKey();

  if (!endpoint || !publishableKey) {
    throw new Error("O cadastro PRO Promocional ainda não está disponível. Tente novamente mais tarde.");
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${publishableKey}`,
      apikey: publishableKey,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let body: SignupErrorBody | undefined;

    try {
      body = (await response.json()) as SignupErrorBody;
    } catch {
      body = undefined;
    }

    throw new Error(getFriendlySignupError(response.status, body));
  }

  try {
    return (await response.json()) as ProPromotionalSignupResponse;
  } catch {
    throw new Error("O backend não retornou os dados do Pix. Tente novamente.");
  }
}
