# MVP - Sistema de Fidelización para Cafeterías
## Plan de Desarrollo: 2 Semanas

## Objetivo
Lanzar MVP funcional en 2 semanas para validar:
1. Cafeterías dispuestas a pagar
2. Clientes usan el sistema de sellos
3. Modelo de negocio viable

---

## Stack Tecnológico

- **Frontend:** Next.js 16 (App Router) - **JavaScript**
- **Backend:** Next.js API Routes - **JavaScript**
- **Base de Datos:** MySQL **local**
- **ORM:** Prisma
- **Estilos:** CSS Modules
- **Autenticación:** NextAuth.js (Auth.js v5)
- **Pagos:** Flow (pasarela de pago chilena)
- **Hosting:** Vercel (frontend + API)
- **QR Generation:** qrcode.js o API externa

---

## Semana 1: Fundación y Core Features

### Día 1-2: Setup y Autenticación
**Tareas:**
- Configurar proyecto Next.js
- Setup Prisma con MySQL
- Configurar NextAuth.js con credenciales
- Crear schema de Prisma (models iniciales)
- Implementar autenticación básica (registro/login)
- Crear layout del panel del dueño

**Entregables:**
- Usuarios pueden registrarse e iniciar sesión
- Panel básico protegido (`/app`)
- Base de datos configurada con Prisma

**Models Prisma necesarios:**
- `User` (id, email, password, subscriptionStatus, subscriptionEndsAt, flowCustomerId, createdAt)
- `Cafe` (id, userId, name, slug, stampsNeeded, qrCodeUrl, logoUrl, address, latitude, longitude, createdAt)

### Día 3-4: Gestión de Cafeterías
**Tareas:**
- CRUD básico de cafeterías
- Generación de slug único
- Generación de QR code
- Página de configuración (`/app/settings`)

**Entregables:**
- Dueño puede crear/editar su cafetería
- Generar y descargar QR único
- Ver preview de página del cliente

### Día 5: Sistema de Sellos (Backend)
**Tareas:**
- API endpoint para obtener sello (`/api/stamps`)
- Implementar todas las reglas anti-abuso
- Validación de dispositivo e IP
- Rate limiting

**Entregables:**
- Endpoint seguro que valida y registra sellos
- Logs de actividad sospechosa

**Models Prisma necesarios:**
- `Stamp` (id, cafeId, deviceId, deviceFingerprint, ipAddress, userAgent, latitude, longitude, timestamp, isVerified)
- `RateLimit` (id, ipAddress, cafeId, lastAttempt, attemptsCount, blockedUntil)
- `SuspiciousActivity` (id, cafeId, ipAddress, deviceId, activityType, timestamp, details)

---

## Semana 2: Frontend Cliente e Integración de Pagos

### Día 6-7: Página del Cliente (QR Landing)
**Tareas:**
- Página pública `/cafe/[slug]`
- Mostrar nombre y logo de cafetería
- Contador de sellos (X de Y)
- Barra de progreso visual
- Botón "Obtener sello ahora"
- Mensaje de recompensa disponible

**Entregables:**
- Cliente puede escanear QR y ver su tarjeta
- Obtener sellos con validación completa

**Features:**
- Diseño mobile-first
- Estilos con CSS Modules
- Animación al obtener sello
- Feedback visual claro

### Día 8-9: Dashboard del Dueño
**Tareas:**
- Dashboard principal (`/app`)
- Métricas básicas:
  - Sellos entregados hoy
  - Total clientes activos (dispositivos únicos)
  - Recompensas disponibles
- Botón para marcar recompensa como canjeada
- Lista de actividad reciente

**Entregables:**
- Dueño ve métricas básicas
- Puede gestionar recompensas manualmente

### Día 10: Integración Flow (Pagos)
**Tareas:**
- Integrar SDK de Flow
- Crear plan de suscripción
- Página de checkout (`/app/billing`)
- Webhook para confirmar pagos
- Actualizar estado de suscripción del usuario

**Entregables:**
- Dueño puede suscribirse y pagar
- Sistema valida suscripción activa
- Renovación automática

**Flujo:**
1. Usuario completa registro → 14 días gratis
2. Después de 14 días → redirigir a `/app/billing`
3. Checkout con Flow → $15.000 CLP/mes
4. Webhook confirma pago → activar suscripción
5. Renovación automática cada mes

