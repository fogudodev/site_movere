import { useEffect, useMemo, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { HugeIcon } from "./HugeIcon";

const LAUNCH_DEADLINE = "2026-07-20T23:59:59-03:00";
const LAUNCH_INTEREST_SOURCE = "construction_page";
const LAUNCH_PROMOTION = "pro_first_month_299";
const WHATSAPP_URL =
  "https://wa.me/5521966651269?text=Ol%C3%A1!%20Quero%20aproveitar%20a%20promo%C3%A7%C3%A3o%20de%20lan%C3%A7amento%20da%20MOVERE%20por%20R%24%202%2C99.";
const INSTAGRAM_URL = "https://instagram.com/appmovere";

const copy = {
  statusBadge: "EM CONSTRU\u00c7\u00c3O",
  eyebrow: "Lan\u00e7amento MOVERE",
  headline:
    "A MOVERE est\u00e1 sendo preparada para profissionais que n\u00e3o querem mais entregar acompanhamento no improviso.",
  supporting:
    "Em breve, personal trainers e consultorias fitness ter\u00e3o app do aluno, painel do profissional, acompanhamento de treino, evolu\u00e7\u00e3o e uma entrega profissional em um s\u00f3 lugar. O lan\u00e7amento ter\u00e1 primeiro m\u00eas por R$ 2,99.",
  countdownAria: "Contagem regressiva para o lan\u00e7amento",
  formLabel: "Entre na lista de lan\u00e7amento",
  formHelper: "Voc\u00ea ser\u00e1 avisado sobre o lan\u00e7amento e a promo\u00e7\u00e3o do primeiro m\u00eas por R$ 2,99.",
  submit: "Quero entrar na lista",
  loading: "Cadastrando...",
  registered: "Pronto. Seu e-mail foi cadastrado para receber o aviso de lan\u00e7amento da MOVERE.",
  alreadyRegistered: "Esse e-mail j\u00e1 est\u00e1 na lista. Quando a MOVERE estiver pronta, voc\u00ea ser\u00e1 avisado.",
  invalidEmail: "Informe um e-mail v\u00e1lido para entrar na lista.",
  genericError: "N\u00e3o foi poss\u00edvel cadastrar seu e-mail agora. Tente novamente em alguns minutos.",
  socialText: "Quer acompanhar os bastidores e novidades da MOVERE? Siga nosso Instagram ou fale com a gente no WhatsApp.",
  whatsapp: "Falar no WhatsApp",
  instagram: "Seguir @appmovere",
  fallbackVisual: "Plataforma em prepara\u00e7\u00e3o",
  valueTitle: "Entrega profissional",
  valueText: "App, painel e evolu\u00e7\u00e3o no mesmo fluxo.",
};

type CountdownValue = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

type FormStatus = "idle" | "loading" | "registered" | "already_registered" | "invalid_email" | "error";

function getCountdownValue(): CountdownValue {
  const remainingMs = Math.max(new Date(LAUNCH_DEADLINE).getTime() - Date.now(), 0);
  const totalSeconds = Math.floor(remainingMs / 1000);

  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

function trimTrailingSlash(value: string) {
  return value.replace(/\/+$/, "");
}

function getStatusMessage(status: FormStatus) {
  if (status === "registered") return copy.registered;
  if (status === "already_registered") return copy.alreadyRegistered;
  if (status === "invalid_email") return copy.invalidEmail;
  if (status === "error") return copy.genericError;

  return "";
}

export function ConstructionPage() {
  const [countdown, setCountdown] = useState<CountdownValue>(() => getCountdownValue());
  const [email, setEmail] = useState("");
  const [formStatus, setFormStatus] = useState<FormStatus>("idle");
  const [showComingSoonVisual, setShowComingSoonVisual] = useState(true);
  const [showWorkersVisual, setShowWorkersVisual] = useState(true);

  const statusMessage = getStatusMessage(formStatus);
  const isLoading = formStatus === "loading";
  const isSuccess = formStatus === "registered";

  const countdownItems = useMemo(
    () => [
      { label: "dias", value: countdown.days },
      { label: "horas", value: countdown.hours },
      { label: "minutos", value: countdown.minutes },
      { label: "segundos", value: countdown.seconds },
    ],
    [countdown],
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(getCountdownValue());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !isValidEmail(normalizedEmail)) {
      setFormStatus("invalid_email");
      return;
    }

    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
    const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

    if (!supabaseUrl || !publishableKey) {
      setFormStatus("error");
      return;
    }

    setFormStatus("loading");

    try {
      const response = await fetch(`${trimTrailingSlash(supabaseUrl)}/functions/v1/register-launch-interest`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${publishableKey}`,
          apikey: publishableKey,
        },
        body: JSON.stringify({
          email: normalizedEmail,
          source: LAUNCH_INTEREST_SOURCE,
          promotion: LAUNCH_PROMOTION,
        }),
      });

      const responseText = await response.text();
      let responseBody: { status?: string; code?: string } | null = null;

      try {
        responseBody = responseText ? JSON.parse(responseText) : null;
      } catch {
        responseBody = null;
      }

      const resultStatus = responseBody?.status || responseBody?.code || responseText.replace(/^"|"$/g, "");

      if (!response.ok) {
        setFormStatus(resultStatus === "invalid_email" ? "invalid_email" : "error");
        return;
      }

      setFormStatus(resultStatus === "already_registered" ? "already_registered" : "registered");
      setEmail(normalizedEmail);
    } catch {
      setFormStatus("error");
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#031824] text-[#f4fafb]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_16%,rgba(119,194,235,0.16),transparent_28rem),radial-gradient(circle_at_82%_20%,rgba(6,77,116,0.26),transparent_34rem),linear-gradient(135deg,#031824_0%,#041f30_48%,#062536_100%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(119,194,235,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(119,194,235,0.05)_1px,transparent_1px)] bg-[size:72px_72px] opacity-60" />

      <section className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1180px] flex-col px-5 py-8 sm:px-8 lg:px-0">
        <header className="flex items-center justify-between gap-4">
          <a href="/" className="inline-flex items-center gap-2 text-[#77C2EB] focus:outline-none focus:ring-4 focus:ring-[#77C2EB]/20">
            <span className="grid h-11 w-11 place-items-center">
              <img src="/movere-logo.png" alt="" className="h-full w-full object-contain drop-shadow-[0_8px_18px_rgba(119,194,235,0.2)]" />
            </span>
            <span>
              <span className="block text-xl font-semibold leading-none tracking-[-0.02em]">MOVERE</span>
              <span className="block text-[8px] font-normal uppercase tracking-[0.26em] text-[#8EA8AD]">fitness tech</span>
            </span>
          </a>

          <span className="inline-flex items-center gap-2 rounded-full border border-[#77C2EB]/24 bg-[#06131f]/72 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#77C2EB] backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-[#77C2EB]" />
            {copy.statusBadge}
          </span>
        </header>

        <div className="grid flex-1 gap-12 py-14 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:py-10">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#77C2EB]/18 bg-[#06131f]/74 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#77C2EB] shadow-[0_12px_30px_rgba(0,0,0,0.22)] backdrop-blur-md">
              <HugeIcon name="rocket-01" className="text-base" />
              {copy.eyebrow}
            </div>

            <h1 className="mt-7 max-w-3xl text-[clamp(2.1rem,5.6vw,4.65rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-white">
              {copy.headline}
            </h1>

            <p className="mt-6 max-w-2xl text-sm font-normal leading-7 text-[#c3d6de] sm:text-base">
              {copy.supporting}
            </p>

            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label={copy.countdownAria}>
              {countdownItems.map((item) => (
                <div key={item.label} className="rounded-2xl border border-[#154258] bg-[#06131f]/82 px-3 py-4 text-center shadow-[0_18px_44px_rgba(0,0,0,0.22)] backdrop-blur-md">
                  <p className="text-3xl font-semibold tabular-nums leading-none text-white sm:text-4xl">{String(item.value).padStart(2, "0")}</p>
                  <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8EA8AD]">{item.label}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="mt-8 rounded-2xl border border-[#154258] bg-[#06131f]/86 p-4 shadow-[0_24px_58px_rgba(0,0,0,0.28)] backdrop-blur-md sm:p-5">
              <label htmlFor="construction-email" className="text-sm font-semibold text-white">
                {copy.formLabel}
              </label>
              <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto]">
                <div className="relative">
                  <HugeIcon name="mail-01" className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-[#77C2EB]" />
                  <input
                    id="construction-email"
                    type="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      if (formStatus !== "loading") setFormStatus("idle");
                    }}
                    placeholder="seuemail@exemplo.com"
                    aria-invalid={formStatus === "invalid_email"}
                    aria-describedby="construction-email-helper construction-email-feedback"
                    className="h-14 w-full rounded-xl border border-[#154258] bg-[#020F17] pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-[#6f8e9b] focus:border-[#77C2EB] focus:ring-4 focus:ring-[#77C2EB]/12"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="inline-flex h-14 items-center justify-center gap-2 rounded-xl bg-[#77C2EB] px-5 text-sm font-semibold text-[#031824] shadow-[0_14px_28px_rgba(119,194,235,0.22)] transition hover:bg-[#a7dcf4] focus:outline-none focus:ring-4 focus:ring-[#77C2EB]/24 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isLoading ? (
                    <>
                      <HugeIcon name="loading-03" className="animate-spin text-base" />
                      {copy.loading}
                    </>
                  ) : (
                    <>
                      {copy.submit}
                      <HugeIcon name="arrow-right-02" className="text-base" />
                    </>
                  )}
                </button>
              </div>
              <p id="construction-email-helper" className="mt-3 text-xs font-normal leading-5 text-[#8EA8AD]">
                {copy.formHelper}
              </p>
              <div id="construction-email-feedback" aria-live="polite" className="mt-3 min-h-5">
                {statusMessage && (
                  <p className={`flex items-start gap-2 text-sm font-semibold leading-5 ${isSuccess ? "text-emerald-300" : "text-[#ffb4c8]"}`}>
                    <HugeIcon name={isSuccess ? "tick-02" : "alert-circle"} className="mt-0.5 text-base" />
                    <span>{statusMessage}</span>
                  </p>
                )}
              </div>
            </form>

            <div className="mt-6 rounded-2xl border border-[#154258] bg-[#06131f]/64 p-4 backdrop-blur-md">
              <p className="text-sm leading-6 text-[#c3d6de]">{copy.socialText}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-300/24 bg-emerald-300/10 px-4 py-3 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-300/16 focus:outline-none focus:ring-4 focus:ring-emerald-300/14"
                >
                  <HugeIcon name="whatsapp" className="text-lg" />
                  {copy.whatsapp}
                </a>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#77C2EB]/24 bg-[#77C2EB]/10 px-4 py-3 text-sm font-semibold text-[#b9e7fb] transition hover:bg-[#77C2EB]/16 focus:outline-none focus:ring-4 focus:ring-[#77C2EB]/14"
                >
                  <HugeIcon name="instagram" className="text-lg" />
                  {copy.instagram}
                </a>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
            className="relative mx-auto min-h-[360px] w-full max-w-[540px] lg:min-h-[520px]"
            aria-hidden="true"
          >
            <div className="absolute inset-6 rounded-[2.5rem] border border-[#77C2EB]/14 bg-[#06131f]/72 shadow-[0_34px_90px_rgba(0,0,0,0.38)] backdrop-blur-md" />
            <div className="absolute left-6 right-6 top-16 h-64 rounded-full bg-[#77C2EB]/16 blur-[70px]" />

            {showComingSoonVisual ? (
              <img
                src="/site-assets/coming-soon/coming-soon.svg"
                alt=""
                onError={() => setShowComingSoonVisual(false)}
                className="absolute right-0 top-2 w-[82%] max-w-[440px] drop-shadow-[0_28px_54px_rgba(0,0,0,0.36)]"
              />
            ) : (
              <div className="absolute right-8 top-12 grid h-56 w-56 place-items-center rounded-[2rem] border border-[#77C2EB]/16 bg-[#020F17] text-[#77C2EB]">
                <HugeIcon name="web-design-01" className="text-6xl" />
              </div>
            )}

            {showWorkersVisual ? (
              <img
                src="/site-assets/coming-soon/construction-workers.svg"
                alt=""
                onError={() => setShowWorkersVisual(false)}
                className="absolute bottom-2 left-0 w-[54%] max-w-[300px] drop-shadow-[0_24px_44px_rgba(0,0,0,0.32)]"
              />
            ) : (
              <div className="absolute bottom-8 left-8 rounded-2xl border border-[#77C2EB]/16 bg-[#020F17] px-5 py-4 text-sm font-semibold text-[#b9e7fb]">
                {copy.fallbackVisual}
              </div>
            )}

            <div className="absolute bottom-12 right-4 max-w-[250px] rounded-2xl border border-[#77C2EB]/18 bg-[#020F17]/90 p-4 shadow-[0_18px_45px_rgba(0,0,0,0.32)] backdrop-blur-md sm:right-8">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#77C2EB]/12 text-[#77C2EB]">
                  <HugeIcon name="security-check" className="text-xl" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-white">{copy.valueTitle}</p>
                  <p className="mt-1 text-[11px] leading-4 text-[#8EA8AD]">{copy.valueText}</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
