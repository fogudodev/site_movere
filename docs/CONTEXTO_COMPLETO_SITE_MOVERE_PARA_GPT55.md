# Contexto completo do SITE_MOVERE para GPT 5.5 web

Data desta leitura: 2026-06-18

Repositorio/local analisado: `c:\Users\OGCODE\Documents\SITE_MOVERE`

Objetivo deste documento: servir como briefing tecnico completo para outro modelo ou engenheiro assumir o projeto MOVERE com contexto suficiente para entender o produto, a arquitetura, os arquivos, o fluxo de cadastro profissional, o pagamento do plano PRO Promocional via Pix e os limites atuais do frontend.

## Resumo executivo

O projeto `SITE_MOVERE` e um site publico/landing page em React + Vite + TypeScript para a MOVERE, uma plataforma fitness para profissionais de educacao fisica e consultorias fitness.

O site apresenta o produto, recursos, planos e uma oferta promocional:

- Produto/oferta: `PRO Promocional`
- Valor inicial: `R$ 2,99`
- Duracao prometida apos pagamento confirmado: 30 dias de acesso PRO
- Metodo de pagamento: Pix normal
- Provedor esperado no backend: Efi Bank
- Estado apos gerar cobranca: pagamento pendente
- Ativacao real: somente pelo backend apos webhook confiavel de pagamento

Este repositorio nao contem backend, banco, migrations, Edge Functions locais, painel profissional nem app do aluno. Ele contem apenas o frontend publico que coleta dados do profissional/consultoria/endereco, chama uma Edge Function Supabase publica para criar a cobranca Pix e exibe o Pix retornado.

O ponto mais importante para engenharia: o site nunca deve simular ativacao, marcar assinatura como ativa, liberar painel, criar acesso real ou tratar criacao da cobranca como pagamento confirmado. O frontend deve mostrar sempre a etapa como pendente ate que o backend confirme o Pix.

## Stack e dependencias

Arquivo principal de dependencias: `package.json`

Tecnologias:

- React `^18.3.1`
- React DOM `^18.3.1`
- TypeScript `^5.7.2`
- Vite `^6.0.7`
- Tailwind CSS `^3.4.17`
- Framer Motion `^12.23.24`
- Lucide React `^0.468.0`
- PostCSS + Autoprefixer

Versoes realmente instaladas no ambiente local em 2026-06-18, via `npm ls --depth=0`:

- React `18.3.1`
- React DOM `18.3.1`
- TypeScript `5.9.3`
- Vite `6.4.2`
- Tailwind CSS `3.4.19`
- Framer Motion `12.40.0`
- Lucide React `0.468.0`
- `@vitejs/plugin-react` `5.2.0`
- Autoprefixer `10.5.0`
- PostCSS `8.5.15`
- `@types/node` `22.19.19`
- `@types/react` `18.3.29`
- `@types/react-dom` `18.3.7`

Scripts:

```json
{
  "dev": "vite",
  "build": "tsc -b && vite build",
  "preview": "vite preview"
}
```

Nao ha testes automatizados configurados. Nao ha ESLint/Prettier configurados no repo. Nao ha roteador, state manager global ou biblioteca de formularios.

## Variaveis de ambiente esperadas

