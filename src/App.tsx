import { useState, useEffect, type ReactNode } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { ProPromotionalSignupModal } from "./components/ProPromotionalSignupModal";
import { ConstructionPage } from "./components/ConstructionPage";
import { HugeIcon } from "./components/HugeIcon";
import { ProofSection } from "./components/ProofSection";
import { getProfessionalAppUrl } from "./services/proPromotionalSignup";

type CardItem = {
  title: string;
  text: string;
  icon: string;
};

const navItems = [
  { label: "Serviços", href: "#servicos" },
  { label: "Sobre", href: "#sobre" },
  { label: "Novidades", href: "#novidades" },
  { label: "Planos", href: "#planos" },
];

// Future proof section.
// Keep disabled until real videos and screenshots are available.
// To enable: add the assets under public/site-assets/proofs and set SHOW_PROOF_SECTION to true.
const SHOW_PROOF_SECTION = false;

// Optional launch mode.
// Keep false so the homepage stays unchanged; /em-construcao is always available as a standalone route.
const SHOW_CONSTRUCTION_AS_HOME = false;

const featureCards: CardItem[] = [
  {
    title: "Painel profissional",
    text: "Controle a rotina, a receita, alunos em atraso e entregas importantes em tempo real.",
    icon: "security-check",
  },
  {
    title: "App do aluno",
    text: "Uma área simples para treino, evolução, check-ins e acompanhamento de metas.",
    icon: "activity-01",
  },
  {
    title: "Fluxos automatizados",
    text: "Base preparada para anamnese, pagamentos, avisos e futuras integrações.",
    icon: "rocket-01",
  },
];

const plans = [
  {
    name: "PLUS",
    monthlyPrice: 89.90,
    annualPrice: 988.90,
    description: "Organização profissional para consultorias em crescimento.",
    features: [
      "Até 20 alunos",
      "Anamnese",
      "Treinos",
      "Nutrição",
      "Financeiro",
      "Progresso",
      "Branding não incluído",
      "Retenção/Radar não incluído",
    ],
  },
  {
    name: "PRO",
    monthlyPrice: 119.90,
    annualPrice: 1318.90,
    description: "O plano mais completo para escalar com marca, retenção e alunos ilimitados.",
    features: [
      "Alunos ilimitados",
      "Branding incluído",
      "Retenção/Radar incluído",
      "Anamnese personalizada",
      "Treinos",
      "Nutrição",
      "Financeiro",
      "Progresso",
    ],
    highlighted: true,
  },
];

const reveal: Variants = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
};

const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

function Section({ id, children, className = "" }: { id?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`relative z-10 mx-auto w-full max-w-[1180px] px-5 sm:px-8 lg:px-0 ${className}`}>
      {children}
    </section>
  );
}

