# 💳 CreditEval — Frontend

> **Sistema de Evaluación Crediticia** — React 19 · TypeScript · Vite · Vitest

Interfaz web para el sistema de evaluación crediticia. Se comunica con el **Microservicio A (credit-orchestrator)** en `localhost:8080` y permite evaluar solicitudes de crédito en tiempo real.

---

## 📋 Tabla de Contenidos

- [Capturas de Pantalla](#-capturas-de-pantalla)
- [Funcionalidades](#-funcionalidades)
- [Stack Tecnológico](#-stack-tecnológico)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Requisitos Previos](#-requisitos-previos)
- [Inicio Rápido](#-inicio-rápido)
- [Variables de Entorno](#-variables-de-entorno)
- [Decisiones de Arquitectura](#-decisiones-de-arquitectura)
- [Tests](#-tests)
- [Integración con el Backend](#-integración-con-el-backend)

---

## 🖥️ Funcionalidades

| Funcionalidad | Descripción |
|---|---|
| **Formulario de evaluación** | Cédula (Módulo 10), Monto, Tiempo (años), Salario |
| **Preview de cuota** | Calcula `monto / (años × 12)` en tiempo real mientras el usuario escribe |
| **Estado de carga** | Animación de pulsos mientras el backend procesa (~2-3 seg) |
| **Resultado detallado** | Tarjeta APROBADO/RECHAZADO con score, deuda mensual, cuota estimada |
| **Manejo de errores** | Violaciones de validación del backend (400) y errores de conexión (502/network) |
| **Historial de sesión** | Tabla con todas las evaluaciones realizadas, con opción de limpiar |

---

## 🛠️ Stack Tecnológico

| Componente | Tecnología |
|---|---|
| Framework UI | [React 19](https://react.dev) |
| Lenguaje | TypeScript 6 |
| Build tool | [Vite 8](https://vite.dev) |
| Testing | [Vitest 4](https://vitest.dev) + [@testing-library/react](https://testing-library.com) |
| Estilos | Vanilla CSS (dark mode, glassmorphism) |
| Tipografía | [Inter](https://fonts.google.com/specimen/Inter) (Google Fonts) |

---

## 📁 Estructura del Proyecto

```
src/
├── api/
│   └── creditApi.ts          ← Cliente HTTP con AbortSignal
├── components/
│   ├── icons/
│   │   └── index.tsx         ← SVG icons como componentes reutilizables
│   ├── ui/
│   │   └── ScoreMeter.tsx    ← Barra de score con ARIA progressbar
│   ├── feedback/
│   │   └── index.tsx         ← EmptyState · LoadingState · ErrorState · FeedbackGuard
│   ├── CreditForm.tsx        ← Formulario controlado (sin estado interno)
│   ├── ResultCard.tsx        ← Tarjeta de resultado con semántica HTML5
│   └── EvaluationHistory.tsx ← Tabla de historial accesible
├── constants/
│   └── index.ts              ← Constantes (endpoint, thresholds)
├── hooks/
│   └── useEvaluateCredit.ts  ← Toda la lógica de estado (useReducer + AbortController)
├── test/
│   ├── setup.ts              ← Configuración global (jest-dom matchers)
│   ├── api/                  ← Tests del cliente HTTP
│   ├── hooks/                ← Tests del custom hook
│   ├── components/           ← Tests de componentes React
│   └── utils/                ← Tests de funciones puras
├── types/
│   └── index.ts              ← Tipos TypeScript centralizados
├── utils/
│   └── formatters.ts         ← Funciones puras (formato, cálculos)
├── App.tsx                   ← Orquestador (< 80 líneas)
├── App.css                   ← Design system completo
└── main.tsx                  ← Entry point
```

---

## ✅ Requisitos Previos

| Herramienta | Versión mínima |
|---|---|
| Node.js | 20+ |
| npm | 10+ |

El backend (`credit-orchestrator`) debe estar corriendo en `localhost:8080`.
Ver instrucciones en [`../credit-orchestrator/README.md`](../credit-orchestrator/README.md).

---

## 🚀 Inicio Rápido

### 1. Instalar dependencias

```bash
cd credit-frontend
npm install
```

### 2. Configurar variables de entorno (opcional)

```bash
cp .env.example .env
# En desarrollo el proxy de Vite gestiona todo, no se requiere cambio
```

### 3. Levantar el servidor de desarrollo

```bash
npm run dev
```

Abre [http://localhost:5173](http://localhost:5173) en el navegador.

> El servidor de desarrollo incluye un **proxy** que redirige `/v1/*` → `http://localhost:8080`, evitando problemas de CORS sin modificar el backend.

### Comandos disponibles

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo con HMR |
| `npm run build` | Build de producción (`tsc -b && vite build`) |
| `npm run preview` | Previsualizar el bundle de producción |
| `npm test` | Ejecutar todos los tests |
| `npm run test:watch` | Tests en modo watch (desarrollo) |
| `npm run test:coverage` | Tests + reporte de cobertura |
| `npm run lint` | ESLint |

---

## ⚙️ Variables de Entorno

| Variable | Valor por defecto | Descripción |
|---|---|---|
| `VITE_API_URL` | `""` (vacío) | URL base del backend. Vacío = proxy de Vite activo |

**Desarrollo:** dejar vacío. El proxy de `vite.config.ts` redirige automáticamente.

**Producción:** establecer al dominio real:
```env
VITE_API_URL=https://api.mi-empresa.com
```

---

## 🏛️ Decisiones de Arquitectura

### Separación por capas

El proyecto sigue una **arquitectura en capas** análoga al backend hexagonal:

```
UI (components)
     ↓
Custom Hook (useEvaluateCredit)   ← toda la lógica de estado
     ↓
API Client (creditApi.ts)         ← solo HTTP, sin lógica
     ↓
Backend (credit-orchestrator)
```

### Custom Hook con `useReducer`

`useEvaluateCredit` centraliza **todos los estados** en un único reducer con transiciones explícitas:

```
idle → loading → success
              ↘ error
```

Esto elimina estados inconsistentes imposibles (ej: `loading=true` y `error` a la vez).

### `AbortController`

Cada llamada al backend cancela la anterior mediante un `AbortController`. Evita que una respuesta tardía sobreescriba un resultado más reciente.

### `useCallback` + `useId`

- `useCallback`: memoiza handlers de formulario para evitar re-renders de los inputs en cada keystroke.
- `useId`: genera IDs estables y únicos para la asociación `<label for="...">` sin riesgo de colisiones en SSR.

### Accesibilidad (WCAG 2.1)

| Elemento | Implementación |
|---|---|
| Estados de carga | `role="status"` + `aria-live="polite"` |
| Errores | `role="alert"` (anunciado inmediatamente por screen readers) |
| Formulario | `aria-busy`, `aria-required`, `aria-describedby` para hints |
| Tabla | `scope="col"`, `<caption class="sr-only">` |
| Datos | `<dl>/<dt>/<dd>` para pares clave-valor, `<time dateTime>` para fechas |
| Resultado | `<article>` con `aria-label` describiendo el estado |

---

## 🧪 Tests

El proyecto cuenta con **87 tests** organizados por capa:

```
src/test/
├── utils/
│   └── formatters.test.ts        (17 tests) — funciones puras
├── api/
│   └── creditApi.test.ts         (6 tests)  — cliente HTTP con fetch mock
├── hooks/
│   └── useEvaluateCredit.test.ts (11 tests) — hook con API mockeada
└── components/
    ├── CreditForm.test.tsx        (15 tests) — formulario
    ├── ResultCard.test.tsx        (14 tests) — tarjeta de resultado
    ├── EvaluationHistory.test.tsx (11 tests) — tabla de historial
    └── feedback.test.tsx          (13 tests) — estados de la UI
```

### Ejecutar los tests

```bash
# Una sola vez
npm test

# Modo watch (desarrollo)
npm run test:watch

# Con reporte de cobertura HTML
npm run test:coverage
# → Ver resultado en: coverage/index.html
```

### Estrategia de testing

| Capa | Estrategia |
|---|---|
| **Utilidades** | Tests puros sin mocks — entradas → salidas esperadas |
| **API client** | `vi.stubGlobal('fetch', vi.fn())` — verifica llamadas HTTP y manejo de errores |
| **Custom hook** | `renderHook` + `act` + `vi.spyOn(creditApi)` — verifica todas las transiciones de estado |
| **Componentes** | `render` + `@testing-library/user-event` — simula interacciones reales del usuario |

---

## 🔗 Integración con el Backend

### Endpoint consumido

```
POST http://localhost:8080/v1/credit-evaluations
```

**Request:**
```json
{
  "cedula": "1713175071",
  "montoSolicitado": 5000.00,
  "salario": 2000.00
}
```

> ⚠️ El campo **Tiempo en años** es exclusivo del frontend. Se usa para calcular la cuota mensual estimada (`monto / (años × 12)`) pero no se envía al backend.

**Response exitosa (201):**
```json
{
  "evaluationId": "uuid",
  "cedula": "1713175071",
  "montoSolicitado": 5000.00,
  "salario": 2000.00,
  "score": 83,
  "deudaMensual": 210.50,
  "estado": "APROBADO",
  "fechaEvaluacion": "2026-05-04T10:00:00"
}
```

### Levantando el sistema completo

Desde la carpeta raíz (`PruebaHiiro/`):

```bash
# 1. Compilar los microservicios
cd risk-service && ./mvnw package -DskipTests && cd ..
cd credit-orchestrator && ./mvnw package -DskipTests && cd ..

# 2. Levantar backend con Docker Compose
docker-compose up --build

# 3. Levantar el frontend (en otra terminal)
cd credit-frontend
npm run dev
```

Acceder a [http://localhost:5173](http://localhost:5173).

---

## 🎨 Design System

El design system está definido en `src/App.css` mediante variables CSS:

| Token | Valor | Uso |
|---|---|---|
| `--bg-base` | `#0b0e1a` | Fondo principal |
| `--accent` | `#6366f1` | Indigo — botones, focus |
| `--green` | `#10b981` | Estado APROBADO |
| `--red` | `#ef4444` | Estado RECHAZADO |
| `--amber` | `#f59e0b` | Score medio |
| `--font` | `Inter, system-ui` | Tipografía |

El diseño usa **glassmorphism** (`backdrop-filter: blur`) con modo oscuro forzado para mantener contraste WCAG AA en todos los elementos interactivos.
