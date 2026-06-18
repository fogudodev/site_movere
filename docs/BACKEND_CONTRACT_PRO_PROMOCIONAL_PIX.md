# MOVERE Site - Contrato backend para PRO Promocional Pix

Este repositório contém apenas o site público `movere.pro`. O site não ativa acesso, não confirma pagamento, não cria lógica do painel profissional e não implementa backend Supabase.

## Fluxo público

- Produto: `PRO Promocional`
- Oferta pública: `Comece com PRO por R$ 2,99 no primeiro mês`
- Método de pagamento: Pix normal via Efí Bank
- Duração após pagamento confirmado: 30 dias
- Status retornado ao site: pagamento pendente
- Ativação de acesso: somente após confirmação do webhook no backend

Não há período gratuito neste fluxo. O site não deve redirecionar para ativação, simular sucesso, marcar assinatura ativa ou liberar painel após a criação da cobrança.

## Oferta privada de retenção

`PRO Loyalty` não é uma oferta pública do site e não deve aparecer na landing page, nos cards de planos, CTAs, modal de cadastro, rodapé ou comparativos públicos. Essa oferta é privada, pertence a fluxos futuros de retenção do backend e só deve ser comunicada por notificações controladas perto do fim do mês inicial do PRO Promocional.

O site público deve continuar limitado aos planos públicos e à criação da cobrança Pix pendente do `PRO Promocional`. Criação de cobrança não é confirmação de pagamento; a ativação do acesso é exclusiva do backend após webhook confiável de pagamento.

## Variáveis de ambiente

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
VITE_MAPBOX_PUBLIC_TOKEN=
VITE_PROFESSIONAL_APP_URL=
```

`VITE_MAPBOX_PUBLIC_TOKEN` deve ser um token público restrito por domínio.

Nunca expor no frontend:

- `service_role`
- tokens privados da Efí Bank
- segredos de qualquer provedor de pagamento
- payloads completos com senha ou endereço completo em logs

## Navegação

O botão `Entrar` usa `VITE_PROFESSIONAL_APP_URL` quando configurado. Se ausente, o site permanece na página pública e exibe uma mensagem segura em PT-BR.

Após gerar Pix, o link `Já paguei, acessar painel` só aparece quando `VITE_PROFESSIONAL_APP_URL` existe. Esse link é secundário e deve informar que o painel pode mostrar pagamento pendente antes da confirmação.

## Edge Function pública

Endpoint chamado pelo site:

```http
POST {VITE_SUPABASE_URL}/functions/v1/create-pro-promo-pix
Authorization: Bearer {VITE_SUPABASE_PUBLISHABLE_KEY}
apikey: {VITE_SUPABASE_PUBLISHABLE_KEY}
Content-Type: application/json
```

## Payload

```json
{
  "account": {
    "fullName": "João Silva",
    "email": "joao@email.com",
    "whatsapp": "11999999999",
    "password": "senha-com-8-ou-mais-caracteres",
    "cref": "123456-G/SP"
  },
  "consultancy": {
    "name": "Silva Performance",
    "activityType": "hibrida",
    "approximateStudents": 35,
    "signupOrigin": "Instagram"
  },
  "address": {
    "addressLine1": "Avenida Paulista",
    "addressNumber": "1000",
    "isWithoutNumber": false,
    "addressComplement": "Sala 42",
    "district": "Bela Vista",
    "city": "São Paulo",
    "state": "SP",
    "country": "BR",
    "postalCode": "01310-100",
    "latitude": -23.561414,
    "longitude": -46.655881,
    "geocodingProvider": "mapbox",
    "geocodingPrecision": "address"
  },
  "promotion": {
    "code": "pro_first_month_299",
    "amount": 2.99,
    "currency": "BRL",
    "durationDays": 30,
    "source": "movere_site"
  }
}
```

Valores aceitos:

- `activityType`: `presencial`, `online`, `hibrida`
- `geocodingProvider`: `mapbox`, `viacep`, `manual`, `unknown`
- `geocodingPrecision`: `address`, `street`, `district`, `city`, `unknown`

## Resposta de sucesso

```json
{
  "professionalId": "uuid",
  "promotionRedemptionId": "uuid",
  "transactionId": "uuid",
  "status": "pending_payment",
  "pix": {
    "txid": "generated-txid",
    "qrCode": "url-ou-localizacao-retornada-pela-efi",
    "copyPaste": "000201...",
    "expiresAt": "2026-06-12T00:00:00.000Z"
  },
  "message": "Pague com Pix para ativar seu PRO Promocional."
}
```

`status = "pending_payment"` significa apenas que a cobrança foi criada e aguarda pagamento. O site deve exibir os dados Pix retornados e manter a mensagem de acesso pendente.

## Comportamento do site

O site deve mostrar:

- `Pagamento pendente`
- QR Code Pix quando retornado em formato renderizável
- `Pix Copia e Cola`
- `Copiar código Pix`
- feedback `Código Pix copiado`
- vencimento do Pix quando `expiresAt` existir
- `Seu acesso PRO será liberado automaticamente assim que o pagamento for confirmado.`

Se o Pix estiver expirado, mostrar:

`Este Pix expirou. Gere uma nova cobrança para continuar.`

A geração de uma nova cobrança só deve acontecer com os dados do formulário ainda válidos.

## Exclusões deste pacote

Este site público não implementa:

- backend Supabase
- migrations
- Edge Functions locais
- painel profissional
- app do aluno
- Gestio/admin
- recorrência
- pagamento por cartão
- Pix Automático
- boleto
- Mercado Pago neste fluxo promocional
- WhatsApp/Evolution
- push notifications
- campanhas de e-mail

## Regras de segurança

- Não registrar senha.
- Não registrar endereço completo.
- Não registrar payload completo.
- Não expor segredos no frontend.
- Usar apenas `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` para chamar a Edge Function pública.
- Tratar ausência de env com erro amigável em PT-BR.
- Tratar erros 4xx/5xx com mensagens seguras em PT-BR.
- Não continuar chamando endpoints antigos encerrados.

## Responsabilidade do backend

O backend principal deve:

- validar payload completo
- criar ou associar a conta profissional
- criar cobrança Pix normal na Efí Bank
- salvar transação e resgate promocional como pendentes
- confirmar pagamento somente via webhook confiável
- liberar 30 dias de PRO somente após confirmação
- expor ao painel profissional o estado real de acesso e pagamento