As variaveis estao descritas no contrato de backend e usadas no frontend:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
VITE_MAPBOX_PUBLIC_TOKEN=
VITE_PROFESSIONAL_APP_URL=
```

Uso:

- `VITE_SUPABASE_URL`: base URL do projeto Supabase. O frontend monta `{VITE_SUPABASE_URL}/functions/v1/create-pro-promo-pix`.
- `VITE_SUPABASE_PUBLISHABLE_KEY`: chave publica/publishable usada em `Authorization: Bearer` e `apikey`.
- `VITE_MAPBOX_PUBLIC_TOKEN`: token publico restrito por dominio, usado apenas para sugestoes de endereco.
- `VITE_PROFESSIONAL_APP_URL`: URL do painel/app profissional. Quando ausente, o botao `Entrar` nao navega e mostra aviso seguro.

Nunca expor no frontend:

- `service_role`
- segredos Efi Bank
- chaves privadas de pagamento
- tokens administrativos
- payload completo com senha/endereco em logs

Observacao: `.gitignore` ignora `.env` e `.env.*`, mas permite `!.env.example`. Nao existe `.env.example` no estado atual.

## Estrutura do projeto

Arquivos autorais/relevantes fora de `node_modules` e `dist`:

```text
docs/BACKEND_CONTRACT_PRO_PROMOCIONAL_PIX.md
package-lock.json
package.json
index.html
postcss.config.js
tailwind.config.ts
tsconfig.json
tsconfig.node.json
vite.config.ts
vite.config.js
vite.config.d.ts
src/App.tsx
src/index.css
src/main.tsx
src/vite-env.d.ts
src/components/ProPromotionalSignupModal.tsx
src/hooks/useDebouncedValue.ts
src/services/addressLookup.ts
src/services/proPromotionalSignup.ts
src/types/proPromotional.ts
public/app-screen-1.jpg
public/app-screen-2.jpg
public/app-screen-3.png
public/branding.png
public/favicon.png
public/gym-couple.jpg
public/movere-logo.png
public/pointing-woman.png
```

Pastas/artefatos gerados:

- `node_modules/`: dependencias instaladas. Nao tratar como codigo fonte.
- `dist/`: build gerado pelo Vite, com copia dos assets publicos e bundles em `dist/assets`.
- `*.tsbuildinfo`: cache/incremental build TypeScript.
- `vite-dev.out.log` e `vite-dev.err.log`: logs locais do servidor de desenvolvimento.

Arquivos `vite.config.js` e `vite.config.d.ts` parecem saidas geradas a partir de `vite.config.ts` pelo processo TypeScript, mas estao presentes no repositorio. O fonte canonical para Vite deve ser `vite.config.ts`.

## Assets publicos

Pasta `public/`:

```text
app-screen-1.jpg     472x1024,  75.977 bytes
app-screen-2.jpg     472x1024,  66.565 bytes
app-screen-3.png     412x911,  174.693 bytes
branding.png        1024x550,  109.333 bytes
favicon.png          512x512,   87.513 bytes
gym-couple.jpg       600x400,   54.545 bytes
movere-logo.png      906x924,  272.586 bytes
pointing-woman.png   740x740,  302.398 bytes
```

Uso no frontend:

- `movere-logo.png`: logo na navbar, footer e modal promocional.
- `app-screen-1.jpg`: mockup de tela de treinos no hero.
- `app-screen-2.jpg`: mockup de tela de progresso no hero.
- `app-screen-3.png`: mockup de painel/pagamentos no hero.
- `pointing-woman.png`: imagem de profissional na secao Servicos.
- `gym-couple.jpg`: imagem no bloco CTA da secao Servicos.
- `branding.png`: usado na `BrandingSection`, mas essa secao nao esta renderizada atualmente.
- `favicon.png`: favicon/apple touch icon.

## Configuracoes

### `tsconfig.json`

TypeScript esta em modo `strict: true`, alvo `ES2020`, JSX `react-jsx`, module resolution `Bundler`, `noEmit: true`, inclui somente `src` e referencia `tsconfig.node.json`.

### `tsconfig.node.json`

Configuracao composta para `vite.config.ts`, alvo `ES2022`, tipos Node.

### `vite.config.ts`

Configuracao minima:

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
});
```

### `tailwind.config.ts`

Tailwind olha `index.html` e `src/**/*.{ts,tsx}`. Tema estende fonte `sans` com `Inter` e system fonts, mas o `index.html` carrega Poppins via Google Fonts. Tambem define paleta `mov`:

- `mov.bg #031824`
- `mov.deep #020F17`
- `mov.panel #062536`
- `mov.primary #064D74`
- `mov.bright #2B76A0`
- `mov.accent #77C2EB`
- `mov.text #F4FAFB`
- `mov.muted #8EA8AD`

Na pratica, muitas cores estao hardcoded nas classes Tailwind com hex (`[#064d74]`, etc.).

### `postcss.config.js`

Ativa Tailwind CSS e Autoprefixer.

### `index.html`

HTML base em `pt-BR`, favicon, preconnect para Google Fonts e mount em `<div id="root"></div>`.

Observacao: ha sinais de texto com mojibake em alguns arquivos/saidas. Exemplos vistos correspondem a palavras que deveriam ser `propria`, `educacao` e `Endereco`. Antes de publicar ou editar textos, revisar encoding UTF-8 e corrigir strings se o arquivo realmente contiver caracteres corrompidos.

## Entrada da aplicacao

### `src/main.tsx`

Cria a raiz React:

```tsx
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

Importa `App` e `index.css`.

### `src/index.css`

Inclui Tailwind base/components/utilities e estilos globais:

- `:root` com variaveis de cor e fonte.
- `html`, `body`, `#root` com protecao contra overflow horizontal.
- `scroll-behavior: smooth`.
- fundo escuro com gradientes radiais.
- classe `.site-grid` com grid visual fixo via pseudo-elementos.
- utilitarios visuais legados: `.glass-panel`, `.accent-fill`, `.phone-shell`, `.phone-face`, `.orbit-track`, `.hero-light`, `.curve-glow`.

Nem todas essas classes sao usadas no JSX atual.

## Arquitetura da UI em `src/App.tsx`

O app e uma landing page single-page sem rotas. Tudo fica em `App.tsx`, com componentes locais:

- `Navbar`
- `LightHeroMockup`
- `Hero`
- `ServicesSection`
- `Card`
- `AboutSection`
- `BrandingSection`
- `FeaturesSection`
- `PlansSection`
- `Footer`
- `CookieConsent`
- `App`

O render final atual em `App` e:

```tsx
<main className="site-grid ...">
  <Navbar onOpenPromotional={openPromotionalSignup} />
  <Hero onOpenPromotional={openPromotionalSignup} />
  <ServicesSection onOpenPromotional={openPromotionalSignup} />
  <AboutSection />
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
```

Pontos importantes:

- `BrandingSection` esta implementada, mas nao e renderizada em `App`.
- `Card`, `Section` e `featureCards` parecem codigo legado/nao usado no render atual.
- `Palette` e `Smartphone` sao importados para a `BrandingSection`.
- A maioria dos CTAs chama `onOpenPromotional`, que abre o modal `ProPromotionalSignupModal`.
- `AnimatePresence` do Framer Motion envolve o modal.

### Navbar

Itens:

- Servicos -> `#servicos`
- Sobre -> `#sobre`
- Novidades -> `#novidades`
- Planos -> `#planos`

Tem estado:

- `isOpen`: menu mobile aberto/fechado.
- `loginNotice`: aviso quando `VITE_PROFESSIONAL_APP_URL` nao existe.

Botao `Entrar`:

- Se `getProfessionalAppUrl()` retornar URL, renderiza `<a href={professionalAppUrl}>Entrar</a>`.
- Se nao houver URL, renderiza botao que mostra: `O acesso ao painel profissional ainda nao esta configurado neste site.`

CTA principal:

- `Comece por R$ 2,99`
- Abre modal promocional.

### Hero

Mensagem principal: organizar treinos, alunos e pagamentos em uma experiencia digital com a marca do profissional.

CTAs:

- `Comece com PRO por R$ 2,99`: abre modal.
- `Ver recursos`: ancora para `#servicos`.

`LightHeroMockup` mostra 3 celulares:

- Treinos, com `/app-screen-1.jpg`
- Progresso, com `/app-screen-2.jpg`
- Painel do Treinador, com `/app-screen-3.png`

Tambem mostra badges visuais estaticos: treino publicado, gestao profissional, gamificacao ativa, treino do dia, metricas gerais e meta semanal batida.

### ServicesSection

Comunica o valor do produto:

- acompanhar treinos
- feedbacks
- progresso
- pagamentos
- biblioteca

Tem imagem `pointing-woman.png`, mock de painel, texto sobre centralizar planilhas/mensagens/cobrancas, CTA visual com `gym-couple.jpg` e botao `Comecar PRO Promocional`.

### AboutSection

Explica que a MOVERE nasceu para tirar consultorias fitness do improviso. Mostra beneficios:

- menos tempo administrando tarefas repetidas
- mais clareza sobre progresso, pagamentos e retencao
- experiencia mais organizada para o aluno

Metricas estaticas:

- `168K+ treinos acompanhados`
- `86% metas em dia`
- `42% mais retencao`

Inclui cards visuais de resumo do mes, retencao e fluxo de atendimento.

### BrandingSection

Estado atual: implementada mas nao renderizada.

Conteudo:

- White Label & Personalizacao
- identidade visual completa
- app do aluno exclusivo
- valor percebido elevado
- retencao e orgulho do time

Usa `/branding.png`. Se for desejado exibir essa secao, e necessario inserir `<BrandingSection />` no `App`.

### FeaturesSection

Secao `Novidades`:

- linha do tempo do aluno
- alertas de retencao
- relatorios de evolucao
- biblioteca inteligente

Mostra mock visual de radar de alunos, progresso semanal e proximas acoes.

### PlansSection

Estado `annual` alterna precos mensal/anual.

Planos:

#### PLUS

- mensal: R$ 89,90
- anual: R$ 988,90
- recursos: ate 20 alunos, anamnese, treinos, nutricao, financeiro, progresso, branding nao incluido, retencao/radar nao incluido

#### PRO

- mensal: R$ 119,90
- anual: R$ 1.318,90
- destacado como `Mais completo`
- recursos: alunos ilimitados, branding incluido, retencao/radar incluido, anamnese personalizada, treinos, nutricao, financeiro, progresso

Todos os botoes de plano levam ao mesmo fluxo:

- `Comecar PRO por R$ 2,99`
- Abre modal `ProPromotionalSignupModal`.

Observacao de produto: a secao de planos apresenta precos recorrentes, mas o fluxo implementado no modal sempre gera a promocao PRO de primeiro mes por R$ 2,99. Nao ha checkout separado para PLUS/PRO recorrente no frontend.

### Footer

Links de Produto/Recursos apontam para ancoras internas. CTA final abre o modal promocional. Mostra `MOVERE v1.0 - SLU`.