---

## Reglas Anti-Abuso (Implementación Completa)

### Validaciones en Servidor (Todas obligatorias):

1. **Límite Temporal Dispositivo**
   - 1 sello cada 30 minutos por dispositivo/cafetería
   - Query Prisma: `stamps.findFirst({ where: { deviceId, cafeId, timestamp: { gte: hace30Min } } })`

2. **Límite Temporal IP**
   - 1 sello cada 15 minutos por IP/cafetería
   - Query Prisma: `stamps.findFirst({ where: { ipAddress, cafeId, timestamp: { gte: hace15Min } } })`

3. **Límite Diario Dispositivo**
   - Máximo 3 sellos/día por dispositivo/cafetería
   - Query Prisma: `stamps.count({ where: { deviceId, cafeId, timestamp: { gte: inicioDelDia } } })`

4. **Límite Diario IP**
   - Máximo 5 sellos/día por IP/cafetería
   - Query Prisma: `stamps.count({ where: { ipAddress, cafeId, timestamp: { gte: inicioDelDia } } })`

5. **Device Fingerprinting**
   - Generar hash de: User-Agent + Screen Resolution + Timezone + Language
   - Almacenar en `deviceFingerprint` campo
   - Validar contra dispositivos conocidos

6. **Geolocalización (Opcional pero Recomendado)**
   - Solicitar permiso al primer sello
   - Validar distancia < 100m de coordenadas de cafetería
   - Si no hay permiso, permitir pero marcar como "no verificado"

7. **Rate Limiting**
   - Máximo 10 requests/hora por IP
   - Bloquear IP temporalmente si excede
   - Tabla `RateLimit` para tracking

8. **Detección de Patrones Sospechosos**
   - Mismo dispositivo en múltiples cafeterías en < 1 hora → ALERTAR
   - Misma IP genera > 10 dispositivos únicos/día → ALERTAR
   - Registrar en `SuspiciousActivity`

9. **Validación de Timestamp**
   - Rechazar si timestamp del cliente difiere > 5 minutos del servidor
   - Prevenir manipulación de tiempo

10. **Cooldown Escalonado**
    - 1er sello: inmediato
    - 2do sello: esperar 30 min
    - 3er sello del día: esperar 1 hora desde el 2do

**Código de Validación (Pseudocódigo con Prisma - JavaScript):**
```javascript
import { prisma } from '@/lib/prisma';

async function validarSello(req) {
  const { deviceId, cafeId, geolocation } = req.body;
  const ip = req.ip || req.headers['x-forwarded-for'];
  const userAgent = req.headers['user-agent'];
  
  // 1. Verificar rate limit IP
  const rateLimit = await prisma.rateLimit.findUnique({
    where: { ipAddress_cafeId: { ipAddress: ip, cafeId } }
  });
  
  if (rateLimit?.blockedUntil && rateLimit.blockedUntil > new Date()) {
    return { error: 'Demasiados intentos. Intenta más tarde.' };
  }
  
  // 2. Verificar límite temporal dispositivo
  const hace30Min = new Date(Date.now() - 30 * 60 * 1000);
  const selloReciente = await prisma.stamp.findFirst({
    where: {
      deviceId,
      cafeId,
      timestamp: { gte: hace30Min }
    }
  });
  
  if (selloReciente) {
    return { error: 'Debes esperar 30 minutos entre sellos.' };
  }
  
  // 3. Verificar límite temporal IP
  const hace15Min = new Date(Date.now() - 15 * 60 * 1000);
  const selloRecienteIP = await prisma.stamp.findFirst({
    where: {
      ipAddress: ip,
      cafeId,
      timestamp: { gte: hace15Min }
    }
  });
  
  if (selloRecienteIP) {
    return { error: 'Límite de tiempo alcanzado.' };
  }
  
  // 4. Verificar límite diario dispositivo
  const inicioDelDia = new Date();
  inicioDelDia.setHours(0, 0, 0, 0);
  
  const sellosHoy = await prisma.stamp.count({
    where: {
      deviceId,
      cafeId,
      timestamp: { gte: inicioDelDia }
    }
  });
  
  if (sellosHoy >= 3) {
    return { error: 'Límite diario alcanzado (3 sellos/día).' };
  }
  
  // 5. Verificar límite diario IP
  const sellosHoyIP = await prisma.stamp.count({
    where: {
      ipAddress: ip,
      cafeId,
      timestamp: { gte: inicioDelDia }
    }
  });
  
  if (sellosHoyIP >= 5) {
    return { error: 'Límite diario alcanzado.' };
  }
  
  // 6. Verificar geolocalización
  if (geolocation) {
    const cafe = await prisma.cafe.findUnique({ where: { id: cafeId } });
    if (cafe?.latitude && cafe?.longitude) {
      const distancia = calcularDistancia(
        geolocation.lat,
        geolocation.lng,
        Number(cafe.latitude),
        Number(cafe.longitude)
      );
      if (distancia > 100) {
        return { error: 'Debes estar cerca de la cafetería.' };
      }
    }
  }
  
  // 7. Verificar patrones sospechosos
  const hace1Hora = new Date(Date.now() - 60 * 60 * 1000);
  const cafesRecientes = await prisma.stamp.findMany({
    where: {
      deviceId,
      timestamp: { gte: hace1Hora }
    },
    select: { cafeId: true }
  });
  
  const cafesUnicos = new Set(cafesRecientes.map(s => s.cafeId));
  if (cafesUnicos.size > 1) {
    await prisma.suspiciousActivity.create({
      data: {
        cafeId,
        ipAddress: ip,
        deviceId,
        activityType: 'multiple_cafes',
        details: { cafes: Array.from(cafesUnicos) }
      }
    });
    return { error: 'Actividad sospechosa detectada.' };
  }
  
  // Si pasa todas → PERMITIR
  return { success: true };
}
```

