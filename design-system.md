---
name: "CashNote"
description: "Warm paper-inspired personal finance design system with ochre amber primary, steel blue secondary, and crisp tabular numbers for mobile expense tracking."
---

## Overview

**Caderno Mensal** is a warm, tactile, paper-ledger-inspired design system built for personal monthly expense tracking on mobile. It replaces cold, intimidating banking dashboards with the calm clarity of an organized notebook: warm off-white paper surfaces, deep ochre-amber accents, steel-blue secondary highlights, and crisp monospace currency figures.

The UI favors scannability, immediate actionability, and calm confidence—letting users see their salary, remaining balance, and paid vs. pending bills at a glance.

## Colors

The palette is anchored in a warm paper ground (`#FBF9F3`), deep ochre amber (`#7B4400` / `#9A5B13`), and steel blue (`#1960A3`). Semantic status tokens (`success`, `warning`, `error`) are reserved strictly for payment states (Pago, Pendente) and negative balance alerts.

- **Primary:** Deep ochre amber for primary actions, active month indicators, and key interactive controls.
- **Secondary:** Steel blue for recurring/fixed expense badges and secondary informational highlights.
- **Status:** Forest green (`success`) for **Pago**, warm amber (`warning`) for **Pendente**, and crimson (`error`) for negative remaining balance or destructive delete actions.

```yaml
colors:
  success: "#166534"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  warning: "#92400E"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  light:
    primary: "#7B4400"
    on-primary: "#FFFFFF"
    primary-container: "#9A5B13"
    on-primary-container: "#FFE7D5"
    secondary: "#1960A3"
    on-secondary: "#FFFFFF"
    secondary-container: "#D3E4FF"
    on-secondary-container: "#00315C"
    tertiary: "#005878"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#C3E7FF"
    on-tertiary-container: "#003549"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FBF9F3"
    on-background: "#1B1C19"
    surface: "#FBF9F3"
    surface-dim: "#DCDAD4"
    surface-bright: "#FBF9F3"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F5F3EE"
    surface-container: "#F0EEE8"
    surface-container-high: "#EAE8E2"
    surface-container-highest: "#E4E2DD"
    on-surface: "#1B1C19"
    surface-variant: "#F4DFCE"
    on-surface-variant: "#524438"
    outline: "#857466"
    outline-variant: "#D7C3B3"
    inverse-surface: "#30312D"
    inverse-on-surface: "#F2F1EB"
    inverse-primary: "#FFB875"
  dark:
    primary: "#FFB875"
    on-primary: "#4B2800"
    primary-container: "#9A5B13"
    on-primary-container: "#FFE7D5"
    secondary: "#A2C9FF"
    on-secondary: "#00315C"
    secondary-container: "#015699"
    on-secondary-container: "#D3E4FF"
    tertiary: "#80D0FC"
    on-tertiary: "#003549"
    tertiary-container: "#004C69"
    on-tertiary-container: "#C3E7FF"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#131410"
    on-background: "#E4E2DD"
    surface: "#131410"
    surface-dim: "#131410"
    surface-bright: "#393936"
    surface-container-lowest: "#0E0F0B"
    surface-container-low: "#1B1C19"
    surface-container: "#1F201C"
    surface-container-high: "#2A2A27"
    surface-container-highest: "#353531"
    on-surface: "#E4E2DD"
    surface-variant: "#524438"
    on-surface-variant: "#D7C3B3"
    outline: "#A08D7F"
    outline-variant: "#524438"
    inverse-surface: "#E4E2DD"
    inverse-on-surface: "#30312D"
    inverse-primary: "#8C5005"
```

## Typography

A three-role Google Fonts system pairing **Outfit** for geometric, approachable headings, **Commissioner** for high-legibility UI labels and descriptions, and **Spline Sans Mono** for crisp, aligned Brazilian Real (`R$`) currency amounts. All numeric values must use `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Outfit"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Outfit"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Outfit"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Outfit"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
  title-md:
    fontFamily: "Outfit"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
  body-md:
    fontFamily: "Commissioner"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
  body-sm:
    fontFamily: "Commissioner"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
  label-lg:
    fontFamily: "Commissioner"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
  label-sm:
    fontFamily: "Commissioner"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.2px
  mono-lg:
    fontFamily: "Spline Sans Mono"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.3px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
```

## Layout & Spacing

Mobile-first single-column **Fluid Grid** (`390px` base) with `16px` page margins and compact `10px`–`12px` ledger row padding so 7–8 monthly expenses remain visible without clutter. Built on a strict `4px` base grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  row-pad: 10px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 24px
  page-margin: 16px
```

## Elevation & Depth

Flat tonal elevation paired with subtle `1px` hairline borders (`outline-variant`). Cards sit on `surface-container-lowest` (`#FFFFFF`) over the warm `surface` (`#FBF9F3`) ground without heavy drop shadows. Interactive sheets and floating action buttons use a light, crisp `outline-variant` border and subtle ambient lift.

## Shapes

Soft Card geometry: `16px` radius on primary summary and ledger cards, `12px` on buttons and form inputs, and `9999px` pill badges for **Pago** / **Pendente** status toggles and **Fixa** / **Variável** tags.

```yaml
rounded:
  sm: 6px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Snappy, tactile transitions that reinforce direct manipulation: toggling a bill between **Pendente** and **Pago** responds within `120ms`, while bottom-sheet editors enter with a smooth decelerating curve.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Direct, clear, and encouraging—written in natural Brazilian Portuguese (`pt-BR`).
- **Capitalisation:** Sentence case for headings, buttons, and expense names; `R$` prefix with comma decimals (`R$ 1.070,84`).
- **Terminology:** Use **Proventos / Salário**, **Saldo restante**, **Despesa fixa** (recorrente), **Despesa variável** (alternada), **Pago**, and **Pendente**.
- **Action Labels:** Clear verb phrases (`Adicionar despesa`, `Salvar alteração`, `Excluir registro`, `Atualizar salário`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