### CookieConsent

Mostra banner depois de 1,5s se `localStorage.getItem("movere_cookie_consent")` nao existir.

Opcoes:

- `Recusar`: grava `declined`
- `Aceitar`: grava `accepted`

Nao ha integracao real com analytics/consent manager no estado atual.

## Modal de cadastro PRO Promocional

Arquivo: `src/components/ProPromotionalSignupModal.tsx`

Este e o fluxo principal de cadastro profissional e pagamento promocional.

### Estados principais

```ts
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
```

### Etapas

Tipo:

```ts
export type ProPromotionalSignupStep = 1 | 2 | 3 | 4 | 5;
```

Progress bar mostra apenas etapas 1 a 4:

1. Conta
2. Consultoria
3. Endereco da consultoria
4. Pagamento Pix

A etapa 5 e a tela de resultado Pix/pagamento pendente.

### Comportamento do modal

- Se `isOpen` for falso, retorna `null`.
- Ao abrir, foca o campo de nome completo com `requestAnimationFrame`.
- Ao abrir, bloqueia scroll do body (`document.body.style.overflow = "hidden"`) e restaura no cleanup.
- Fecha no `Escape`, exceto quando `isSubmitting` e verdadeiro.
- Botao de fechar chama `closeModal`, que reseta tudo e depois chama `onClose`.
- `resetModal` volta para step 1 e limpa dados, erros, Pix, feedbacks e toggles de senha.

## Etapa 1: Conta

Campos:

- `fullName`: nome completo, obrigatorio.
- `email`: e-mail, obrigatorio e validado por regex simples.
- `whatsapp`: obrigatorio, formatado como telefone brasileiro e validado por 11 digitos.
- `password`: obrigatoria, minimo 8 caracteres.
- `confirmPassword`: obrigatoria, deve coincidir com `password`.
- `cref`: opcional.

Formatacao:

- `formatWhatsapp` remove nao-digitos, limita a 11 digitos e formata `(11) 99999-9999`.

Validacoes em `validateAccount`:

- nome obrigatorio
- e-mail obrigatorio
- e-mail deve casar com `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`
- WhatsApp obrigatorio
- WhatsApp com pelo menos 11 digitos
- senha obrigatoria
- senha com pelo menos 8 caracteres
- confirmacao obrigatoria
- senhas devem coincidir

Ao passar, `goToNextStep` move para step 2.

## Etapa 2: Consultoria

Campos:

- `name`: nome da consultoria, obrigatorio.
- `activityType`: tipo de atuacao, obrigatorio.
- `approximateStudents`: quantidade aproximada de alunos, opcional.
- `signupOrigin`: origem do cadastro, opcional.

Opcoes de `activityType`:

```ts
[
  { value: "presencial", label: "Presencial" },
  { value: "online", label: "Online" },
  { value: "hibrida", label: "Hibrida" }
]
```

Validacoes em `validateConsultancy`:

- nome da consultoria obrigatorio
- tipo de atuacao obrigatorio
- se `approximateStudents` for preenchido, precisa ser inteiro e >= 0

Ao passar, `goToNextStep` move para step 3.

## Etapa 3: Endereco da consultoria

Estado inicial:

```ts
{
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
  geocodingPrecision: "unknown"
}
```

Campos visiveis:

- `search`: busca de endereco via Mapbox, opcional.
- `postalCode`: CEP, obrigatorio se pais for Brasil.
- `street`: rua, obrigatorio.
- `number`: numero, obrigatorio se `withoutNumber` for falso.
- `withoutNumber`: checkbox `Sem numero`. Quando marcado, `number` vira `S/N` e input fica desabilitado.
- `complement`: complemento, opcional.
- `district`: bairro, obrigatorio.
- `city`: cidade, obrigatorio.
- `state`: estado, obrigatorio, maxLength 2, transformado para uppercase no input.
- `country`: pais, obrigatorio, padrao `BR`.

### Regra para Brasil

`isBrazil(country)` aceita:

- `BR`
- `BRASIL`
- `BRAZIL`

Para endereco brasileiro:

- CEP e obrigatorio.
- CEP deve ter exatamente 8 digitos depois de remover caracteres nao numericos.

### Busca Mapbox

Usa:

- `VITE_MAPBOX_PUBLIC_TOKEN`
- `useDebouncedValue(address.search, 450)`
- somente na step 3
- somente com query de no minimo 3 caracteres
- aborta requisicao anterior com `AbortController`

Servico chamado: `searchMapboxAddresses(query, token, signal)`.

Endpoint:

```text
https://api.mapbox.com/geocoding/v5/mapbox.places/{query}.json
```

Parametros:

```text
access_token={token}
country=br
language=pt
limit=5
types=address,postcode,place,locality,neighborhood
```

Ao selecionar sugestao, `applyAddressSuggestion` preenche:

- `search`
- `postalCode`
- `street`
- `number`
- `district`
- `city`
- `state`
- `country`
- `latitude`
- `longitude`
- `geocodingProvider`
- `geocodingPrecision`

Se `withoutNumber` estiver marcado, mantem `S/N`.

### Busca ViaCEP

Funcao: `handlePostalCodeLookup`

Dispara:

- no blur do campo CEP
- no clique do botao de busca CEP

Regras:

- se pais nao for Brasil, retorna sem buscar.
- se CEP nao tiver 8 digitos, coloca erro no CEP.
- chama `lookupBrazilianPostalCode(address.postalCode)`.

Endpoint:

```text
https://viacep.com.br/ws/{cep}/json/
```

Preenche:

- `postalCode`
- `street`
- `district`
- `city`
- `state`
- `country: "BR"`
- `latitude: null`
- `longitude: null`
- `geocodingProvider: "viacep"`
- `geocodingPrecision: "street"` se tiver rua, `"city"` se tiver cidade, senao `"unknown"`

Mensagem de sucesso:

```text
CEP localizado. Confira rua, bairro, cidade e estado antes de continuar.
```

Mensagem de falha:

```text
Nao encontramos este CEP agora. Confira os dados e preencha o endereco manualmente.
```

### Edicoes manuais e geocoding

`updateAddress` recebe `resetLocation = true` por padrao.

Quando edita campos que impactam localizacao, exceto `search`, `number`, `withoutNumber`, `complement`, ele zera:

- `latitude`
- `longitude`

E marca:

- `geocodingProvider = "manual"`
- `geocodingPrecision = "unknown"`

Isto evita enviar coordenadas antigas depois de uma alteracao manual do endereco.

### Validacoes em `validateAddress`

- Se Brasil e CEP vazio: erro.
- Se Brasil e CEP nao tem 8 digitos: erro.
- Rua obrigatoria.
- Numero obrigatorio se `withoutNumber` for falso.
- Bairro obrigatorio.
- Cidade obrigatoria.
- Estado obrigatorio.
- Pais obrigatorio.

Ao passar, `goToNextStep` move para step 4.

## Etapa 4: Revisao e pagamento Pix

Esta etapa ainda nao chama backend ate clicar no botao.

Mostra:

- Produto `PRO Promocional`
- Valor `R$ 2,99`
- Texto: 30 dias de acesso PRO apos confirmacao do pagamento
- Lista de recursos PRO:
  - alunos ilimitados
  - branding incluido
  - retencao/radar incluido
  - anamnese personalizada
  - treinos
  - nutricao
  - financeiro
  - progresso
- Resumo da conta: nome, e-mail, WhatsApp
- Resumo da consultoria: nome, tipo de atuacao, quantidade de alunos se preenchida
- Resumo do endereco via `compactAddress(address)`

Botoes:

- `Voltar`: retorna para step 3.
- `Gerar Pix de R$ 2,99`: chama `handleSubmit`.

### `handleSubmit`

Fluxo:

1. Limpa `submitError`.
2. Limpa `pixCopyFeedback`.
3. Chama `validateAllSteps`.
4. Se algum bloco falhar, volta para a step com erro.
5. Seta `isSubmitting = true`.
6. Chama `submitProPromotionalSignup(buildPayload())`.
7. Se sucesso, grava `signupResult` e move para step 5.
8. Se erro, mostra mensagem amigavel em `submitError`.
9. Sempre seta `isSubmitting = false` no finally.

## Payload enviado ao backend

Montado por `buildPayload`.

Estrutura:

```ts
{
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
    approximateStudents: consultancy.approximateStudents.trim()
      ? Number(consultancy.approximateStudents)
      : null,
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
    geocodingProvider:
      address.geocodingProvider === "unknown"
        ? "manual"
        : address.geocodingProvider,
    geocodingPrecision: address.geocodingPrecision,
  },
  promotion: {
    code: "pro_first_month_299",
    amount: 2.99,
    currency: "BRL",
    durationDays: 30,
    source: "movere_site",
  },
}
```

Observacoes:

- `email` vai sempre lowercase.
- `whatsapp` vai somente com digitos.
- `cref`, `approximateStudents`, `signupOrigin`, `addressComplement` viram `null` quando vazios.
- Pais brasileiro e normalizado como `BR`.
- Se geocoding ainda estiver `unknown`, payload envia provider `manual`.
- A promocao e fixa no frontend como `pro_first_month_299`, `R$ 2,99`, `BRL`, `30 dias`.

## Etapa 5: Pagamento pendente / Pix gerado

Quando `submitProPromotionalSignup` retorna sucesso, a UI vai para step 5.

Mostra:

- Status visual: `Pagamento pendente`
- Mensagem do backend (`signupResult.message`) ou fallback: `Pague com Pix para ativar seu PRO Promocional.`
- Texto: acesso PRO sera liberado automaticamente assim que o pagamento for confirmado.
- Alerta: nao fechar a etapa ate copiar ou pagar o Pix.
- Vencimento do Pix, se `pix.expiresAt` existir.
- TXID, se `pix.txid` existir.
- QR Code, se `pix.qrCode` puder ser convertido em imagem.
- Pix copia e cola, se `pix.copyPaste` existir.
- Botao de copiar codigo Pix.
- Link `Ja paguei, acessar painel` somente se `VITE_PROFESSIONAL_APP_URL` existir.

### Expiracao

`hasPixExpired(expiresAt)` compara data retornada com `Date.now()`.

Se expirado:

- Mostra: `Este Pix expirou. Gere uma nova cobranca para continuar.`
- Mostra botao `Gerar nova cobranca`, que reaproveita `handleSubmit`.

### QR Code

`getQrCodeImageSrc` aceita:

- data URL: `data:image/png;base64,...`, `jpeg`, `webp`, `gif`
- URL http/https
- base64 cru detectado pelos magic prefixes:
  - `iVBORw0KGgo` -> PNG
  - `/9j/` -> JPEG
  - `UklGR` -> WEBP
  - `R0lGOD` -> GIF

Se `pix.qrCode` existir, mas nao puder ser exibido como imagem, a UI orienta a usar o Pix copia e cola.

### Copiar Pix

`handleCopyPix` usa:

```ts
await navigator.clipboard.writeText(pix.copyPaste);
```

Feedbacks:

- sucesso: `Codigo Pix copiado`
- erro: `Nao foi possivel copiar. Selecione e copie manualmente.`

## Servico de cadastro Pix

Arquivo: `src/services/proPromotionalSignup.ts`

Constante:

```ts
const SIGNUP_FUNCTION_PATH = "functions/v1/create-pro-promo-pix";
```

Endpoint:

```ts
`${trimTrailingSlash(VITE_SUPABASE_URL)}/functions/v1/create-pro-promo-pix`
```

Headers enviados:

```ts
{
  "Content-Type": "application/json",
  Authorization: `Bearer ${publishableKey}`,
  apikey: publishableKey,
}
```

Se `VITE_SUPABASE_URL` ou `VITE_SUPABASE_PUBLISHABLE_KEY` estiverem ausentes, a funcao joga erro:

```text
O cadastro PRO Promocional ainda nao esta disponivel. Tente novamente mais tarde.
```

### Tratamento de erros

`getFriendlySignupError(status, body)`:

- `409` ou `body.code === "email_already_registered"`:
  - ja existe cadastro com este e-mail.
- `410`:
  - versao do cadastro encerrada, atualizar pagina e gerar Pix novamente.
- `429` ou `body.code === "rate_limited"`:
  - muitas tentativas, aguardar.
- `4xx` generico:
  - usa `body.message` ou pede revisar dados.
- demais:
  - nao foi possivel gerar Pix agora, tente novamente em alguns minutos.

Se resposta `ok`, tenta `response.json()` e retorna `ProPromotionalSignupResponse`.

Se JSON falhar:

```text
O backend nao retornou os dados do Pix. Tente novamente.
```

## Tipos do contrato frontend

Arquivo: `src/types/proPromotional.ts`

Tipos:

```ts
export type ActivityType = "presencial" | "online" | "hibrida";
export type GeocodingProvider = "mapbox" | "viacep" | "manual" | "unknown";
export type GeocodingPrecision = "address" | "street" | "district" | "city" | "unknown";
export type ProPromotionalSignupStep = 1 | 2 | 3 | 4 | 5;
```

`SignupAccountData`:

- `fullName`
- `email`
- `whatsapp`
- `password`
- `confirmPassword`
- `cref`

`SignupConsultancyData`:

- `name`
- `activityType`
- `approximateStudents`
- `signupOrigin`

`SignupAddressData`:

- `search`
- `postalCode`
- `street`
- `number`
- `withoutNumber`
- `complement`
- `district`
- `city`
- `state`
- `country`
- `latitude`
- `longitude`
- `geocodingProvider`
- `geocodingPrecision`

`ProPromotionalSignupPayload` e o payload exato esperado pelo backend.

`ProPromotionalSignupResponse`:

```ts
{
  professionalId?: string;
  promotionRedemptionId?: string;
  transactionId?: string;
  status?: "pending_payment" | string;
  pix?: {
    txid?: string;
    qrCode?: string;
    copyPaste?: string;
    expiresAt?: string;
  };
  message?: string;
}
```

## Servico de endereco

Arquivo: `src/services/addressLookup.ts`

Responsabilidades:

- Buscar sugestoes no Mapbox.
- Buscar CEP no ViaCEP.
- Converter respostas externas para `AddressSuggestion`.