---

## Modelo de Datos Completo (Prisma Schema)

```prisma
// schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

model User {
  id                String    @id @default(uuid())
  email             String    @unique
  password          String    // Hasheado con bcrypt
  subscriptionStatus String   @default("trial") // trial, active, cancelled, expired
  subscriptionEndsAt DateTime?
  flowCustomerId    String?
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt
  
  cafes             Cafe[]
  subscriptions     Subscription[]
  
  @@map("users")
}

model Cafe {
  id            String    @id @default(uuid())
  userId        String
  name          String
  slug          String    @unique
  stampsNeeded  Int       @default(7)
  qrCodeUrl     String
  logoUrl       String?
  address       String?
  latitude      Decimal?  @db.Decimal(10, 8)
  longitude     Decimal?  @db.Decimal(11, 8)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  user          User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  stamps        Stamp[]
  rateLimits    RateLimit[]
  suspiciousActivities SuspiciousActivity[]
  
  @@index([slug])
  @@index([userId])
  @@map("cafes")
}

model Stamp {
  id              String    @id @default(uuid())
  cafeId          String
  deviceId        String    // ID del localStorage
  deviceFingerprint String  // Hash de características del dispositivo
  ipAddress       String
  userAgent       String?
  latitude        Decimal?  @db.Decimal(10, 8)
  longitude       Decimal?  @db.Decimal(11, 8)
  timestamp       DateTime  @default(now())
  isVerified      Boolean   @default(false) // Si pasó geolocalización
  
  cafe            Cafe      @relation(fields: [cafeId], references: [id], onDelete: Cascade)
  
  @@index([cafeId, deviceId])
  @@index([cafeId, ipAddress])
  @@index([deviceId])
  @@index([ipAddress])
  @@index([timestamp])
  @@map("stamps")
}

model RateLimit {
  id            String    @id @default(uuid())
  ipAddress      String
  cafeId         String
  lastAttempt    DateTime  @default(now())
  attemptsCount  Int       @default(1)
  blockedUntil   DateTime?
  
  cafe           Cafe      @relation(fields: [cafeId], references: [id], onDelete: Cascade)
  
  @@unique([ipAddress, cafeId])
  @@index([ipAddress])
  @@index([blockedUntil])
  @@map("rate_limits")
}

model SuspiciousActivity {
  id            String    @id @default(uuid())
  cafeId        String
  ipAddress     String
  deviceId      String?
  activityType  String
  timestamp     DateTime  @default(now())
  details       Json?     // Detalles adicionales en JSON
  
  cafe          Cafe      @relation(fields: [cafeId], references: [id], onDelete: Cascade)
  
  @@index([cafeId, timestamp])
  @@index([ipAddress])
  @@map("suspicious_activities")
}

model Subscription {
  id                  String    @id @default(uuid())
  userId              String
  flowSubscriptionId  String    @unique
  status              String    // active, cancelled, expired
  currentPeriodStart  DateTime
  currentPeriodEnd    DateTime
  createdAt           DateTime  @default(now())
  updatedAt           DateTime  @updatedAt
  
  user                User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@index([userId])
  @@index([flowSubscriptionId])
  @@map("subscriptions")
}
```