function Navbar({ onOpenPromotional }: { onOpenPromotional: () => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [loginNotice, setLoginNotice] = useState(false);
  const professionalAppUrl = getProfessionalAppUrl();

  const handleSafeLoginFallback = () => {
    setLoginNotice(true);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[#e2ebf2] bg-white/95 shadow-[0_4px_18px_rgba(10,42,67,0.08)] backdrop-blur-2xl">
      <div className="relative mx-auto flex w-full max-w-[1100px] items-center justify-between px-5 py-3 sm:px-8 lg:px-0">
        <a href="#inicio" className="flex items-center gap-2 text-[#064d74]">
          <span className="grid h-11 w-11 place-items-center">
            <img src="/movere-logo.png" alt="" className="h-full w-full object-contain drop-shadow-[0_8px_18px_rgba(6,77,116,0.24)]" />
          </span>
          <span className="leading-none">
            <span className="block text-xl font-semibold tracking-[-0.02em]">MOVERE</span>
            <span className="block text-[8px] font-normal uppercase tracking-[0.26em]">fitness tech</span>
          </span>
        </a>

        <nav className="hidden items-center gap-8 md:flex">
          {navItems.map((item) => (
            <a key={item.href} href={item.href} className="text-sm font-normal text-[#03334e] hover:text-[#064d74]">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-4 sm:flex">
          {professionalAppUrl ? (
            <a href={professionalAppUrl} className="rounded-xl bg-[#e8f2fa] px-5 py-3 text-sm font-normal text-[#064d74]">
              Entrar
            </a>
          ) : (
            <button type="button" onClick={handleSafeLoginFallback} className="rounded-xl bg-[#e8f2fa] px-5 py-3 text-sm font-normal text-[#064d74]">
              Entrar
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setLoginNotice(false);
              onOpenPromotional();
            }}
            className="rounded-xl bg-[#064d74] px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_22px_rgba(6,77,116,0.24)]"
          >
            Comece por R$ 2,99
          </button>
        </div>

        {loginNotice && (
          <div role="status" className="absolute right-8 top-[calc(100%+8px)] hidden max-w-xs rounded-2xl border border-[#d6e6f2] bg-white px-4 py-3 text-xs font-semibold leading-5 text-[#064d74] shadow-[0_18px_45px_rgba(45,76,112,0.16)] sm:block">
            O acesso ao painel profissional ainda não está configurado neste site.
          </div>
        )}

        <button
          type="button"
          aria-label={isOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={isOpen}
          onClick={() => setIsOpen((value) => !value)}
          className="grid h-11 w-11 place-items-center rounded-xl border border-[#d6e6f2] bg-[#e8f2fa] text-[#03334e] md:hidden"
        >
          <HugeIcon name={isOpen ? "cancel-01" : "menu-01"} className="text-xl" />
        </button>
      </div>

      {isOpen && (
        <motion.nav
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-5 mb-4 grid gap-2 rounded-2xl border border-[#e2ebf2] bg-white p-3 shadow-[0_24px_70px_rgba(10,42,67,0.12)] md:hidden"
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => {
                setIsOpen(false);
                setLoginNotice(false);
              }}
              className="rounded-xl px-4 py-3 text-center text-sm font-normal text-[#03334e] hover:bg-[#e8f2fa] hover:text-[#064d74]"
            >
              {item.label}
            </a>
          ))}
          {professionalAppUrl ? (
            <a href={professionalAppUrl} onClick={() => setIsOpen(false)} className="rounded-xl bg-[#e8f2fa] px-4 py-3 text-center text-sm font-semibold text-[#064d74]">
              Entrar
            </a>
          ) : (
            <button type="button" onClick={handleSafeLoginFallback} className="rounded-xl bg-[#e8f2fa] px-4 py-3 text-center text-sm font-semibold text-[#064d74]">
              Entrar
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              setLoginNotice(false);
              onOpenPromotional();
            }}
            className="rounded-xl bg-[#064d74] px-4 py-3 text-center text-sm font-semibold text-white"
          >
            Comece por R$ 2,99
          </button>
          {loginNotice && (
            <p role="status" className="rounded-xl bg-[#f0f6fa] px-4 py-3 text-center text-xs font-semibold leading-5 text-[#064d74]">
              O acesso ao painel profissional ainda não está configurado neste site.
            </p>
          )}
        </motion.nav>
      )}
    </header>
  );
}

function LightHeroMockup() {
  const phones = [
    {
      title: "Treinos",
      subtitle: "Plano da semana",
      stat: "5 blocos",
      tilt: "lg:-rotate-[8deg] lg:translate-y-10",
      bars: [72, 45, 86],
      imageSrc: "/site-assets/hero-phone-branding.jpg",
      imageAlt: "App MOVERE com branding profissional",
    },
    {
      title: "Progresso",
      subtitle: "Evolução ativa",
      stat: "Visível",
      tilt: "lg:z-20 lg:scale-110",
      bars: [48, 70, 92],
      imageSrc: "/site-assets/hero-phone-dashboard.png",
      imageAlt: "Dashboard profissional MOVERE no app",
    },
    {
      title: "Painel do Treinador",
      subtitle: "Receita prevista",
      stat: "R$ 4.528",
      tilt: "lg:rotate-[8deg] lg:translate-y-10",
      bars: [58, 78, 66],
      imageSrc: "/site-assets/hero-phone-workouts.png",
      imageAlt: "Tela de treinos MOVERE no app",
    },
  ];

  return (
    <div className="relative mx-auto mt-12 min-h-[620px] w-full max-w-[1120px] overflow-hidden sm:mt-16 lg:min-h-[500px]">
      <div className="absolute inset-x-0 bottom-0 h-[78%] rounded-t-[3rem] bg-[linear-gradient(180deg,#f0f6fa_0%,#dbe7f0_100%)]" />
      <div className="absolute left-1/2 top-16 h-[360px] w-[360px] -translate-x-1/2 rounded-full bg-[#d6e6f2] blur-3xl" />

      <div className="absolute left-5 top-10 z-30 hidden rounded-2xl bg-white px-5 py-4 text-left shadow-[0_18px_40px_rgba(45,76,112,0.14)] md:block">
        <p className="text-xs font-semibold text-[#064d74]">Treino publicado</p>
        <p className="mt-1 text-[11px] font-normal text-[#5c6b84]">Aluno recebe tudo no app</p>
      </div>
      <div className="absolute right-6 top-20 z-30 hidden rounded-2xl bg-[#03334e] px-5 py-4 text-left text-white shadow-[0_18px_40px_rgba(6,77,116,0.22)] md:block">
        <p className="text-xs font-semibold text-[#53b1e9]">Gestão profissional</p>
        <p className="mt-1 text-[11px] font-normal text-white/68">Monitore o progresso do time</p>
      </div>
      <div className="absolute bottom-16 left-1/2 z-30 hidden -translate-x-1/2 rounded-2xl bg-white px-5 py-4 text-center shadow-[0_18px_40px_rgba(45,76,112,0.14)] md:block">
        <p className="text-xs font-semibold text-[#064d74]">Gamificação ativa</p>
        <p className="mt-1 text-[11px] font-normal text-[#5c6b84]">XP e consistência em dia</p>
      </div>
      <div className="absolute bottom-32 left-8 z-30 hidden rounded-2xl bg-white px-5 py-4 text-left shadow-[0_18px_40px_rgba(45,76,112,0.14)] lg:block">
        <p className="text-xs font-semibold text-[#064d74]">Treino do dia</p>
        <p className="mt-1 text-[11px] font-normal text-[#5c6b84]">Metas fáceis de seguir no app</p>
      </div>
      <div className="absolute bottom-28 right-10 z-30 hidden rounded-2xl bg-white px-5 py-4 text-left shadow-[0_18px_40px_rgba(45,76,112,0.14)] lg:block">
        <p className="text-xs font-semibold text-[#064d74]">Métricas gerais</p>
        <p className="mt-1 text-[11px] font-normal text-[#5c6b84]">Nível médio e medalhas ganhas</p>
      </div>
      <div className="absolute left-1/2 top-0 z-30 hidden -translate-x-1/2 rounded-2xl bg-[#03334e] px-5 py-4 text-center text-white shadow-[0_18px_40px_rgba(6,77,116,0.22)] lg:block">
        <p className="text-xs font-semibold text-[#53b1e9]">Meta semanal batida</p>
        <p className="mt-1 text-[11px] font-normal text-white/68">Aluno ganhou XP</p>
      </div>

      <div className="relative z-20 grid gap-6 px-6 pt-10 sm:px-10 lg:grid-cols-3 lg:items-start lg:px-20">
        {phones.map((phone) => (
          <div key={phone.title} className={`mx-auto w-[230px] rounded-[2.2rem] border-[8px] border-[#20242c] bg-[#20242c] shadow-[0_28px_65px_rgba(25,45,86,0.25)] transition ${phone.tilt}`}>
            <div className="overflow-hidden rounded-[1.55rem] bg-white">
              <img
                src={phone.imageSrc}
                alt={phone.imageAlt}
                className="block h-auto w-full object-cover"
              />
            </div>

            <p className="mt-4 text-center text-sm font-semibold text-[#102a43]">{phone.title}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Hero({ onOpenPromotional }: { onOpenPromotional: () => void }) {
  return (
    <section id="inicio" className="relative z-10 min-h-screen overflow-hidden bg-white pt-24 text-[#03334e] sm:pt-28">
      <motion.div initial={false} animate="visible" variants={stagger} className="mx-auto max-w-[1180px] px-5 text-center sm:px-8 lg:px-0">
        <motion.p variants={reveal} className="mb-5 text-xs font-semibold uppercase tracking-[0.24em] text-[#5a6e85]">
          MOVERE para consultorias fitness
        </motion.p>
        <motion.h1
          variants={reveal}
          className="mx-auto max-w-[min(900px,100%)] break-words px-1 text-[clamp(2.05rem,3.7vw,3.85rem)] font-semibold leading-[1.18] tracking-[-0.03em] text-[#03334e]"
        >
          Organize treinos, alunos e pagamentos em uma experiência digital com a sua marca.
        </motion.h1>
        <motion.p variants={reveal} className="mx-auto mt-7 max-w-[760px] text-sm font-normal leading-6 text-[#3a5966] sm:text-base">
          A MOVERE centraliza a rotina da sua consultoria para você acompanhar evolução, engajamento e receita sem depender de várias ferramentas soltas.
        </motion.p>
        <motion.div variants={reveal} className="mt-9 flex flex-wrap justify-center gap-4">
          <button
            type="button"
            onClick={onOpenPromotional}
            className="rounded-xl bg-[#064d74] px-7 py-4 text-base font-semibold text-white shadow-[0_14px_28px_rgba(6,77,116,0.24)]"
          >
            Comece com PRO por R$ 2,99
          </button>
          <a href="#servicos" className="rounded-xl bg-[#e8f2fa] px-7 py-4 text-base font-normal text-[#03334e]">
            Ver recursos
          </a>
        </motion.div>
      </motion.div>
      <LightHeroMockup />
    </section>
  );
}

function ServicesSection({ onOpenPromotional }: { onOpenPromotional: () => void }) {
  const serviceTiles = [
    { label: "Acompanhar treinos", icon: "clipboard", tone: "bg-[#d6e6f2] text-[#03334e]" },
    { label: "Feedbacks", icon: "activity-01", tone: "bg-[#e8f2fa] text-[#064d74]" },
    { label: "Progresso", icon: "chart-line-data-01", tone: "bg-[#b3d4ec] text-[#03334e]" },
    { label: "Pagamentos", icon: "wallet-03", tone: "bg-[#f2f7fa] text-[#064d74]" },
    { label: "Biblioteca", icon: "dumbbell-01", tone: "bg-[#d6e6f2] text-[#064d74]" },
  ];

  return (
    <section id="servicos" className="relative z-10 bg-white py-20 text-[#102a43] sm:py-24">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={stagger}
        className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 lg:px-0"
      >
        <div className="grid gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
          <motion.div variants={reveal} className="relative mx-auto min-h-[430px] w-full max-w-[460px]">
            <div className="absolute left-0 top-0 h-[360px] w-[76%] overflow-hidden rounded-2xl bg-[linear-gradient(145deg,#f0f4f8,#dce3eb)] shadow-[0_22px_55px_rgba(35,55,92,0.12)]">
              <img
                src="/pointing-woman.png"
                alt="Profissional Movere"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute right-0 top-24 z-20 w-[200px] rounded-[2rem] border-[8px] border-[#20242c] bg-white shadow-[0_22px_50px_rgba(35,55,92,0.24)]">
              <div className="overflow-hidden rounded-[1.45rem] bg-white">
                <div className="bg-[linear-gradient(135deg,#03334e,#064d74)] px-4 pb-5 pt-4 text-white">
                  <div className="mb-4 flex items-center justify-between text-[10px]">
                    <span>16:45</span>
                    <HugeIcon name="activity-01" className="text-sm" />
                  </div>
                  <p className="text-xs font-normal">Painel</p>
                </div>
                <div className="space-y-3 p-4">
                  <div className="rounded-xl border border-[#e2ebf2] p-3">
                    <div className="mb-3 flex justify-between text-[11px]">
                      <span>Retenção ativa</span>
                      <span className="font-semibold">Em dia</span>
                    </div>
                    <div className="grid h-20 grid-cols-3 items-end gap-3">
                      {[45, 70, 92].map((height, index) => (
                        <span
                          key={height}
                          className={`mx-auto w-3 rounded-t-full ${index === 2 ? "bg-[#064d74]" : "bg-[#d6e6f2]"}`}
                          style={{ height: `${height}%` }}
                        />
                      ))}
                    </div>
                  </div>
                  {["Treino enviado", "Pagamento registrado", "Feedback pendente"].map((item) => (
                    <div key={item} className="flex items-center justify-between rounded-lg bg-[#f4f8fc] px-3 py-2 text-[10px] text-[#4b5574]">
                      <span>{item}</span>
                      <HugeIcon name="tick-02" className="text-xs text-[#064d74]" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
          <motion.div variants={stagger}>
            <motion.p variants={reveal} className="text-sm font-semibold uppercase tracking-[0.18em] text-[#064d74]">
              Serviços
            </motion.p>
            <motion.h2 variants={reveal} className="mt-4 max-w-xl text-3xl font-semibold leading-tight text-[#102a43] sm:text-5xl">
              Da entrega dos treinos aos pagamentos, sua consultoria em um fluxo só.
            </motion.h2>
            <motion.div variants={reveal} className="mt-7 grid gap-4">
              {["Profissionalize sua entrega e ganhe tempo na rotina.", "Ofereça uma experiência premium sem perder controle operacional."].map((item) => (
                <div key={item} className="flex gap-3 text-sm font-semibold leading-6 text-[#102a43]">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#d6e6f2] text-[#064d74]">
                    <HugeIcon name="tick-02" className="text-sm" />
                  </span>
                  {item}
                </div>
              ))}
            </motion.div>
            <motion.div variants={reveal} className="mt-7 space-y-5 text-sm font-normal leading-7 text-[#535f73]">
              <p>Chega de misturar planilhas, mensagens soltas e cobranças manuais. A MOVERE concentra o essencial para acompanhar alunos, publicar treinos e manter a operação previsível.</p>
              <p>Você economiza horas de gestão e entrega mais valor com acompanhamento, relatórios, biblioteca de exercícios e controle financeiro no mesmo lugar.</p>
            </motion.div>
          </motion.div>
        </div>
        <motion.div variants={reveal} className="mx-auto mt-16 max-w-3xl text-center">
          <h3 className="text-2xl font-semibold leading-tight text-[#102a43] sm:text-3xl">Feito para quem vive de consultoria online.</h3>
          <p className="mx-auto mt-4 max-w-2xl text-sm font-normal leading-6 text-[#535f73]">
            Recursos pensados para resolver dores reais de quem atende alunos pela internet.
          </p>
        </motion.div>
        <motion.div variants={reveal} className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-5">
          {serviceTiles.map((item) => {
            return (
              <div key={item.label} className="flex flex-col items-center text-center">
                <span className={`grid h-16 w-16 place-items-center rounded-2xl ${item.tone}`}>
                  <HugeIcon name={item.icon} className="text-3xl" />
                </span>
                <p className="mt-4 max-w-[120px] text-sm font-semibold leading-5 text-[#102a43]">{item.label}</p>
              </div>
            );
          })}
        </motion.div>

        <motion.div
          variants={reveal}
          className="relative mt-16 overflow-hidden rounded-[2rem] bg-[linear-gradient(135deg,#03334e_0%,#064d74_52%,#53b1e9_100%)] px-6 py-8 text-white shadow-[0_28px_80px_rgba(6, 77, 116, 0.24)] sm:px-12 sm:py-10 lg:min-h-[300px]"
        >
          <div className="absolute inset-0 opacity-35">
            <span className="absolute left-[-8%] top-[-18%] h-[420px] w-28 rotate-[32deg] bg-[#d6e6f2]/35 blur-sm" />
            <span className="absolute left-[18%] top-[-24%] h-[460px] w-40 rotate-[32deg] bg-[#53b1e9]/35 blur-sm" />
            <span className="absolute right-[18%] top-[-26%] h-[470px] w-44 rotate-[32deg] bg-[#03334e]/45 blur-sm" />
            <span className="absolute right-[-5%] top-[-18%] h-[420px] w-36 rotate-[32deg] bg-[#064d74]/55 blur-sm" />
          </div>

          <div className="relative z-10 grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
            <div className="max-w-xl">
              <h3 className="text-2xl font-semibold leading-tight sm:text-3xl">
                Transforme sua consultoria em uma operação mais profissional, lucrativa e fácil de gerenciar.
              </h3>
              <p className="mt-5 text-sm font-normal leading-7 text-white/82">
                Com a MOVERE, você entrega treinos, acompanha progresso, organiza pagamentos e cria uma experiência premium com menos esforço.
              </p>
              <button
                type="button"
                onClick={onOpenPromotional}
                className="mt-7 inline-flex rounded-xl bg-white px-6 py-3 text-sm font-semibold text-[#064d74] shadow-[0_16px_30px_rgba(0,0,0,0.16)]"
              >
                Começar PRO Promocional
              </button>
            </div>

            <div className="relative hidden min-h-[230px] lg:block">
              <img
                src="/gym-couple.jpg"
                alt="Profissionais Movere"
                className="absolute right-[-48px] bottom-[-40px] h-[360px] w-[420px] object-cover pointer-events-none z-0"
                style={{
                  maskImage: 'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.6) 12%, black 28%, black 85%, transparent 100%)',
                  WebkitMaskImage: 'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.6) 12%, black 28%, black 85%, transparent 100%)'
                }}
              />

              <div className="absolute right-[250px] top-20 w-[210px] rounded-xl bg-white px-4 py-3 text-[#102a43] shadow-[0_18px_34px_rgba(0,0,0,0.18)] z-10">
                <p className="text-xs font-semibold">Engajamento semanal</p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#d6e6f2]">
                  <div className="h-full w-[72%] rounded-full bg-[#064d74]" />
                </div>
              </div>

              <div className="absolute bottom-4 right-0 flex items-center gap-3 rounded-xl bg-white px-4 py-3 text-[#102a43] shadow-[0_18px_34px_rgba(0,0,0,0.18)] z-10">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-[#d6e6f2] text-[#064d74]">
                  <HugeIcon name="tick-02" className="text-xl" />
                </span>
                <div>
                  <p className="text-xs font-semibold">Aluno acompanhado</p>
                  <p className="text-[10px] font-normal text-[#5c6b84]">Rotina organizada</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}

function Card({ card }: { card: CardItem }) {
  return (
    <motion.article variants={reveal} className="rounded-xl border border-[var(--accent)]/16 bg-white/[0.04] p-6">
      <div className="mb-5 grid h-12 w-12 place-items-center rounded-full bg-[var(--accent)]/12 text-[var(--accent)]">
        <HugeIcon name={card.icon} className="text-2xl" />
      </div>
      <h3 className="text-xl font-normal text-white">{card.title}</h3>
      <p className="mt-4 text-sm font-normal leading-7 text-white/52">{card.text}</p>
    </motion.article>
  );
}

function AboutSection() {
  return (
    <section id="sobre" className="relative z-10 bg-[#f0f6fa] py-20 text-[#102a43] sm:py-24">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={stagger}
        className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 lg:px-0"
      >
        <div className="grid gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:items-center">
          <motion.div variants={stagger}>
            <motion.p variants={reveal} className="text-sm font-semibold uppercase tracking-[0.18em] text-[#064d74]">
              Sobre a MOVERE
            </motion.p>
            <motion.h2 variants={reveal} className="mt-4 max-w-xl text-3xl font-semibold leading-tight text-[#102a43] sm:text-5xl">
              Criada para transformar atendimento online em uma operação clara.
            </motion.h2>
            <motion.p variants={reveal} className="mt-6 max-w-xl text-sm font-normal leading-7 text-[#535f73]">
              A MOVERE nasceu para tirar consultorias fitness do improviso. Em vez de espalhar treinos, cobranças e acompanhamento em ferramentas diferentes, você passa a operar tudo em um fluxo visual, rastreável e profissional.
            </motion.p>

            <motion.div variants={reveal} className="mt-7 grid gap-4">
              {[
                "Menos tempo administrando tarefas repetidas.",
                "Mais clareza sobre progresso, pagamentos e retenção.",
                "Uma experiência mais organizada para o aluno.",
              ].map((item) => (
                <div key={item} className="flex gap-3 text-sm font-semibold leading-6 text-[#102a43]">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#d6e6f2] text-[#064d74]">
                    <HugeIcon name="tick-02" className="text-sm" />
                  </span>
                  {item}
                </div>
              ))}
            </motion.div>

            <motion.div variants={reveal} className="mt-9 grid gap-4 sm:grid-cols-3">
              {[
                ["Treinos organizados", "Entregas centralizadas para a rotina da consultoria."],
                ["Evolução visível", "Acompanhamento mais claro para cada aluno."],
                ["Retenção com processo", "Sinais e fluxos para manter o relacionamento ativo."],
              ].map(([title, text]) => (
                <div key={title} className="rounded-xl bg-white p-5 text-center shadow-[0_16px_36px_rgba(45,76,112,0.08)]">
                  <p className="text-lg font-semibold leading-tight text-[#064d74]">{title}</p>
                  <p className="mt-2 text-xs font-normal leading-5 text-[#5c6b84]">{text}</p>
                </div>
              ))}
            </motion.div>
          </motion.div>

          <motion.div variants={reveal} className="relative mx-auto min-h-[470px] w-full max-w-[480px]">
            <div className="absolute inset-x-6 top-8 h-[360px] rounded-[2rem] bg-[linear-gradient(160deg,#ffffff,#e2ecf2)] shadow-[0_24px_70px_rgba(45,76,112,0.14)]" />
            <div className="absolute left-0 top-0 w-[290px] rounded-2xl bg-white p-5 shadow-[0_18px_45px_rgba(45,76,112,0.14)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-normal text-[#5c6b84]">Resumo do mês</p>
                  <p className="mt-1 text-2xl font-semibold text-[#102a43]">R$ 4.528</p>
                </div>
                <span className="grid h-11 w-11 place-items-center rounded-full bg-[#d6e6f2] text-[#064d74]">
                  <HugeIcon name="bar-chart" className="text-xl" />
                </span>
              </div>
              <div className="mt-6 grid h-28 grid-cols-5 items-end gap-3">
                {[45, 62, 54, 78, 92].map((height, index) => (
                  <span
                    key={height}
                    className={`rounded-t-full ${index === 4 ? "bg-[#064d74]" : "bg-[#b3d4ec]"}`}
                    style={{ height: `${height}%` }}
                  />
                ))}
              </div>
            </div>

            <div className="absolute right-0 top-28 w-[250px] rounded-2xl bg-[#03334e] p-5 text-white shadow-[0_22px_55px_rgba(6,77,116,0.22)]">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">Retenção ativa</p>
                <HugeIcon name="award-01" className="text-xl text-[#53b1e9]" />
              </div>
              <p className="mt-5 text-2xl font-semibold leading-tight">Relacionamento em dia</p>
              <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/16">
                <div className="h-full w-3/4 rounded-full bg-[#53b1e9]" />
              </div>
              <p className="mt-4 text-xs font-normal leading-5 text-white/70">Acompanhamento contínuo de treinos, feedbacks e pagamentos.</p>
            </div>

            <div className="absolute bottom-8 left-8 right-8 rounded-2xl bg-white p-5 shadow-[0_18px_45px_rgba(45,76,112,0.14)]">
              <p className="text-sm font-semibold text-[#102a43]">Fluxo de atendimento</p>
              <div className="mt-5 grid gap-3">
                {[
                  { label: "Treino publicado", icon: "clipboard" },
                  { label: "Feedback recebido", icon: "activity-01" },
                  { label: "Pagamento confirmado", icon: "security-check" },
                ].map((item) => {
                  return (
                    <div key={item.label} className="flex items-center justify-between rounded-xl bg-[#f0f5fa] px-4 py-3 text-sm text-[#535f73]">
                      <span>{item.label}</span>
                      <HugeIcon name={item.icon} className="text-base text-[#064d74]" />
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}

function BrandingSection() {
  const brandingFeatures = [
    {
      title: "Identidade Visual Completa",
      text: "Defina seu logotipo e as cores primárias e secundárias do sistema em poucos cliques. O painel muda instantaneamente para refletir o seu branding.",
      icon: "paint-board",
    },
    {
      title: "App do Aluno Exclusivo",
      text: "Seu aluno treina em um ambiente personalizado que leva apenas a sua marca. Nada de misturar o seu trabalho com plataformas genéricas.",
      icon: "smart-phone-01",
    },
    {
      title: "Valor Percebido Elevado",
      text: "Ao entregar um sistema próprio de alta tecnologia, você se posiciona como uma autoridade e pode justificar cobranças superiores pelos seus planos.",
      icon: "security-check",
    },
    {
      title: "Retenção e Orgulho do Time",
      text: "Um ambiente profissional gera engajamento e fidelidade. Seus alunos terão orgulho de fazer check-in e compartilhar a sua marca nas redes sociais.",
      icon: "activity-01",
    },
  ];

  const renderBrandingStatusBadge = (className = "") => (
    <div className={`absolute z-50 flex items-center gap-2 rounded-full border border-emerald-300/25 bg-[#062f24]/90 px-3 py-2 text-[10px] font-semibold text-[#f4fafb] shadow-[0_14px_28px_rgba(0,0,0,0.36)] backdrop-blur-md sm:px-3.5 sm:text-[11px] ${className}`}>
      <motion.span
        aria-hidden="true"
        animate={{ scale: [1, 1.12, 1], opacity: [1, 0.7, 1] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.72)]"
      />
      <span>Identidade Visual Ativa</span>
    </div>
  );

  return (
    <section id="branding" className="relative z-10 bg-[#031824] py-20 text-[#f4fafb] sm:py-24 overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute left-[-10%] top-[-10%] h-[400px] w-[400px] rounded-full bg-[#064D74]/20 blur-[100px] pointer-events-none" />
      <div className="absolute right-[-10%] bottom-[-10%] h-[400px] w-[400px] rounded-full bg-[#77C2EB]/10 blur-[100px] pointer-events-none" />

      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={stagger}
        className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 lg:px-0"
      >
        <div className="grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <motion.div variants={stagger} className="flex flex-col justify-center">
            <motion.p variants={reveal} className="text-sm font-semibold uppercase tracking-[0.18em] text-[#77C2EB]">
              White Label & Personalização
            </motion.p>
            <motion.h2 variants={reveal} className="mt-4 max-w-xl text-3xl font-semibold leading-[1.15] text-[#f4fafb] sm:text-5xl tracking-[-0.02em]">
              Sua marca. Suas cores. Sua consultoria com cara de startup.
            </motion.h2>
            <motion.p variants={reveal} className="mt-6 max-w-xl text-sm font-normal leading-7 text-[#8EA8AD] sm:text-base">
              Deixe o amadorismo das planilhas e das mensagens soltas de lado. Personalize o painel profissional e o aplicativo do aluno com seu próprio logotipo e cores, criando um ecossistema digital premium para sua marca decolar.
            </motion.p>

            <motion.div variants={reveal} className="mt-8 grid gap-6 sm:grid-cols-2">
              {brandingFeatures.map((item) => {
                return (
                  <div key={item.title} className="rounded-2xl border border-[#062536] bg-[#020F17]/40 p-5 backdrop-blur-sm">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#062536] text-[#77C2EB]">
                      <HugeIcon name={item.icon} className="text-xl" />
                    </span>
                    <h3 className="mt-4 text-base font-semibold text-[#f4fafb]">{item.title}</h3>
                    <p className="mt-2 text-xs font-normal leading-5 text-[#8EA8AD]">{item.text}</p>
                  </div>
                );
              })}
            </motion.div>

            <motion.div variants={reveal} className="mt-8 flex">
              <a
                href="#planos"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#064D74] hover:bg-[#2B76A0] text-[#f4fafb] px-7 py-4 text-base font-semibold transition-all duration-200 shadow-[0_12px_24px_rgba(6,77,116,0.3)]"
              >
                Quero minha plataforma personalizada
                <HugeIcon name="arrow-right-02" className="text-xl" />
              </a>
            </motion.div>
          </motion.div>

          <motion.div variants={reveal} className="relative mx-auto w-full max-w-[560px] pb-16 lg:pb-20">
            {/* Ambient light glow behind the mockup */}
            <div className="absolute inset-0 bg-gradient-to-tr from-[#064D74]/30 to-[#77C2EB]/20 blur-2xl rounded-[2.5rem] opacity-70 pointer-events-none" />

            {/* Browser Window Mockup */}
            <div className="relative z-10 rounded-2xl border border-[#062536] bg-[#020F17] p-2 shadow-[0_32px_64px_rgba(0,0,0,0.6)]">
              {/* Browser Header Bar */}
              <div className="flex items-center justify-between border-b border-[#062536]/60 px-4 pb-3 pt-2">
                <div className="flex gap-2">
                  <span className="h-3 w-3 rounded-full bg-[#ff5f56]" />
                  <span className="h-3 w-3 rounded-full bg-[#ffbd2e]" />
                  <span className="h-3 w-3 rounded-full bg-[#27c93f]" />
                </div>
                <div className="flex items-center gap-1.5 rounded bg-[#031824] px-4 py-1 text-[10px] text-[#8EA8AD] min-w-[200px] justify-center">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>app.movere.pro/branding</span>
                </div>
                <div className="w-12" /> {/* spacer to balance controls */}
              </div>

              {/* Browser Window Content */}
              <div className="overflow-hidden rounded-b-xl bg-[#10131a] relative">
                <img
                  src="/branding.png"
                  alt="Tela de Configuração de Branding"
                  className="w-full h-auto block object-cover relative z-10 hover:scale-[1.02] transition-transform duration-500"
                />
              </div>
            </div>

            <div className="absolute bottom-5 z-40 hidden w-[176px] rounded-[2rem] border-[7px] border-[#071018] bg-[#071018] shadow-[0_30px_64px_rgba(0,0,0,0.62),0_0_34px_rgba(119,194,235,0.12)] lg:-right-6 lg:block xl:-right-10">
              {renderBrandingStatusBadge("-top-4 left-4")}
              <div className="overflow-hidden rounded-[1.25rem] bg-[#020F17]">
                <img
                  src="/site-assets/hero-phone-branding.jpg"
                  alt="App do aluno com branding profissional"
                  className="block h-auto w-full object-cover object-top"
                />
              </div>
            </div>

            <div className="relative z-40 mx-auto mt-5 w-[210px] rounded-[1.9rem] border-[7px] border-[#071018] bg-[#071018] shadow-[0_24px_50px_rgba(0,0,0,0.45)] sm:w-[224px] lg:hidden">
              {renderBrandingStatusBadge("-top-3 left-3")}
              <div className="overflow-hidden rounded-[1.25rem] bg-[#020F17]">
                <img
                  src="/site-assets/hero-phone-branding.jpg"
                  alt="App do aluno com branding profissional"
                  className="block h-auto w-full object-cover object-top"
                />
              </div>
            </div>

            {/* Micro-interaction badge at bottom-left */}
            <div className="absolute -left-6 -bottom-6 z-20 hidden sm:flex items-center gap-3 rounded-2xl bg-[#020F17] border border-[#062536] p-4 text-white shadow-[0_20px_40px_rgba(0,0,0,0.4)]">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#064D74]/20 text-[#77C2EB]">
                <HugeIcon name="paint-board" className="text-xl" />
              </span>
              <div>
                <p className="text-xs font-bold text-[#f4fafb]">Visual Premium</p>
                <p className="text-[10px] text-[#8EA8AD] mt-0.5">Escuro, moderno e discreto.</p>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}

function ComparisonSliderSection() {
  return (
    <section id="comparativo" className="relative z-10 bg-[#f7fbfd] py-20 text-[#102a43] sm:py-24">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={stagger}
        className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 lg:px-0"
      >
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <motion.div variants={stagger}>
            <motion.p variants={reveal} className="text-sm font-semibold uppercase tracking-[0.18em] text-[#0b6f6a]">
              Comparativo visual
            </motion.p>
            <motion.h2 variants={reveal} className="mt-4 max-w-xl text-3xl font-semibold leading-tight text-[#102a43] sm:text-5xl">
              Evolução com antes, depois e transição por swipe.
            </motion.h2>
            <motion.p variants={reveal} className="mt-6 max-w-xl text-sm font-normal leading-7 text-[#535f73]">
              Mostre o progresso do aluno com uma comparação fácil de entender, pensada para avaliações, check-ins e entregas premium dentro da consultoria.
            </motion.p>

            <motion.div variants={reveal} className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                { label: "Antes e depois", value: "visual", icon: "split" },
                { label: "Swipe fluido", value: "comparar", icon: "layers-01" },
                { label: "Prova de evolução", value: "compartilhar", icon: "tick-02" },
              ].map((item) => {
                return (
                  <div key={item.label} className="rounded-2xl border border-[#d6e6f2] bg-white p-4 shadow-[0_14px_34px_rgba(45,76,112,0.08)]">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#e1f3ef] text-[#0b6f6a]">
                      <HugeIcon name={item.icon} className="text-xl" />
                    </span>
                    <p className="mt-4 text-sm font-semibold text-[#102a43]">{item.label}</p>
                    <p className="mt-1 text-xs font-normal uppercase tracking-[0.14em] text-[#5c6b84]">{item.value}</p>
                  </div>
                );
              })}
            </motion.div>
          </motion.div>

          <motion.div variants={reveal} className="relative">
            <img
              src="/site-assets/comparison-slider.png"
              alt="Comparativo de evolução antes e depois"
              className="block h-auto w-full rounded-2xl border border-[#d6e6f2] bg-[#e8f2fa] shadow-[0_24px_70px_rgba(45,76,112,0.14)]"
            />
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}

function InstagramShareSection() {
  return (
    <section id="gerador-view" className="relative z-10 bg-[#031824] py-20 text-[#f4fafb] sm:py-24">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={stagger}
        className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 lg:px-0"
      >
        <div className="grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <motion.div variants={reveal} className="relative mx-auto w-full max-w-[410px]">
            <div className="relative mx-auto w-full max-w-[320px] overflow-hidden rounded-[2rem] border-[8px] border-[#071018] bg-[#071018] shadow-[0_30px_80px_rgba(0,0,0,0.5)]">
              <img
                src="/site-assets/instagram-share-view.png"
                alt="Visual de treino pronto para compartilhar no Instagram"
                className="block aspect-[9/16] w-full object-cover object-top"
              />
            </div>
            <div className="absolute -right-1 top-10 hidden items-center gap-2 rounded-2xl border border-[#154258] bg-[#06131f] px-4 py-3 text-xs font-semibold text-[#f4fafb] shadow-[0_18px_40px_rgba(0,0,0,0.35)] sm:flex">
              <HugeIcon name="instagram" className="text-base text-[#77C2EB]" />
              Story pronto
            </div>
          </motion.div>

          <motion.div variants={stagger}>
            <motion.p variants={reveal} className="text-sm font-semibold uppercase tracking-[0.18em] text-[#77C2EB]">
              Gerador de View
            </motion.p>
            <motion.h2 variants={reveal} className="mt-4 max-w-xl text-3xl font-semibold leading-tight text-[#f4fafb] sm:text-5xl">
              Treino entregue com visual pronto para Instagram.
            </motion.h2>
            <motion.p variants={reveal} className="mt-6 max-w-xl text-sm font-normal leading-7 text-[#8EA8AD]">
              Transforme a prescrição em uma imagem compartilhável, com duração, grupo muscular, medalhas e a identidade visual da consultoria em destaque.
            </motion.p>

            <motion.div variants={reveal} className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                { title: "Marca visível", text: "O aluno compartilha a entrega levando a sua identidade junto.", icon: "paint-board" },
                { title: "Prova social", text: "Cada treino vira um ativo de relacionamento e divulgação.", icon: "share-08" },
                { title: "Entrega premium", text: "O visual deixa a rotina mais clara, moderna e memorável.", icon: "sparkles" },
                { title: "Engajamento", text: "Conquistas e medalhas incentivam constância no treino.", icon: "award-01" },
              ].map((item) => {
                return (
                  <div key={item.title} className="rounded-2xl border border-[#154258] bg-[#06131f] p-5">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#0c2c3c] text-[#77C2EB]">
                      <HugeIcon name={item.icon} className="text-xl" />
                    </span>
                    <h3 className="mt-4 text-base font-semibold text-[#f4fafb]">{item.title}</h3>
                    <p className="mt-2 text-xs font-normal leading-5 text-[#8EA8AD]">{item.text}</p>
                  </div>
                );
              })}
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}

function GamifiedProgressSection() {
  return (
    <section id="progresso-gamificado" className="relative z-10 bg-[#f3f8f3] py-20 text-[#102a43] sm:py-24">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={stagger}
        className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 lg:px-0"
      >
        <div className="grid gap-12 lg:grid-cols-[1.04fr_0.96fr] lg:items-center">
          <motion.div variants={stagger}>
            <motion.p variants={reveal} className="text-sm font-semibold uppercase tracking-[0.18em] text-[#3f7f36]">
              Progresso gamificado
            </motion.p>
            <motion.h2 variants={reveal} className="mt-4 max-w-xl text-3xl font-semibold leading-tight text-[#102a43] sm:text-5xl">
              XP, níveis e conquistas para manter o aluno em movimento.
            </motion.h2>
            <motion.p variants={reveal} className="mt-6 max-w-xl text-sm font-normal leading-7 text-[#535f73]">
              Acompanhe consistência, marcos e recompensas em uma experiência simples para o aluno entender onde está e qual é o próximo passo.
            </motion.p>

            <motion.div variants={reveal} className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                ["65", "XP atual"],
                ["N1", "nível do aluno"],
                ["2 dias", "sequência ativa"],
              ].map(([value, label]) => (
                <div key={label} className="rounded-2xl border border-[#cfe3cf] bg-white p-5 shadow-[0_16px_36px_rgba(45,76,112,0.08)]">
                  <p className="text-2xl font-semibold leading-none text-[#3f7f36]">{value}</p>
                  <p className="mt-2 text-xs font-normal uppercase tracking-[0.14em] text-[#5c6b84]">{label}</p>
                </div>
              ))}
            </motion.div>
          </motion.div>

          <motion.div variants={reveal} className="relative mx-auto w-full max-w-[360px]">
            <div className="overflow-hidden rounded-[2rem] border-[8px] border-[#071018] bg-[#071018] shadow-[0_30px_80px_rgba(35,55,92,0.24)]">
              <img
                src="/site-assets/gamified-progress.jpg"
                alt="Tela de progresso gamificado com XP, nível e conquistas"
                className="block h-auto w-full object-cover object-top"
              />
            </div>
            <div className="absolute -left-4 bottom-12 hidden items-center gap-3 rounded-2xl border border-[#cfe3cf] bg-white px-4 py-3 text-[#102a43] shadow-[0_18px_40px_rgba(45,76,112,0.16)] sm:flex">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#e1f0df] text-[#3f7f36]">
                <HugeIcon name="award-01" className="text-xl" />
              </span>
              <div>
                <p className="text-xs font-semibold">Conquista ativa</p>
                <p className="mt-0.5 text-[10px] text-[#5c6b84]">Progresso visível no app</p>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}

function FeaturesSection() {
  return (
    <section id="novidades" className="relative z-10 bg-white py-20 text-[#102a43] sm:py-24">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={stagger}
        className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 lg:px-0"
      >
        <div className="grid gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
          <motion.div variants={stagger}>
            <motion.p variants={reveal} className="text-sm font-semibold uppercase tracking-[0.18em] text-[#064d74]">
              Novidades
            </motion.p>
            <motion.h2 variants={reveal} className="mt-4 max-w-xl text-3xl font-semibold leading-tight text-[#102a43] sm:text-5xl">
              Novos recursos para acompanhar cada aluno com mais precisão.
            </motion.h2>
            <motion.p variants={reveal} className="mt-6 max-w-xl text-sm font-normal leading-7 text-[#535f73]">
              Evoluímos a MOVERE para aproximar gestão, entrega e relacionamento. Agora sua consultoria ganha sinais claros sobre engajamento, progresso e próximas ações.
            </motion.p>

            <motion.div variants={reveal} className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                {
                  title: "Linha do tempo do aluno",
                  text: "Treinos, feedbacks, pagamentos e marcos importantes em uma visão única.",
                  icon: "timeline",
                },
                {
                  title: "Alertas de retenção",
                  text: "Identifique alunos frios antes que eles deixem de responder.",
                  icon: "alert-02",
                },
                {
                  title: "Relatórios de evolução",
                  text: "Mostre progresso com dados simples de ler e compartilhar.",
                  icon: "analytics-01",
                },
                {
                  title: "Biblioteca inteligente",
                  text: "Organize exercícios, modelos e entregas recorrentes com menos retrabalho.",
                  icon: "dumbbell-01",
                },
              ].map((item) => {
                return (
                  <div key={item.title} className="rounded-2xl border border-[#d6e6f2] bg-[#f4f8fc] p-5">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#d6e6f2] text-[#064d74]">
                      <HugeIcon name={item.icon} className="text-xl" />
                    </span>
                    <h3 className="mt-5 text-base font-semibold text-[#102a43]">{item.title}</h3>
                    <p className="mt-3 text-sm font-normal leading-6 text-[#535f73]">{item.text}</p>
                  </div>
                );
              })}
            </motion.div>
          </motion.div>

          <motion.div variants={reveal} className="relative mx-auto min-h-[540px] w-full max-w-[500px]">
            <div className="absolute inset-x-8 top-10 h-[420px] rounded-[2rem] bg-[linear-gradient(145deg,#d6e6f2,#ffffff)] shadow-[0_24px_70px_rgba(45,76,112,0.14)]" />

            <div className="absolute left-0 top-0 w-[300px] rounded-2xl bg-[#03334e] p-5 text-white shadow-[0_24px_60px_rgba(6,77,116,0.22)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-normal text-white/62">Radar de alunos</p>
                  <p className="mt-1 text-2xl font-semibold">24 ativos</p>
                </div>
                <span className="grid h-11 w-11 place-items-center rounded-full bg-[#d6e6f2] text-[#064d74]">
                  <HugeIcon name="user-group" className="text-xl" />
                </span>
              </div>
              <div className="mt-6 space-y-3">
                {[
                  ["Alta aderência", "72%"],
                  ["Precisam de feedback", "18%"],
                  ["Risco de pausa", "10%"],
                ].map(([label, value], index) => (
                  <div key={label} className="rounded-xl bg-white/10 p-3">
                    <div className="flex justify-between text-xs">
                      <span>{label}</span>
                      <span className="font-semibold text-[#53b1e9]">{value}</span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/14">
                      <div
                        className="h-full rounded-full bg-[#53b1e9]"
                        style={{ width: index === 0 ? "72%" : index === 1 ? "18%" : "10%" }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="absolute right-0 top-36 w-[270px] rounded-2xl bg-white p-5 shadow-[0_22px_55px_rgba(45,76,112,0.14)]">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-[#102a43]">Progresso semanal</p>
                <HugeIcon name="bar-chart" className="text-xl text-[#064d74]" />
              </div>
              <div className="mt-6 grid h-28 grid-cols-6 items-end gap-3">
                {[38, 54, 48, 72, 86, 94].map((height, index) => (
                  <span
                    key={height}
                    className={`rounded-t-full ${index > 3 ? "bg-[#064d74]" : "bg-[#b3d4ec]"}`}
                    style={{ height: `${height}%` }}
                  />
                ))}
              </div>
              <p className="mt-4 text-xs font-normal leading-5 text-[#5c6b84]">Evolução atualizada automaticamente conforme entregas e check-ins.</p>
            </div>

            <div className="absolute bottom-4 left-10 right-10 rounded-2xl bg-white p-5 shadow-[0_18px_45px_rgba(45,76,112,0.14)]">
              <p className="text-sm font-semibold text-[#102a43]">Próximas ações</p>
              <div className="mt-4 grid gap-3">
                {["Enviar feedback", "Revisar carga", "Confirmar renovação"].map((item) => (
                  <div key={item} className="flex items-center justify-between rounded-xl bg-[#f0f5fa] px-4 py-3 text-sm text-[#5c6b84]">
                    <span>{item}</span>
                    <HugeIcon name="tick-02" className="text-base text-[#064d74]" />
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}

function PlansSection({ onOpenPromotional }: { onOpenPromotional: () => void }) {
  const [annual, setAnnual] = useState(false);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
  };

  return (
    <section id="planos" className="relative z-10 bg-[#f0f6fa] py-20 text-[#102a43] sm:py-24">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={stagger}
        className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 lg:px-0"
      >
        <motion.div variants={reveal} className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#064d74]">Planos</p>
          <h2 className="mt-4 text-3xl font-semibold leading-tight text-[#102a43] sm:text-5xl">Escolha o ritmo da sua consultoria.</h2>
          <p className="mx-auto mt-5 max-w-xl text-sm font-normal leading-7 text-[#5c6b84]">
            Comece com PRO por R$ 2,99 no primeiro mês. Depois, você poderá renovar ou escolher um plano disponível.
          </p>

          <div className="mt-8 flex flex-col items-center gap-3">
            <div className="inline-flex rounded-2xl border border-[#d6e6f2] bg-white p-1.5 shadow-[0_8px_24px_rgba(45,76,112,0.08)]">
              <button
                type="button"
                onClick={() => setAnnual(false)}
                className={`rounded-xl px-7 py-2.5 text-sm font-semibold transition-all duration-200 ${!annual
                  ? "bg-[#064d74] text-white shadow-[0_4px_14px_rgba(6,77,116,0.28)]"
                  : "text-[#8fa7bb] hover:text-[#064d74]"
                  }`}
              >
                Mensal
              </button>
              <button
                type="button"
                onClick={() => setAnnual(true)}
                className={`flex items-center gap-2 rounded-xl px-7 py-2.5 text-sm font-semibold transition-all duration-200 ${annual
                  ? "bg-[#064d74] text-white shadow-[0_4px_14px_rgba(6,77,116,0.28)]"
                  : "text-[#8fa7bb] hover:text-[#064d74]"
                  }`}
              >
                Anual
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold transition-colors ${annual ? "bg-white/20 text-white" : "bg-[#d6e6f2] text-[#064d74]"
                  }`}>
                  1 mês grátis
                </span>
              </button>
            </div>
            <p className="text-sm font-normal text-[#5c6b84]">
              Plano anual inclui 1 mês grátis em relação ao pagamento mensal.
            </p>
          </div>
        </motion.div>

        <div className="mt-16 grid gap-8 md:grid-cols-2 md:max-w-[840px] md:mx-auto">
          {plans.map((plan) => (
            <motion.article
              key={plan.name}
              variants={reveal}
              className={`relative flex flex-col rounded-2xl p-8 sm:p-10 ${plan.highlighted
                ? "bg-[#03334e] text-white shadow-[0_0_50px_rgba(6,77,116,0.45),0_18px_45px_rgba(45,76,112,0.20)]"
                : "border border-[#d6e6f2] bg-white text-[#102a43] shadow-[0_18px_45px_rgba(45,76,112,0.10)]"
                }`}
            >
              {plan.highlighted && (
                <span className="mb-6 inline-flex w-fit rounded-full bg-[#d6e6f2] px-4 py-2 text-xs font-semibold text-[#064d74]">
                  Mais completo
                </span>
              )}
              <h3 className="text-2xl font-semibold">{plan.name}</h3>
              <p className={`mt-4 text-sm font-normal leading-7 ${plan.highlighted ? "text-white/68" : "text-[#5c6b84]"}`}>{plan.description}</p>

              <div className="mt-8 flex items-end gap-1">
                <p className="text-4xl font-semibold leading-none">{formatCurrency(annual ? plan.annualPrice : plan.monthlyPrice)}</p>
                <p className={`mb-1 text-sm font-normal ${plan.highlighted ? "text-white/58" : "text-[#5c6b84]"}`}>/{annual ? "ano" : "mês"}</p>
              </div>
              {annual && (
                <p className={`mt-2 text-xs font-normal ${plan.highlighted ? "text-[#53b1e9]" : "text-[#064d74]"}`}>
                  Equivale a 11 mensalidades no ano.
                </p>
              )}

              <div className={`my-8 h-px ${plan.highlighted ? "bg-white/14" : "bg-[#d6e6f2]"}`} />

              <ul className="space-y-5 mb-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-3.5 text-sm font-normal leading-6">
                    <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${plan.highlighted ? "bg-[#53b1e9]/20 text-[#53b1e9]" : "bg-[#d6e6f2] text-[#064d74]"
                      }`}>
                      <HugeIcon name="tick-02" className="text-sm" />
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={onOpenPromotional}
                className={`mt-auto inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold transition-all duration-200 hover:opacity-90 ${plan.highlighted ? "bg-[#d6e6f2] text-[#064d74]" : "bg-[#064d74] text-white"
                  }`}
              >
                Começar PRO por R$ 2,99 <HugeIcon name="arrow-right-02" className="text-base" />
              </button>
            </motion.article>
          ))}
        </div>

        <motion.div variants={reveal} className="mt-10 rounded-2xl border border-[#d6e6f2] bg-white p-5 text-center shadow-[0_18px_45px_rgba(45,76,112,0.08)] sm:flex sm:items-center sm:justify-between sm:text-left">
          <div>
            <p className="text-sm font-semibold text-[#102a43]">Precisa de uma estrutura personalizada?</p>
            <p className="mt-1 text-sm font-normal text-[#5c6b84]">Ajustamos a entrega para consultorias com times, muitos alunos ou operações com marca própria.</p>
          </div>
          <a href="#contato" className="mt-4 inline-flex rounded-xl bg-[#d6e6f2] px-5 py-3 text-sm font-semibold text-[#064d74] sm:mt-0">
            Conversar
          </a>
        </motion.div>
      </motion.div>
    </section>
  );
}

function Footer({ onOpenPromotional }: { onOpenPromotional: () => void }) {
  const footerGroups = [
    {
      title: "Produto",
      items: [
        { label: "Serviços", href: "#servicos" },
        { label: "Sobre", href: "#sobre" },
        { label: "Novidades", href: "#novidades" },
        { label: "Planos", href: "#planos" },
      ],
    },
    {
      title: "Recursos",
      items: [
        { label: "Treinos", href: "#servicos" },
        { label: "Pagamentos", href: "#servicos" },
        { label: "Feedbacks", href: "#servicos" },
        { label: "Relatórios", href: "#novidades" },
      ],
    },
  ];

  return (
    <footer id="contato" className="relative z-10 border-t border-[#d6e6f2] bg-white text-[#102a43]">
      <div className="mx-auto grid w-full max-w-[1180px] gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[1.25fr_0.7fr_0.7fr_1fr] lg:px-0">
        <div>
          <a href="#inicio" className="inline-flex items-center gap-2 text-[#064d74]">
            <span className="grid h-11 w-11 place-items-center">
              <img src="/movere-logo.png" alt="" className="h-full w-full object-contain drop-shadow-[0_8px_18px_rgba(6,77,116,0.24)]" />
            </span>
            <span>
              <span className="block text-xl font-semibold leading-none">MOVERE</span>
              <span className="block text-[8px] font-normal uppercase tracking-[0.26em]">fitness tech</span>
            </span>
          </a>
          <p className="mt-5 max-w-sm text-sm font-normal leading-7 text-[#5c6b84]">
            Tecnologia para consultorias fitness que querem entregar uma experiência mais organizada, premium e escalável.
          </p>
          <div className="mt-7 flex gap-3 text-[#064d74]">
            {["activity-01", "stars", "award-01"].map((icon) => (
              <span key={icon} className="grid h-10 w-10 place-items-center rounded-full bg-[#d6e6f2]">
                <HugeIcon name={icon} className="text-base" />
              </span>
            ))}
          </div>
        </div>

        {footerGroups.map((group) => (
          <div key={group.title}>
            <h3 className="text-sm font-semibold text-[#102a43]">{group.title}</h3>
            <div className="mt-5 grid gap-3">
              {group.items.map((item) => (
                <a key={item.label} href={item.href} className="text-sm font-normal text-[#5c6b84] hover:text-[#064d74]">
                  {item.label}
                </a>
              ))}
            </div>
          </div>
        ))}

        <div className="rounded-2xl bg-[#f0f5fa] p-5">
          <h3 className="text-sm font-semibold text-[#102a43]">Fale com a MOVERE</h3>
          <p className="mt-3 text-sm font-normal leading-6 text-[#5c6b84]">
            Veja como a plataforma pode organizar sua consultoria online.
          </p>
          <button
            type="button"
            onClick={onOpenPromotional}
            className="mt-5 inline-flex rounded-xl bg-[#064d74] px-5 py-3 text-sm font-semibold text-white"
          >
            Começar PRO Promocional
          </button>
        </div>
      </div>

      <div className="border-t border-[#d6e6f2]">
        <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-3 px-5 py-5 text-sm font-normal text-[#5c6b84] sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-0">
          <p>MOVERE v1.0 - SLU</p>
          <div className="flex gap-5">
            {["Privacidade", "Termos", "Contato"].map((item) => (
              <a key={item} href="#contato" className="hover:text-[#064d74]">
                {item}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("movere_cookie_consent");
    if (!consent) {
      const timer = setTimeout(() => setShow(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem("movere_cookie_consent", "accepted");
    setShow(false);
  };

  const handleDecline = () => {
    localStorage.setItem("movere_cookie_consent", "declined");
    setShow(false);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-4 left-4 right-4 z-[9999] max-w-sm rounded-2xl border border-[#d6e6f2] bg-white/95 p-5 shadow-[0_24px_50px_rgba(10,42,67,0.18)] backdrop-blur-md sm:bottom-6 sm:right-6 sm:left-auto"
        >
          <div className="flex items-start gap-3.5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#e8f2fa] text-[#064d74]">
              <HugeIcon name="security-check" className="text-xl" />
            </span>
            <div>
              <h4 className="text-sm font-semibold text-[#102a43]">Nós valorizamos sua privacidade</h4>
              <p className="mt-1.5 text-xs font-normal leading-5 text-[#5c6b84]">
                Utilizamos cookies para melhorar sua experiência de navegação e analisar nosso tráfego de forma anônima.
              </p>
            </div>
          </div>
          <div className="mt-5 flex items-center justify-end gap-3 text-xs">
            <button
              type="button"
              onClick={handleDecline}
              className="rounded-xl border border-[#d6e6f2] px-4 py-2.5 font-semibold text-[#5c6b84] transition-colors hover:bg-[#f0f6fa] hover:text-[#102a43]"
            >
              Recusar
            </button>
            <button
              type="button"
              onClick={handleAccept}
              className="rounded-xl bg-[#064d74] px-4 py-2.5 font-semibold text-white shadow-[0_4px_12px_rgba(6,77,116,0.18)] transition-all hover:bg-[#03334e] hover:shadow-[0_4px_16px_rgba(6,77,116,0.28)]"
            >
              Aceitar
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function App() {
  const [isPromotionalSignupOpen, setIsPromotionalSignupOpen] = useState(false);
  const openPromotionalSignup = () => setIsPromotionalSignupOpen(true);
  const pathname = typeof window === "undefined" ? "/" : window.location.pathname.replace(/\/+$/, "") || "/";
  const shouldShowConstructionPage = pathname === "/em-construcao" || (SHOW_CONSTRUCTION_AS_HOME && pathname === "/");

  if (shouldShowConstructionPage) {
    return <ConstructionPage />;
  }

  return (
    <main className="site-grid relative min-h-screen overflow-hidden bg-[#031824] text-white">
      <Navbar onOpenPromotional={openPromotionalSignup} />
      <Hero onOpenPromotional={openPromotionalSignup} />
      <ServicesSection onOpenPromotional={openPromotionalSignup} />
      <AboutSection />
      <BrandingSection />
      <ComparisonSliderSection />
      <InstagramShareSection />
      <GamifiedProgressSection />
      {SHOW_PROOF_SECTION && <ProofSection />}
      <FeaturesSection />
      <PlansSection onOpenPromotional={openPromotionalSignup} />
      <Footer onOpenPromotional={openPromotionalSignup} />
      <CookieConsent />
      <AnimatePresence>
        {isPromotionalSignupOpen && (
          <ProPromotionalSignupModal
            isOpen={isPromotionalSignupOpen}
            onClose={() => setIsPromotionalSignupOpen(false)}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
