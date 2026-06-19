import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { lookupBrazilianPostalCode, searchMapboxAddresses } from "../services/addressLookup";
import { getProfessionalAppUrl, submitProPromotionalSignup } from "../services/proPromotionalSignup";
import { HugeIcon } from "./HugeIcon";
import type {
  AddressSuggestion,
  ProPromotionalSignupPayload,
  ProPromotionalSignupResponse,
  ProPromotionalSignupStep,
  SignupAccountData,
  SignupAddressData,
  SignupConsultancyData,
} from "../types/proPromotional";

type ProPromotionalSignupModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

const initialAccount: SignupAccountData = {
  fullName: "",
  email: "",
  whatsapp: "",
  password: "",
  confirmPassword: "",
  cref: "",
};

const initialConsultancy: SignupConsultancyData = {
  name: "",
  activityType: "",
  approximateStudents: "",
  signupOrigin: "",
};

const initialAddress: SignupAddressData = {
  search: "",
  postalCode: "",
  street: "",
  number: "",
  withoutNumber: false,
  complement: "",
  district: "",
  city: "",
  state: "",
  country: "BR",
  latitude: null,
  longitude: null,
  geocodingProvider: "unknown",
  geocodingPrecision: "unknown",
};

const steps = [
  { number: 1, label: "Conta" },
  { number: 2, label: "Consultoria" },
  { number: 3, label: "Endereço da consultoria" },
  { number: 4, label: "Pagamento Pix" },
] as const;

const proPromotionalFeatures = [
  "Alunos ilimitados",
  "Branding incluído",
  "Retenção/Radar incluído",
  "Anamnese personalizada",
  "Treinos",
  "Nutrição",
  "Financeiro",
  "Progresso",
];

const activityOptions = [
  { value: "presencial", label: "Presencial" },
  { value: "online", label: "Online" },
  { value: "hibrida", label: "Híbrida" },
] as const;

function onlyDigits(value: string) {
  return value.replace(/\D/g, "");
}

function formatWhatsapp(value: string) {
  const clean = onlyDigits(value).slice(0, 11);

  if (clean.length === 0) return "";
  if (clean.length <= 2) return `(${clean}`;
  if (clean.length <= 7) return `(${clean.slice(0, 2)}) ${clean.slice(2)}`;

  return `(${clean.slice(0, 2)}) ${clean.slice(2, 7)}-${clean.slice(7)}`;
}

function formatPostalCode(value: string) {
  const clean = onlyDigits(value).slice(0, 8);

  if (clean.length <= 5) return clean;

  return `${clean.slice(0, 5)}-${clean.slice(5)}`;
}

function isBrazil(country: string) {
  const normalizedCountry = country.trim().toUpperCase();
  return normalizedCountry === "BR" || normalizedCountry === "BRASIL" || normalizedCountry === "BRAZIL";
}

function compactAddress(address: SignupAddressData) {
  const number = address.withoutNumber ? "S/N" : address.number.trim();
  return [
    [address.street, number].filter(Boolean).join(", "),
    address.complement,
    address.district,
    [address.city, address.state].filter(Boolean).join(" - "),
    address.postalCode,
    address.country,
  ]
    .filter(Boolean)
    .join(" • ");
}

function formatPixExpiration(value?: string) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function hasPixExpired(value?: string) {
  if (!value) return false;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return false;
  }

  return date.getTime() <= Date.now();
}

function getQrCodeImageSrc(value?: string) {
  const qrCode = value?.trim();

  if (!qrCode) {
    return "";
  }

  if (/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(qrCode)) {
    return qrCode;
  }

  if (/^https?:\/\//i.test(qrCode)) {
    return qrCode;
  }

  if (/^(iVBORw0KGgo|\/9j\/|UklGR|R0lGOD)[a-z0-9+/=\s]+$/i.test(qrCode)) {
    const mimeType = qrCode.startsWith("/9j/")
      ? "image/jpeg"
      : qrCode.startsWith("UklGR")
        ? "image/webp"
        : qrCode.startsWith("R0lGOD")
          ? "image/gif"
          : "image/png";

    return `data:${mimeType};base64,${qrCode.replace(/\s/g, "")}`;
  }

  return "";
}

function fieldClass(hasError?: boolean) {
  return `w-full rounded-2xl border bg-[#f8fafc] px-4 py-3 text-sm text-[#102a43] outline-none transition-all duration-200 placeholder:text-[#8fa7bb] focus:bg-white ${
    hasError
      ? "border-red-500 ring-2 ring-red-500/10 focus:border-red-500"
      : "border-[#d6e6f2] focus:border-[#064d74] focus:ring-4 focus:ring-[#064d74]/10"
  }`;
}

function iconFieldClass(hasError?: boolean) {
  return `${fieldClass(hasError)} pl-12`;
}

function removeErrors(errors: Record<string, string>, fields: string[]) {
  const nextErrors = { ...errors };
  fields.forEach((field) => {
    delete nextErrors[field];
  });
  return nextErrors;
}