---

## Configuración NextAuth.js

### Estructura de archivos:
```
src/
  app/
    api/
      auth/
        [...nextauth]/
          route.js
  lib/
    auth.js
    prisma.js
```

### Configuración básica (`lib/auth.js`):
```javascript
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email }
        });

        if (!user) {
          return null;
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!isPasswordValid) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
        };
      }
    })
  ],
  pages: {
    signIn: "/login",
    signOut: "/login",
  },
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
      }
      return session;
    },
  },
};
```

---

## Flujo de Usuario Completo

### Dueño de Cafetería:
1. Registro → `/register`
2. Login → `/login`
3. Crear cafetería → `/app/settings`
   - Nombre, slug único
   - Configurar sellos necesarios (default: 7)
4. Descargar QR → `/app/settings`
5. Ver dashboard → `/app`
6. Después de 14 días → `/app/billing`
7. Pagar con Flow → $15.000/mes
8. Continuar usando el sistema

### Cliente:
1. Escanea QR → `/cafe/[slug]`
2. Ve su tarjeta de sellos
3. Presiona "Obtener sello ahora"
4. Sistema valida todas las reglas
5. Si pasa → sello otorgado
6. Al completar → ve "¡Café gratis disponible!"
7. Barista marca como canjeado desde panel

---

## Integración Flow - Detalles Técnicos

### Setup Flow:
1. Crear cuenta en Flow
2. Obtener API keys (test y producción)
3. Configurar webhooks en Flow dashboard
4. Crear plan de suscripción en Flow ($15.000 CLP/mes)

### Endpoints Necesarios:

**POST /api/flow/create-subscription**
- Crear suscripción en Flow
- Retornar URL de checkout

**POST /api/flow/webhook**
- Recibir eventos de Flow
- Actualizar estado de suscripción
- Manejar: payment.success, payment.failed, subscription.cancelled

**GET /app/billing**
- Mostrar estado actual de suscripción
- Botón para suscribirse/renovar
- Historial de pagos

### Variables de Entorno:
```env
# Database (MySQL local)
DATABASE_URL="mysql://user:password@localhost:3306/database"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generar_con_openssl_rand_base64_32"

# Flow
FLOW_API_KEY=tu_api_key
FLOW_SECRET_KEY=tu_secret_key
FLOW_WEBHOOK_SECRET=tu_webhook_secret
FLOW_PLAN_ID=id_del_plan_15k
```

---

## Features que NO se incluyen (Post-MVP)

- Menú digital
- Promociones
- Notificaciones push/email
- Analytics avanzados
- Registro de clientes por email
- Multi-local por usuario
- API pública
- App móvil nativa
- Reportes exportables
- Integraciones externas

---

## Cronograma Detallado (10 Días Útiles)

### Semana 1:
- **Día 1:** Setup proyecto + Prisma + MySQL + NextAuth básico
- **Día 2:** Completar autenticación + Layout panel dueño
- **Día 3:** CRUD cafeterías + Generación de slug
- **Día 4:** Generación QR + Página configuración
- **Día 5:** Sistema de sellos backend + Reglas anti-abuso

### Semana 2:
- **Día 6:** Página del cliente (QR landing) - Parte 1
- **Día 7:** Página del cliente - Parte 2 + Integración API sellos
- **Día 8:** Dashboard dueño + Métricas básicas
- **Día 9:** Integración Flow - Setup + Checkout
- **Día 10:** Webhooks Flow + Testing completo + Deploy

---

## Checklist Pre-Lanzamiento