### `searchMapboxAddresses`

Entrada:

- `query`
- `token`
- `signal?`

Se query menor que 3 chars ou token ausente, retorna `[]`.

Mapeamento:

- `label`: `feature.place_name ?? street`
- `postalCode`: contexto `postcode`
- `street`: `feature.text`
- `number`: `feature.address`
- `city`: contexto `place` ou `locality`
- `district`: contexto `neighborhood` ou `locality`
- `state`: `region.short_code` sem prefixo e uppercase, ou texto
- `country`: `country.short_code` sem prefixo, ou `BR`
- `latitude`/`longitude`: vem de `feature.center`, lembrando que Mapbox retorna `[longitude, latitude]`
- `geocodingProvider`: `mapbox`
- `geocodingPrecision`: calculada por `getMapboxPrecision`

Precisao Mapbox:

- `address` com numero -> `"address"`
- `address` sem numero -> `"street"`
- `neighborhood` ou `locality` -> `"district"`
- `place` -> `"city"`
- fallback -> `"unknown"`

### `lookupBrazilianPostalCode`

Entrada:

- `postalCode`

Remove nao-digitos e exige 8 digitos.

Se ViaCEP retorna erro, joga `CEP_NOT_FOUND`.

Resposta convertida:

- `id`: `viacep:{cep}`
- `label`: rua, bairro, cidade, UF
- `postalCode`: `data.cep ?? cleanPostalCode`
- `street`
- `district`
- `city`
- `state`
- `country: "BR"`
- `latitude: null`
- `longitude: null`
- `geocodingProvider: "viacep"`
- `geocodingPrecision: "street"` se tiver rua, `"city"` se tiver cidade, senao `"unknown"`

## Hook utilitario

Arquivo: `src/hooks/useDebouncedValue.ts`

Hook generico:

```ts
export function useDebouncedValue<T>(value: T, delayMs: number) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [delayMs, value]);

  return debouncedValue;
}
```

Usado no modal para atrasar busca Mapbox em 450 ms.

## Contrato backend documentado

Arquivo: `docs/BACKEND_CONTRACT_PRO_PROMOCIONAL_PIX.md`

Esse documento deixa claro:

- Este repo contem apenas site publico `movere.pro`.
- Nao ativa acesso.
- Nao confirma pagamento.
- Nao cria logica do painel profissional.
- Nao implementa backend Supabase.

Endpoint:

```http
POST {VITE_SUPABASE_URL}/functions/v1/create-pro-promo-pix
Authorization: Bearer {VITE_SUPABASE_PUBLISHABLE_KEY}
apikey: {VITE_SUPABASE_PUBLISHABLE_KEY}
Content-Type: application/json
```

Fluxo publico:

- Produto: `PRO Promocional`
- Oferta: `Comece com PRO por R$ 2,99 no primeiro mes`
- Metodo: Pix normal via Efi Bank
- Duracao apos pagamento confirmado: 30 dias
- Status retornado ao site: pagamento pendente
- Ativacao: somente apos confirmacao do webhook no backend

Exclusoes explicitadas:

- backend Supabase
- migrations
- Edge Functions locais
- painel profissional
- app do aluno
- Gestio/admin
- recorrencia
- cartao
- Pix Automatico
- boleto
- Mercado Pago neste fluxo promocional
- WhatsApp/Evolution
- push notifications
- campanhas de e-mail

Responsabilidade do backend:

- validar payload completo
- criar ou associar conta profissional
- criar cobranca Pix normal na Efi Bank
- salvar transacao e resgate promocional como pendentes
- confirmar pagamento somente via webhook confiavel
- liberar 30 dias de PRO somente apos confirmacao
- expor ao painel profissional o estado real de acesso e pagamento

## Regras de seguranca para qualquer alteracao

1. Nao logar senha.
2. Nao logar endereco completo.
3. Nao logar payload completo.
4. Nao expor secrets no frontend.
5. Usar somente publishable/public keys no frontend.
6. Nunca tratar criacao de cobranca Pix como confirmacao de pagamento.
7. Nao liberar acesso pelo site publico.
8. Backend deve hashear senha e validar tudo novamente.
9. Backend deve aplicar rate limit/idempotencia/validacao anti-abuso.
10. Webhook deve ser a fonte da verdade para pagamento confirmado.

## Estado atual de build/artefatos

`dist/` contem um build gerado em 2026-06-11:

```text
dist/index.html
dist/assets/index-CeeIp4nl.js
dist/assets/index-DafAkusj.css
dist/*.png/jpg
```

`vite-dev.out.log` mostra servidor local anterior:

```text
npm run dev
vite --host 127.0.0.1 --port 5173
Local: http://127.0.0.1:5173/
```