export function ProPromotionalSignupModal({ isOpen, onClose }: ProPromotionalSignupModalProps) {
  const initialFocusRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<ProPromotionalSignupStep>(1);
  const [account, setAccount] = useState<SignupAccountData>(initialAccount);
  const [consultancy, setConsultancy] = useState<SignupConsultancyData>(initialConsultancy);
  const [address, setAddress] = useState<SignupAddressData>(initialAddress);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [lookupMessage, setLookupMessage] = useState("");
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [isSearchingAddress, setIsSearchingAddress] = useState(false);
  const [isLookingUpPostalCode, setIsLookingUpPostalCode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [signupResult, setSignupResult] = useState<ProPromotionalSignupResponse | null>(null);
  const [pixCopyFeedback, setPixCopyFeedback] = useState("");

  const mapboxToken = import.meta.env.VITE_MAPBOX_PUBLIC_TOKEN?.trim() ?? "";
  const debouncedAddressSearch = useDebouncedValue(address.search, 450);
  const professionalAppUrl = useMemo(() => getProfessionalAppUrl(), []);
  const pix = signupResult?.pix;
  const pixExpiration = formatPixExpiration(pix?.expiresAt);
  const pixExpired = hasPixExpired(pix?.expiresAt);
  const qrCodeImageSrc = getQrCodeImageSrc(pix?.qrCode);
  const paymentMessage = signupResult?.message?.trim() || "Pague com Pix para ativar seu PRO Promocional.";

  const resetModal = () => {
    setStep(1);
    setAccount(initialAccount);
    setConsultancy(initialConsultancy);
    setAddress(initialAddress);
    setErrors({});
    setSubmitError("");
    setLookupMessage("");
    setSuggestions([]);
    setIsSubmitting(false);
    setShowPassword(false);
    setShowConfirmPassword(false);
    setSignupResult(null);
    setPixCopyFeedback("");
  };

  const closeModal = () => {
    resetModal();
    onClose();
  };

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      initialFocusRef.current?.focus();
    });

    return () => window.cancelAnimationFrame(frame);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSubmitting) {
        closeModal();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting]);

  useEffect(() => {
    if (!isOpen || step !== 3) {
      return;
    }

    const query = debouncedAddressSearch.trim();

    if (!mapboxToken || query.length < 3) {
      setSuggestions([]);
      setIsSearchingAddress(false);
      setLookupMessage("");
      return;
    }

    const controller = new AbortController();
    setIsSearchingAddress(true);
    setLookupMessage("");

    searchMapboxAddresses(query, mapboxToken, controller.signal)
      .then((items) => {
        setSuggestions(items);
        setLookupMessage(items.length === 0 ? "Nenhuma sugestão encontrada. Confira a busca ou preencha o endereço manualmente." : "");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setSuggestions([]);
        setLookupMessage("Não foi possível buscar sugestões agora. Preencha o endereço manualmente.");
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsSearchingAddress(false);
        }
      });

    return () => controller.abort();
  }, [debouncedAddressSearch, isOpen, mapboxToken, step]);

  if (!isOpen) {
    return null;
  }

  const updateAccount = (field: keyof SignupAccountData, value: string) => {
    setAccount((current) => ({ ...current, [field]: value }));
    setErrors((current) => removeErrors(current, [field]));
    setSubmitError("");
  };

  const updateConsultancy = (field: keyof SignupConsultancyData, value: string) => {
    setConsultancy((current) => ({ ...current, [field]: value }));
    setErrors((current) => removeErrors(current, [field]));
    setSubmitError("");
  };

  const updateAddress = (field: keyof SignupAddressData, value: string | boolean | number | null, resetLocation = true) => {
    setAddress((current) => {
      const next = { ...current, [field]: value };

      if (field === "withoutNumber" && value === true) {
        next.number = "S/N";
      }

      if (field === "withoutNumber" && value === false && current.number === "S/N") {
        next.number = "";
      }

      if (resetLocation && !["search", "number", "withoutNumber", "complement"].includes(field)) {
        next.latitude = null;
        next.longitude = null;
        next.geocodingProvider = "manual";
        next.geocodingPrecision = "unknown";
      }

      return next;
    });
    setErrors((current) => removeErrors(current, [field]));
    setSubmitError("");
  };

  const validateAccount = () => {
    const nextErrors: Record<string, string> = {};

    if (!account.fullName.trim()) nextErrors.fullName = "Nome completo é obrigatório.";
    if (!account.email.trim()) {
      nextErrors.email = "E-mail é obrigatório.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(account.email.trim())) {
      nextErrors.email = "Informe um e-mail válido.";
    }

    if (!account.whatsapp.trim()) {
      nextErrors.whatsapp = "WhatsApp é obrigatório.";
    } else if (onlyDigits(account.whatsapp).length < 11) {
      nextErrors.whatsapp = "Informe um WhatsApp brasileiro com DDD.";
    }

    if (!account.password) {
      nextErrors.password = "Senha é obrigatória.";
    } else if (account.password.length < 8) {
      nextErrors.password = "A senha deve ter pelo menos 8 caracteres.";
    }

    if (!account.confirmPassword) {
      nextErrors.confirmPassword = "Confirme sua senha.";
    } else if (account.password !== account.confirmPassword) {
      nextErrors.confirmPassword = "As senhas não coincidem.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const validateConsultancy = () => {
    const nextErrors: Record<string, string> = {};

    if (!consultancy.name.trim()) nextErrors.name = "Nome da consultoria é obrigatório.";
    if (!consultancy.activityType) nextErrors.activityType = "Tipo de atuação é obrigatório.";

    if (consultancy.approximateStudents.trim()) {
      const students = Number(consultancy.approximateStudents);
      if (!Number.isInteger(students) || students < 0) {
        nextErrors.approximateStudents = "Informe uma quantidade válida de alunos.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const validateAddress = () => {
    const nextErrors: Record<string, string> = {};
    const countryIsBrazil = isBrazil(address.country);

    if (countryIsBrazil && !address.postalCode.trim()) {
      nextErrors.postalCode = "CEP é obrigatório para endereços no Brasil.";
    } else if (countryIsBrazil && onlyDigits(address.postalCode).length !== 8) {
      nextErrors.postalCode = "Informe um CEP brasileiro válido.";
    }

    if (!address.street.trim()) nextErrors.street = "Rua é obrigatória.";
    if (!address.withoutNumber && !address.number.trim()) nextErrors.number = "Número é obrigatório ou marque Sem número.";
    if (!address.district.trim()) nextErrors.district = "Bairro é obrigatório.";
    if (!address.city.trim()) nextErrors.city = "Cidade é obrigatória.";
    if (!address.state.trim()) nextErrors.state = "Estado é obrigatório.";
    if (!address.country.trim()) nextErrors.country = "País é obrigatório.";

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const validateAllSteps = () => {
    if (!validateAccount()) {
      setStep(1);
      return false;
    }

    if (!validateConsultancy()) {
      setStep(2);
      return false;
    }

    if (!validateAddress()) {
      setStep(3);
      return false;
    }

    return true;
  };

  const goToNextStep = () => {
    setSubmitError("");

    if (step === 1 && validateAccount()) setStep(2);
    if (step === 2 && validateConsultancy()) setStep(3);
    if (step === 3 && validateAddress()) setStep(4);
  };

  const applyAddressSuggestion = (suggestion: AddressSuggestion) => {
    setAddress((current) => ({
      ...current,
      search: suggestion.label,
      postalCode: suggestion.postalCode ? formatPostalCode(suggestion.postalCode) : current.postalCode,
      street: suggestion.street || current.street,
      number: current.withoutNumber ? "S/N" : suggestion.number || current.number,
      district: suggestion.district || current.district,
      city: suggestion.city || current.city,
      state: suggestion.state || current.state,
      country: suggestion.country || current.country,
      latitude: suggestion.latitude,
      longitude: suggestion.longitude,
      geocodingProvider: suggestion.geocodingProvider,
      geocodingPrecision: suggestion.geocodingPrecision,
    }));
    setSuggestions([]);
    setLookupMessage("");
    setErrors((current) =>
      removeErrors(current, ["search", "postalCode", "street", "number", "district", "city", "state", "country"]),
    );
  };

  const handlePostalCodeLookup = async () => {
    if (!isBrazil(address.country)) {
      return;
    }

    if (onlyDigits(address.postalCode).length !== 8) {
      setErrors((current) => ({ ...current, postalCode: "Informe um CEP brasileiro válido." }));
      return;
    }

    setIsLookingUpPostalCode(true);
    setLookupMessage("");

    try {
      const result = await lookupBrazilianPostalCode(address.postalCode);
      setAddress((current) => ({
        ...current,
        postalCode: formatPostalCode(result.postalCode),
        street: result.street || current.street,
        district: result.district || current.district,
        city: result.city || current.city,
        state: result.state || current.state,
        country: "BR",
        latitude: result.latitude,
        longitude: result.longitude,
        geocodingProvider: result.geocodingProvider,
        geocodingPrecision: result.geocodingPrecision,
      }));
      setErrors((current) => removeErrors(current, ["postalCode", "street", "district", "city", "state", "country"]));
      setLookupMessage("CEP localizado. Confira rua, bairro, cidade e estado antes de continuar.");
    } catch {
      setLookupMessage("Não encontramos este CEP agora. Confira os dados e preencha o endereço manualmente.");
    } finally {
      setIsLookingUpPostalCode(false);
    }
  };

  const buildPayload = (): ProPromotionalSignupPayload => ({
    account: {
      fullName: account.fullName.trim(),
      email: account.email.trim().toLowerCase(),
      whatsapp: onlyDigits(account.whatsapp),
      password: account.password,
      cref: account.cref.trim() || null,
    },
    consultancy: {
      name: consultancy.name.trim(),
      activityType: consultancy.activityType || "hibrida",
      approximateStudents: consultancy.approximateStudents.trim() ? Number(consultancy.approximateStudents) : null,
      signupOrigin: consultancy.signupOrigin.trim() || null,
    },
    address: {
      addressLine1: address.street.trim(),
      addressNumber: address.withoutNumber ? "S/N" : address.number.trim(),
      isWithoutNumber: address.withoutNumber,
      addressComplement: address.complement.trim() || null,
      district: address.district.trim(),
      city: address.city.trim(),
      state: address.state.trim().toUpperCase(),
      country: isBrazil(address.country) ? "BR" : address.country.trim(),
      postalCode: address.postalCode.trim(),
      latitude: address.latitude,
      longitude: address.longitude,
      geocodingProvider: address.geocodingProvider === "unknown" ? "manual" : address.geocodingProvider,
      geocodingPrecision: address.geocodingPrecision,
    },
    promotion: {
      code: "pro_first_month_299",
      amount: 2.99,
      currency: "BRL",
      durationDays: 30,
      source: "movere_site",
    },
  });

  const handleSubmit = async () => {
    setSubmitError("");
    setPixCopyFeedback("");

    if (!validateAllSteps()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await submitProPromotionalSignup(buildPayload());
      setSignupResult(result);
      setStep(5);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Não foi possível gerar o Pix agora.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyPix = async () => {
    if (!pix?.copyPaste) {
      return;
    }

    try {
      await navigator.clipboard.writeText(pix.copyPaste);
      setPixCopyFeedback("Código Pix copiado");
    } catch {
      setPixCopyFeedback("Não foi possível copiar. Selecione e copie manualmente.");
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex justify-center overflow-y-auto bg-[#031824]/80 p-4 text-[#102a43] backdrop-blur-sm sm:p-6 md:p-10">
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pro-promotional-modal-title"
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="relative my-2 w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-[0_24px_60px_rgba(0,0,0,0.3)] sm:my-auto"
      >
        <button
          type="button"
          onClick={closeModal}
          aria-label="Fechar cadastro PRO Promocional"
          className="absolute right-5 top-5 z-50 rounded-full p-2 text-[#5c6b84] transition-colors hover:bg-[#f0f6fa] hover:text-[#102a43]"
        >
          <HugeIcon name="cancel-01" className="text-2xl" />
        </button>

        <div className="border-b border-[#f0f5fa] px-6 pb-6 pt-9 sm:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3 text-[#064d74]">
              <div className="grid h-14 w-14 place-items-center">
                <img src="/movere-logo.png" alt="" className="h-full w-full object-contain drop-shadow-[0_8px_18px_rgba(6,77,116,0.24)]" />
              </div>
              <div>
                <span id="pro-promotional-modal-title" className="block text-2xl font-bold leading-none tracking-tight">MOVERE</span>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.28em] text-[#5c6b84]">fitness tech</span>
              </div>
            </div>

            <div className="rounded-2xl bg-[#e8f2fa] px-4 py-3 text-sm font-semibold text-[#064d74]">
              Comece com PRO por R$ 2,99 no primeiro mês
            </div>
          </div>
        </div>

        {step !== 5 && (
          <div className="bg-[#f8fafc] px-5 py-5 sm:px-8">
            <div className="mx-auto grid max-w-3xl grid-cols-4 gap-2">
              {steps.map((item) => (
                <div key={item.number} className="flex flex-col items-center gap-2 text-center">
                  <span
                    className={`grid h-9 w-9 place-items-center rounded-full text-sm font-bold transition-colors ${
                      step >= item.number ? "bg-[#064d74] text-white" : "bg-white text-[#8fa7bb] ring-1 ring-[#d6e6f2]"
                    }`}
                  >
                    {item.number}
                  </span>
                  <span className={`text-[11px] font-semibold leading-tight sm:text-xs ${step >= item.number ? "text-[#064d74]" : "text-[#8fa7bb]"}`}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="p-6 sm:p-8">
            <div className="mb-6 max-w-2xl">
              <h3 className="text-xl font-bold text-[#102a43]">Conta</h3>
              <p className="mt-1 text-sm leading-6 text-[#5c6b84]">Crie seu acesso profissional para gerar o Pix do PRO Promocional.</p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="pro-promotional-full-name" className="text-xs font-bold uppercase tracking-wider text-[#5c6b84]">Nome completo *</label>
                <div className="relative">
                  <HugeIcon name="user" className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-[#8fa7bb]" />
                  <input
                    ref={initialFocusRef}
                    id="pro-promotional-full-name"
                    type="text"
                    value={account.fullName}
                    onChange={(event) => updateAccount("fullName", event.target.value)}
                    placeholder="Ex.: João Silva"
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? "pro-promotional-full-name-error" : undefined}
                    className={iconFieldClass(Boolean(errors.fullName))}
                  />
                </div>
                {errors.fullName && <p id="pro-promotional-full-name-error" role="alert" className="text-xs font-semibold text-red-500">{errors.fullName}</p>}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="pro-promotional-email" className="text-xs font-bold uppercase tracking-wider text-[#5c6b84]">E-mail *</label>
                <div className="relative">
                  <HugeIcon name="mail-01" className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-[#8fa7bb]" />
                  <input
                    id="pro-promotional-email"
                    type="email"
                    value={account.email}
                    onChange={(event) => updateAccount("email", event.target.value)}
                    placeholder="voce@email.com"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "pro-promotional-email-error" : undefined}
                    className={iconFieldClass(Boolean(errors.email))}
                  />
                </div>
                {errors.email && <p id="pro-promotional-email-error" role="alert" className="text-xs font-semibold text-red-500">{errors.email}</p>}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="pro-promotional-whatsapp" className="text-xs font-bold uppercase tracking-wider text-[#5c6b84]">WhatsApp *</label>
                <div className="relative">
                  <HugeIcon name="call-02" className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-[#8fa7bb]" />
                  <input
                    id="pro-promotional-whatsapp"
                    type="tel"
                    value={account.whatsapp}
                    onChange={(event) => updateAccount("whatsapp", formatWhatsapp(event.target.value))}
                    placeholder="(11) 99999-9999"
                    aria-invalid={Boolean(errors.whatsapp)}
                    aria-describedby={errors.whatsapp ? "pro-promotional-whatsapp-error" : undefined}
                    className={iconFieldClass(Boolean(errors.whatsapp))}
                  />
                </div>
                {errors.whatsapp && <p id="pro-promotional-whatsapp-error" role="alert" className="text-xs font-semibold text-red-500">{errors.whatsapp}</p>}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="pro-promotional-password" className="text-xs font-bold uppercase tracking-wider text-[#5c6b84]">Senha *</label>
                <div className="relative">
                  <HugeIcon name="lock" className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-[#8fa7bb]" />
                  <input
                    id="pro-promotional-password"
                    type={showPassword ? "text" : "password"}
                    value={account.password}
                    onChange={(event) => updateAccount("password", event.target.value)}
                    placeholder="Mínimo de 8 caracteres"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? "pro-promotional-password-error" : undefined}
                    className={`${iconFieldClass(Boolean(errors.password))} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-[#8fa7bb] hover:bg-[#eef5fa] hover:text-[#064d74]"
                    aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  >
                    <HugeIcon name={showPassword ? "view-off" : "view"} className="text-base" />
                  </button>
                </div>
                {errors.password && <p id="pro-promotional-password-error" role="alert" className="text-xs font-semibold text-red-500">{errors.password}</p>}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="pro-promotional-confirm-password" className="text-xs font-bold uppercase tracking-wider text-[#5c6b84]">Confirmar senha *</label>
                <div className="relative">
                  <HugeIcon name="lock" className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-[#8fa7bb]" />
                  <input
                    id="pro-promotional-confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    value={account.confirmPassword}
                    onChange={(event) => updateAccount("confirmPassword", event.target.value)}
                    placeholder="Repita sua senha"
                    aria-invalid={Boolean(errors.confirmPassword)}
                    aria-describedby={errors.confirmPassword ? "pro-promotional-confirm-password-error" : undefined}
                    className={`${iconFieldClass(Boolean(errors.confirmPassword))} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((value) => !value)}
                    className="absolute right-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-[#8fa7bb] hover:bg-[#eef5fa] hover:text-[#064d74]"
                    aria-label={showConfirmPassword ? "Ocultar confirmação de senha" : "Mostrar confirmação de senha"}
                  >
                    <HugeIcon name={showConfirmPassword ? "view-off" : "view"} className="text-base" />
                  </button>
                </div>
                {errors.confirmPassword && <p id="pro-promotional-confirm-password-error" role="alert" className="text-xs font-semibold text-red-500">{errors.confirmPassword}</p>}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="pro-promotional-cref" className="text-xs font-bold uppercase tracking-wider text-[#5c6b84]">CREF <span className="font-normal normal-case tracking-normal text-[#8fa7bb]">(opcional)</span></label>
                <input
                  id="pro-promotional-cref"
                  type="text"
                  value={account.cref}
                  onChange={(event) => updateAccount("cref", event.target.value)}
                  placeholder="Ex.: 123456-G/SP"
                  className={fieldClass()}
                />
              </div>
            </div>

            <div className="mt-8 flex justify-end">
              <button
                type="button"
                onClick={goToNextStep}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#064d74] px-8 py-3.5 text-sm font-semibold text-white shadow-[0_4px_14px_rgba(6,77,116,0.2)] transition-all hover:bg-[#03334e]"
              >
                Continuar <HugeIcon name="arrow-right-02" className="text-base" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="p-6 sm:p-8">
            <div className="mb-6 max-w-2xl">
              <h3 className="text-xl font-bold text-[#102a43]">Consultoria</h3>
              <p className="mt-1 text-sm leading-6 text-[#5c6b84]">Informe como sua operação funciona hoje para preparar seu cadastro profissional.</p>
            </div>

            <div className="grid gap-5">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="pro-promotional-consultancy-name" className="text-xs font-bold uppercase tracking-wider text-[#5c6b84]">Nome da consultoria *</label>
                <div className="relative">
                  <HugeIcon name="building-03" className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-[#8fa7bb]" />
                  <input
                    id="pro-promotional-consultancy-name"
                    type="text"
                    value={consultancy.name}
                    onChange={(event) => updateConsultancy("name", event.target.value)}
                    placeholder="Ex.: Silva Performance"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "pro-promotional-consultancy-name-error" : undefined}
                    className={iconFieldClass(Boolean(errors.name))}
                  />
                </div>
                {errors.name && <p id="pro-promotional-consultancy-name-error" role="alert" className="text-xs font-semibold text-red-500">{errors.name}</p>}
              </div>

              <div className="flex flex-col gap-1.5">
                <p id="pro-promotional-activity-type-label" className="text-xs font-bold uppercase tracking-wider text-[#5c6b84]">Tipo de atuação *</p>
                <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-labelledby="pro-promotional-activity-type-label" aria-describedby={errors.activityType ? "pro-promotional-activity-type-error" : undefined}>
                  {activityOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={consultancy.activityType === option.value}
                      onClick={() => updateConsultancy("activityType", option.value)}
                      className={`rounded-2xl border px-4 py-3 text-sm font-semibold transition-all ${
                        consultancy.activityType === option.value
                          ? "border-[#064d74] bg-[#e8f2fa] text-[#064d74] ring-4 ring-[#064d74]/10"
                          : "border-[#d6e6f2] bg-white text-[#5c6b84] hover:border-[#b3d4ec]"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                {errors.activityType && <p id="pro-promotional-activity-type-error" role="alert" className="text-xs font-semibold text-red-500">{errors.activityType}</p>}
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="pro-promotional-approximate-students" className="text-xs font-bold uppercase tracking-wider text-[#5c6b84]">Quantidade aproximada de alunos hoje <span className="font-normal normal-case tracking-normal text-[#8fa7bb]">(opcional)</span></label>
                  <input
                    id="pro-promotional-approximate-students"
                    type="number"
                    min="0"
                    value={consultancy.approximateStudents}
                    onChange={(event) => updateConsultancy("approximateStudents", event.target.value)}
                    placeholder="Ex.: 35"
                    aria-invalid={Boolean(errors.approximateStudents)}
                    aria-describedby={errors.approximateStudents ? "pro-promotional-approximate-students-error" : undefined}
                    className={fieldClass(Boolean(errors.approximateStudents))}
                  />
                  {errors.approximateStudents && <p id="pro-promotional-approximate-students-error" role="alert" className="text-xs font-semibold text-red-500">{errors.approximateStudents}</p>}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="pro-promotional-signup-origin" className="text-xs font-bold uppercase tracking-wider text-[#5c6b84]">Origem do cadastro <span className="font-normal normal-case tracking-normal text-[#8fa7bb]">(opcional)</span></label>
                  <input
                    id="pro-promotional-signup-origin"
                    type="text"
                    value={consultancy.signupOrigin}
                    onChange={(event) => updateConsultancy("signupOrigin", event.target.value)}
                    placeholder="Ex.: Instagram"
                    className={fieldClass()}
                  />
                </div>
              </div>
            </div>

            <div className="mt-8 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => {
                  setErrors({});
                  setStep(1);
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#d6e6f2] px-6 py-3.5 text-sm font-semibold text-[#5c6b84] transition-all hover:bg-[#f8fafc]"
              >
                <HugeIcon name="arrow-left-02" className="text-base" /> Voltar
              </button>
              <button
                type="button"
                onClick={goToNextStep}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#064d74] px-8 py-3.5 text-sm font-semibold text-white shadow-[0_4px_14px_rgba(6,77,116,0.2)] transition-all hover:bg-[#03334e]"
              >
                Continuar <HugeIcon name="arrow-right-02" className="text-base" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="p-6 sm:p-8">
            <div className="mb-6 max-w-2xl">
              <h3 className="text-xl font-bold text-[#102a43]">Endereço da consultoria</h3>
              <p className="mt-1 text-sm leading-6 text-[#5c6b84]">Use a busca quando disponível ou preencha manualmente todos os campos obrigatórios.</p>
            </div>

            <div className="grid gap-5 md:grid-cols-6">
              <div className="relative flex flex-col gap-1.5 md:col-span-6">
                <label htmlFor="pro-promotional-address-search" className="text-xs font-bold uppercase tracking-wider text-[#5c6b84]">Buscar endereço</label>
                <div className="relative">
                  <HugeIcon name="search-01" className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-[#8fa7bb]" />
                  <input
                    id="pro-promotional-address-search"
                    type="text"
                    value={address.search}
                    onChange={(event) => updateAddress("search", event.target.value, false)}
                    placeholder="Digite rua, bairro, cidade ou CEP"
                    className={`${iconFieldClass()} pr-12`}
                  />
                  {isSearchingAddress && <HugeIcon name="loading-03" className="absolute right-4 top-1/2 -translate-y-1/2 animate-spin text-xl text-[#064d74]" />}
                </div>
                {suggestions.length > 0 && (
                  <div role="listbox" aria-label="Sugestões de endereço" className="absolute left-0 right-0 top-full z-20 mt-2 max-h-64 overflow-y-auto rounded-2xl border border-[#d6e6f2] bg-white shadow-[0_18px_45px_rgba(45,76,112,0.16)]">
                    {suggestions.map((suggestion) => (
                      <button
                        key={suggestion.id}
                        type="button"
                        role="option"
                        onClick={() => applyAddressSuggestion(suggestion)}
                        className="flex w-full items-start gap-3 border-b border-[#f0f5fa] px-4 py-3 text-left text-sm text-[#102a43] transition-colors last:border-b-0 hover:bg-[#f8fafc]"
                      >
                        <HugeIcon name="location-01" className="mt-0.5 text-base text-[#064d74]" />
                        <span>{suggestion.label}</span>
                      </button>
                    ))}
                  </div>
                )}
                {lookupMessage && (
                  <p role="status" className={`text-xs font-semibold ${lookupMessage.includes("localizado") ? "text-[#047857]" : "text-[#b45309]"}`}>
                    {lookupMessage}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5 md:col-span-2">
                <label htmlFor="pro-promotional-postal-code" className="text-xs font-bold uppercase tracking-wider text-[#5c6b84]">CEP *</label>
                <div className="flex gap-2">
                  <input
                    id="pro-promotional-postal-code"
                    type="text"
                    value={address.postalCode}
                    onChange={(event) => updateAddress("postalCode", formatPostalCode(event.target.value))}
                    onBlur={handlePostalCodeLookup}
                    placeholder="00000-000"
                    aria-invalid={Boolean(errors.postalCode)}
                    aria-describedby={errors.postalCode ? "pro-promotional-postal-code-error" : undefined}
                    className={fieldClass(Boolean(errors.postalCode))}
                  />
                  <button
                    type="button"
                    onClick={handlePostalCodeLookup}
                    disabled={isLookingUpPostalCode}
                    className="grid h-[46px] w-[52px] shrink-0 place-items-center rounded-xl bg-[#e8f2fa] text-[#064d74] transition-colors hover:bg-[#d6e6f2] disabled:opacity-60"
                    aria-label="Buscar CEP"
                  >
                    <HugeIcon name={isLookingUpPostalCode ? "loading-03" : "search-01"} className={`text-base ${isLookingUpPostalCode ? "animate-spin" : ""}`} />
                  </button>
                </div>
                {errors.postalCode && <p id="pro-promotional-postal-code-error" role="alert" className="text-xs font-semibold text-red-500">{errors.postalCode}</p>}
              </div>

              <div className="flex flex-col gap-1.5 md:col-span-4">
                <label htmlFor="pro-promotional-street" className="text-xs font-bold uppercase tracking-wider text-[#5c6b84]">Rua *</label>
                <input
                  id="pro-promotional-street"
                  type="text"
                  value={address.street}
                  onChange={(event) => updateAddress("street", event.target.value)}
                  placeholder="Ex.: Avenida Paulista"
                  aria-invalid={Boolean(errors.street)}
                  aria-describedby={errors.street ? "pro-promotional-street-error" : undefined}
                  className={fieldClass(Boolean(errors.street))}
                />
                {errors.street && <p id="pro-promotional-street-error" role="alert" className="text-xs font-semibold text-red-500">{errors.street}</p>}
              </div>

              <div className="flex flex-col gap-1.5 md:col-span-2">
                <label htmlFor="pro-promotional-number" className="text-xs font-bold uppercase tracking-wider text-[#5c6b84]">Número *</label>
                <input
                  id="pro-promotional-number"
                  type="text"
                  value={address.number}
                  onChange={(event) => updateAddress("number", event.target.value, false)}
                  disabled={address.withoutNumber}
                  placeholder="Ex.: 1000"
                  aria-invalid={Boolean(errors.number)}
                  aria-describedby={errors.number ? "pro-promotional-number-error" : undefined}
                  className={fieldClass(Boolean(errors.number))}
                />
                {errors.number && <p id="pro-promotional-number-error" role="alert" className="text-xs font-semibold text-red-500">{errors.number}</p>}
              </div>

              <div className="flex items-end md:col-span-2">
                <label htmlFor="pro-promotional-without-number" className="flex h-[46px] w-full cursor-pointer items-center gap-3 rounded-2xl border border-[#d6e6f2] bg-[#f8fafc] px-4 text-sm font-semibold text-[#5c6b84]">
                  <input
                    id="pro-promotional-without-number"
                    type="checkbox"
                    checked={address.withoutNumber}
                    onChange={(event) => updateAddress("withoutNumber", event.target.checked, false)}
                    className="h-4 w-4 accent-[#064d74]"
                  />
                  Sem número
                </label>
              </div>

              <div className="flex flex-col gap-1.5 md:col-span-2">
                <label htmlFor="pro-promotional-complement" className="text-xs font-bold uppercase tracking-wider text-[#5c6b84]">Complemento</label>
                <input
                  id="pro-promotional-complement"
                  type="text"
                  value={address.complement}
                  onChange={(event) => updateAddress("complement", event.target.value, false)}
                  placeholder="Sala, bloco, andar"
                  className={fieldClass()}
                />
              </div>

              <div className="flex flex-col gap-1.5 md:col-span-2">
                <label htmlFor="pro-promotional-district" className="text-xs font-bold uppercase tracking-wider text-[#5c6b84]">Bairro *</label>
                <input
                  id="pro-promotional-district"
                  type="text"
                  value={address.district}
                  onChange={(event) => updateAddress("district", event.target.value)}
                  placeholder="Ex.: Bela Vista"
                  aria-invalid={Boolean(errors.district)}
                  aria-describedby={errors.district ? "pro-promotional-district-error" : undefined}
                  className={fieldClass(Boolean(errors.district))}
                />
                {errors.district && <p id="pro-promotional-district-error" role="alert" className="text-xs font-semibold text-red-500">{errors.district}</p>}
              </div>

              <div className="flex flex-col gap-1.5 md:col-span-2">
                <label htmlFor="pro-promotional-city" className="text-xs font-bold uppercase tracking-wider text-[#5c6b84]">Cidade *</label>
                <input
                  id="pro-promotional-city"
                  type="text"
                  value={address.city}
                  onChange={(event) => updateAddress("city", event.target.value)}
                  placeholder="Ex.: São Paulo"
                  aria-invalid={Boolean(errors.city)}
                  aria-describedby={errors.city ? "pro-promotional-city-error" : undefined}
                  className={fieldClass(Boolean(errors.city))}
                />
                {errors.city && <p id="pro-promotional-city-error" role="alert" className="text-xs font-semibold text-red-500">{errors.city}</p>}
              </div>

              <div className="flex flex-col gap-1.5 md:col-span-1">
                <label htmlFor="pro-promotional-state" className="text-xs font-bold uppercase tracking-wider text-[#5c6b84]">Estado *</label>
                <input
                  id="pro-promotional-state"
                  type="text"
                  value={address.state}
                  onChange={(event) => updateAddress("state", event.target.value.toUpperCase())}
                  placeholder="SP"
                  maxLength={2}
                  aria-invalid={Boolean(errors.state)}
                  aria-describedby={errors.state ? "pro-promotional-state-error" : undefined}
                  className={fieldClass(Boolean(errors.state))}
                />
                {errors.state && <p id="pro-promotional-state-error" role="alert" className="text-xs font-semibold text-red-500">{errors.state}</p>}
              </div>

              <div className="flex flex-col gap-1.5 md:col-span-1">
                <label htmlFor="pro-promotional-country" className="text-xs font-bold uppercase tracking-wider text-[#5c6b84]">País *</label>
                <input
                  id="pro-promotional-country"
                  type="text"
                  value={address.country}
                  onChange={(event) => updateAddress("country", event.target.value)}
                  placeholder="BR"
                  aria-invalid={Boolean(errors.country)}
                  aria-describedby={errors.country ? "pro-promotional-country-error" : undefined}
                  className={fieldClass(Boolean(errors.country))}
                />
                {errors.country && <p id="pro-promotional-country-error" role="alert" className="text-xs font-semibold text-red-500">{errors.country}</p>}
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-[#d6e6f2] bg-[#f8fafc] p-4 text-xs leading-5 text-[#5c6b84]">
              <span className="font-semibold text-[#102a43]">Privacidade:</span> o endereço completo será usado apenas para cadastro e gestão segura da consultoria.
            </div>

            <div className="mt-8 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => {
                  setErrors({});
                  setStep(2);
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#d6e6f2] px-6 py-3.5 text-sm font-semibold text-[#5c6b84] transition-all hover:bg-[#f8fafc]"
              >
                <HugeIcon name="arrow-left-02" className="text-base" /> Voltar
              </button>
              <button
                type="button"
                onClick={goToNextStep}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#064d74] px-8 py-3.5 text-sm font-semibold text-white shadow-[0_4px_14px_rgba(6,77,116,0.2)] transition-all hover:bg-[#03334e]"
              >
                Continuar <HugeIcon name="arrow-right-02" className="text-base" />
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="p-6 sm:p-8">
            <div className="mb-6 max-w-2xl">
              <h3 className="text-xl font-bold text-[#102a43]">Pagamento Pix</h3>
              <p className="mt-1 text-sm leading-6 text-[#5c6b84]">Pague com Pix para ativar seu PRO Promocional.</p>
            </div>

            <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
              <div className="rounded-2xl border border-[#d6e6f2] bg-[#f8fafc] p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#8fa7bb]">PRO Promocional</p>
                <h4 className="mt-2 text-3xl font-bold text-[#102a43]">R$ 2,99</h4>
                <p className="mt-2 text-sm leading-6 text-[#5c6b84]">
                  30 dias de acesso PRO após confirmação do pagamento.
                </p>
                <div className="mt-4 flex items-start gap-3 rounded-2xl bg-white p-4 text-sm font-semibold leading-6 text-[#064d74]">
                  <HugeIcon name="security-check" className="mt-0.5 text-xl" />
                  <span>Acesso liberado após confirmação do pagamento.</span>
                </div>
              </div>

              <div className="rounded-2xl border border-[#d6e6f2] bg-white p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#8fa7bb]">Recursos PRO</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {proPromotionalFeatures.map((feature) => (
                    <div key={feature} className="flex items-center gap-2 text-sm font-semibold text-[#102a43]">
                      <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#d6e6f2] text-[#064d74]">
                        <HugeIcon name="tick-02" className="text-sm" />
                      </span>
                      {feature}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-2">
              <div className="rounded-2xl border border-[#d6e6f2] bg-white p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#8fa7bb]">Conta</p>
                <p className="mt-3 text-sm font-semibold text-[#102a43]">{account.fullName}</p>
                <p className="mt-1 text-sm text-[#5c6b84]">{account.email}</p>
                <p className="mt-1 text-sm text-[#5c6b84]">{account.whatsapp}</p>
              </div>

              <div className="rounded-2xl border border-[#d6e6f2] bg-white p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#8fa7bb]">Consultoria</p>
                <p className="mt-3 text-sm font-semibold text-[#102a43]">{consultancy.name}</p>
                <p className="mt-1 text-sm text-[#5c6b84]">{activityOptions.find((option) => option.value === consultancy.activityType)?.label}</p>
                {consultancy.approximateStudents && <p className="mt-1 text-sm text-[#5c6b84]">{consultancy.approximateStudents} alunos hoje</p>}
              </div>

              <div className="rounded-2xl border border-[#d6e6f2] bg-white p-5 lg:col-span-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#8fa7bb]">Endereço da consultoria</p>
                <p className="mt-3 text-sm font-semibold leading-6 text-[#102a43]">{compactAddress(address)}</p>
              </div>
            </div>

            {submitError && (
              <div role="alert" className="mt-5 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold leading-6 text-red-700">
                <HugeIcon name="alert-circle" className="mt-0.5 text-xl" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="mt-8 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => {
                  setSubmitError("");
                  setStep(3);
                }}
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#d6e6f2] px-6 py-3.5 text-sm font-semibold text-[#5c6b84] transition-all hover:bg-[#f8fafc] disabled:opacity-60"
              >
                <HugeIcon name="arrow-left-02" className="text-base" /> Voltar
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#064d74] px-8 py-3.5 text-sm font-semibold text-white shadow-[0_4px_14px_rgba(6,77,116,0.2)] transition-all hover:bg-[#03334e] disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <HugeIcon name="loading-03" className="animate-spin text-base" /> Gerando Pix...
                  </>
                ) : (
                  <>
                    Gerar Pix de R$ 2,99 <HugeIcon name="arrow-right-02" className="text-base" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="p-6 sm:p-8">
            <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
              <div className="rounded-2xl border border-[#d6e6f2] bg-[#f8fafc] p-5">
                <div className="flex items-center gap-3">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#e8f2fa] text-[#064d74]">
                    <HugeIcon name="clock-01" className="text-2xl" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#8fa7bb]">PRO Promocional</p>
                    <h3 className="mt-1 text-2xl font-bold text-[#102a43]">Pagamento pendente</h3>
                  </div>
                </div>

                <p className="mt-5 text-sm font-semibold leading-6 text-[#064d74]">{paymentMessage}</p>
                <p className="mt-3 text-sm leading-6 text-[#5c6b84]">
                  Seu acesso PRO será liberado automaticamente assim que o pagamento for confirmado.
                </p>

                <div className="mt-5 rounded-2xl border border-[#d6e6f2] bg-white p-4 text-sm leading-6 text-[#5c6b84]">
                  <p className="font-semibold text-[#102a43]">Acesso liberado após confirmação do pagamento</p>
                  <p className="mt-1">Não feche esta etapa até copiar ou pagar o Pix.</p>
                  <p className="mt-1">Após a confirmação, acesse o painel profissional para começar.</p>
                </div>

                {pixExpiration && (
                  <div className={`mt-5 flex items-start gap-3 rounded-2xl p-4 text-sm font-semibold leading-6 ${pixExpired ? "border border-red-200 bg-red-50 text-red-700" : "bg-[#e8f2fa] text-[#064d74]"}`}>
                    <HugeIcon name="clock-01" className="mt-0.5 text-xl" />
                    <span>{pixExpired ? "Este Pix expirou. Gere uma nova cobrança para continuar." : `Pix válido até ${pixExpiration}.`}</span>
                  </div>
                )}

                {pix?.txid && (
                  <p className="mt-4 break-all text-xs font-semibold leading-5 text-[#8fa7bb]">
                    TXID: {pix.txid}
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-[#d6e6f2] bg-white p-5">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#e8f2fa] text-[#064d74]">
                    <HugeIcon name="qr-code" className="text-xl" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#8fa7bb]">Pagamento</p>
                    <h4 className="text-lg font-bold text-[#102a43]">Pix Copia e Cola</h4>
                  </div>
                </div>

                {qrCodeImageSrc && (
                  <div className="mt-5 flex justify-center rounded-2xl border border-[#d6e6f2] bg-[#f8fafc] p-4">
                    <img src={qrCodeImageSrc} alt="QR Code Pix do PRO Promocional" className="h-48 w-48 rounded-xl bg-white object-contain" />
                  </div>
                )}

                {pix?.copyPaste ? (
                  <div className="mt-5">
                    <label htmlFor="pro-promotional-pix-copy-paste" className="text-xs font-bold uppercase tracking-wider text-[#5c6b84]">Pix Copia e Cola</label>
                    <textarea
                      id="pro-promotional-pix-copy-paste"
                      readOnly
                      value={pix.copyPaste}
                      className="mt-2 h-28 w-full resize-none rounded-2xl border border-[#d6e6f2] bg-[#f8fafc] p-3 text-xs leading-5 text-[#102a43] outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleCopyPix}
                      className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#064d74] px-5 py-3 text-sm font-semibold text-white shadow-[0_4px_14px_rgba(6,77,116,0.2)] transition-all hover:bg-[#03334e]"
                    >
                      <HugeIcon name="copy-01" className="text-base" />
                      Copiar código Pix
                    </button>
                    {pixCopyFeedback && (
                      <p role="status" className={`mt-2 text-sm font-semibold ${pixCopyFeedback.includes("copiado") ? "text-[#047857]" : "text-red-600"}`}>
                        {pixCopyFeedback}
                      </p>
                    )}
                  </div>
                ) : (
                  <div role="alert" className="mt-5 flex items-start gap-3 rounded-2xl border border-[#f59e0b]/30 bg-[#fffbeb] p-4 text-sm font-semibold leading-6 text-[#92400e]">
                    <HugeIcon name="alert-circle" className="mt-0.5 text-xl" />
                    <span>O backend não retornou um código Pix copiável. Tente gerar uma nova cobrança.</span>
                  </div>
                )}

                {!qrCodeImageSrc && pix?.qrCode && (
                  <p className="mt-3 text-xs font-semibold leading-5 text-[#8fa7bb]">
                    O QR Code retornado não pôde ser exibido como imagem. Use o Pix Copia e Cola para pagar.
                  </p>
                )}

                <div className="mt-6 grid gap-3">
                  {pixExpired && (
                    <button
                      type="button"
                      onClick={handleSubmit}
                      disabled={isSubmitting}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#064d74] px-5 py-3 text-sm font-semibold text-white shadow-[0_4px_14px_rgba(6,77,116,0.2)] transition-all hover:bg-[#03334e] disabled:opacity-60"
                    >
                      <HugeIcon name={isSubmitting ? "loading-03" : "refresh"} className={`text-base ${isSubmitting ? "animate-spin" : ""}`} />
                      Gerar nova cobrança
                    </button>
                  )}

                  {professionalAppUrl && (
                    <a
                      href={professionalAppUrl}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#d6e6f2] px-5 py-3 text-sm font-semibold text-[#064d74] transition-all hover:bg-[#f8fafc]"
                    >
                      Já paguei, acessar painel <HugeIcon name="arrow-right-02" className="text-base" />
                    </a>
                  )}

                  {professionalAppUrl && (
                    <p className="text-xs font-semibold leading-5 text-[#8fa7bb]">
                      Antes da confirmação, o painel pode mostrar o pagamento como pendente.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