### Funcionalidad:
- [ ] Usuarios pueden registrarse e iniciar sesión
- [ ] Dueños pueden crear y configurar su cafetería
- [ ] QR se genera correctamente y es único
- [ ] Clientes pueden obtener sellos (con todas las validaciones)
- [ ] Dashboard muestra métricas correctas
- [ ] Recompensas se pueden marcar como canjeadas
- [ ] Pagos con Flow funcionan (test y producción)
- [ ] Webhooks de Flow procesan correctamente
- [ ] Suscripciones se renuevan automáticamente

### Seguridad:
- [ ] Todas las reglas anti-abuso implementadas
- [ ] Rate limiting funciona
- [ ] Geolocalización valida distancia
- [ ] Device fingerprinting implementado
- [ ] Logs de actividad sospechosa funcionan
- [ ] Passwords hasheados (bcrypt)
- [ ] API endpoints protegidos con autenticación

### UX:
- [ ] Diseño mobile-first
- [ ] Carga rápida (< 2 segundos)
- [ ] Feedback visual al obtener sello
- [ ] Mensajes de error claros
- [ ] Onboarding básico para nuevos dueños

### Testing:
- [ ] Probar todas las reglas anti-abuso
- [ ] Probar flujo de pago completo
- [ ] Probar en múltiples dispositivos
- [ ] Probar con diferentes IPs
- [ ] Probar edge cases

---

## Métricas de Éxito (Post-Lanzamiento)

**Primeras 2 semanas:**
- ¿Cuántas cafeterías se registran?
- ¿Cuántas completan setup?
- ¿Cuántas escanean el QR?
- ¿Cuántos sellos se otorgan?
- ¿Cuántas suscripciones se activan?

**Objetivo mínimo:**
- 5-10 cafeterías registradas
- 3-5 cafeterías activas usando el sistema
- 50+ scans de QR
- 20+ sellos otorgados
- 1-2 suscripciones pagadas

---

## Riesgos y Mitigaciones

**Riesgo:** Flow puede tener curva de aprendizaje
**Mitigación:** Dedicar día completo (Día 9) solo a Flow, usar documentación oficial

**Riesgo:** Reglas anti-abuso muy complejas para 2 semanas
**Mitigación:** Priorizar las más críticas (límites temporales y diarios), geolocalización opcional

**Riesgo:** No hay tiempo para testing exhaustivo
**Mitigación:** Testing continuo durante desarrollo, validaciones en runtime con JavaScript

**Riesgo:** Base de datos puede ser cuello de botella
**Mitigación:** MySQL local con índices en campos críticos (deviceId, ipAddress, timestamp), optimización de queries con Prisma

---

## Recursos Necesarios

- Cuenta Flow (test y producción)
- Base de datos MySQL local
- Cuenta Vercel (free tier suficiente para MVP)
- Dominio (opcional para MVP, puede usar vercel.app)

---

## Resumen Ejecutivo

**MVP en 2 semanas con:**
- Sistema de sellos funcional y seguro
- Panel del dueño mínimo pero útil
- Integración completa de pagos con Flow
- Reglas anti-abuso robustas
- Listo para validar con usuarios reales

**Próximos pasos post-MVP:**
- Iterar basado en feedback
- Agregar features solicitadas
- Mejorar analytics
- Escalar infraestructura según necesidad

---

## Guías de Estilo y Mejores Prácticas

### Animaciones y Hover Effects

**IMPORTANTE: NO usar animaciones `translateY` en hover**

- ❌ **NO usar:** `transform: translateY()` en estados `:hover`
- ✅ **Usar en su lugar:** Cambios de color, sombras, gradientes, efectos de brillo/shine
- ✅ **Razón:** Las animaciones translateY en hover pueden causar problemas de accesibilidad y UX, especialmente en dispositivos móviles y para usuarios con sensibilidad al movimiento

**Ejemplos de hover effects permitidos:**
- Cambios de `background-color` o `background` (gradientes)
- Cambios de `box-shadow` (profundidad)
- Efectos de brillo/shine usando `::before` con gradientes
- Cambios de `border-color`
- Cambios de `opacity` (con cuidado)
- Efectos de fill usando `::before` o `::after` con `width` o `height`

**Ejemplos NO permitidos:**
- `transform: translateY(-2px)` en hover
- `transform: translateY(2px)` en hover
- Cualquier transformación que mueva el elemento verticalmente en hover