O log menciona historicamente `ProTrialSignupModal.tsx` e `src/types/proTrial.ts`, mas esses arquivos nao existem mais no estado atual. O fluxo atual e `ProPromotionalSignupModal` e `proPromotional`.

## Pontos de atencao e divida tecnica

1. `BrandingSection` esta pronta mas nao renderizada. Decidir se deve entrar na pagina.
2. `Card`, `Section` e `featureCards` parecem nao usados.
3. Ha possivel mojibake/encoding quebrado em alguns textos. Revisar UTF-8 antes de mexer em copy.
4. Nao ha testes unitarios ou e2e.
5. Nao ha `.env.example`, apesar de `.gitignore` permitir.
6. Nao ha polling de status do pagamento. A tela so informa pendencia e linka para painel se configurado.
7. Nao ha backend neste repo. Qualquer implementacao de pagamento real precisa acontecer fora daqui ou em outro pacote.
8. `vite.config.js` e `vite.config.d.ts` provavelmente sao gerados; decidir se devem continuar versionados.
9. As metricas e textos comerciais sao estaticos. Confirmar se sao reais ou apenas marketing placeholder.
10. Password e coletada no frontend e enviada para Edge Function publica. Isso exige HTTPS, backend cuidadoso e zero logs sensiveis.
11. Mapbox token deve ser publico e restrito por dominio.
12. ViaCEP nao retorna coordenadas; endereco via CEP fica sem latitude/longitude.
13. Regerar cobranca Pix expirada chama `handleSubmit` com o mesmo payload, mas nao ha idempotency key no frontend. Backend precisa lidar com duplicidade.

## Como um engenheiro senior deve mexer neste projeto

Antes de alterar:

1. Ler `docs/BACKEND_CONTRACT_PRO_PROMOCIONAL_PIX.md`.
2. Ler `src/components/ProPromotionalSignupModal.tsx`.
3. Ler `src/services/proPromotionalSignup.ts`.
4. Ler `src/types/proPromotional.ts`.
5. Verificar se a mudanca e frontend, backend contract ou produto.

Ao alterar cadastro/pagamento:

- Manter o contrato tipado em `src/types/proPromotional.ts`.
- Se mudar payload, atualizar tambem `docs/BACKEND_CONTRACT_PRO_PROMOCIONAL_PIX.md`.
- Se mudar erro de backend, ajustar `getFriendlySignupError`.
- Se adicionar novos campos obrigatorios, validar na UI e documentar no contrato.
- Nunca colocar secrets no frontend.
- Nunca mostrar sucesso de ativacao sem confirmacao real do backend.

Ao alterar layout:

- O projeto usa Tailwind com classes inline no JSX.
- Usar Lucide para icones.
- Manter responsividade mobile/desktop.
- CTAs promocionais devem continuar abrindo o modal, salvo mudanca de produto.

Ao integrar com backend real:

- Edge Function publica deve aceitar o payload atual.
- Deve validar server-side todos os campos.
- Deve criar cobranca Pix na Efi Bank.
- Deve retornar `status: "pending_payment"` e dados Pix.
- Deve confirmar pagamento via webhook.
- Deve liberar 30 dias de PRO somente apos webhook.
- Deve proteger contra tentativas repetidas e duplicidade.

## Prompt sugerido para enviar ao GPT 5.5 web junto com este arquivo

```text
Voce e um engenheiro de software senior especialista no projeto MOVERE.
Leia integralmente o arquivo de contexto abaixo antes de sugerir ou implementar qualquer coisa.
O repositorio atual e um frontend publico React/Vite/TypeScript da landing page MOVERE.
O fluxo critico e o cadastro profissional PRO Promocional com pagamento Pix de R$ 2,99.
Respeite as regras de seguranca: o site nao confirma pagamento, nao ativa acesso e nao expoe secrets.
Quando responder, seja preciso sobre quais arquivos mudaria e mantenha o contrato frontend/backend coerente.
```

## Checklist rapido de entendimento

Se o proximo modelo entendeu o projeto, ele deve saber responder:

- O site e frontend publico, nao backend.
- O modal tem 5 etapas, mas a barra mostra 1 a 4.
- O payload inclui `account`, `consultancy`, `address` e `promotion`.
- A promocao fixa e `pro_first_month_299`, R$ 2,99, BRL, 30 dias.
- O backend esperado e Supabase Edge Function em `functions/v1/create-pro-promo-pix`.
- O pagamento sempre fica pendente no frontend.
- Ativacao PRO so acontece via webhook no backend.
- `VITE_PROFESSIONAL_APP_URL` controla o link Entrar/painel.
- `VITE_MAPBOX_PUBLIC_TOKEN` habilita sugestoes de endereco.
- ViaCEP preenche endereco por CEP, mas sem coordenadas.
- `BrandingSection` existe, mas nao esta renderizada.
