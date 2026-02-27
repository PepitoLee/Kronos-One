# Kronos One — Módulo de Extracción de DNI

## Qué es esto

Submódulo del área de **Talento Humano** de Kronos One. Permite registrar trabajadores subiendo una foto de su DNI (frente y reverso). Una IA (Gemini 2.5 Flash) extrae automáticamente los datos y rellena el formulario.

**Estado actual**: Frontend funcional con extracción de IA. **Falta**: persistencia en base de datos y conexión al backend de Kronos.

---

## Stack

| Capa | Tecnología |
|------|-----------|
| Framework | Next.js 16 (App Router) + TypeScript |
| Estilos | Tailwind CSS 4 |
| IA/Visión | Gemini 2.5 Flash (Google AI) |
| Validación | Zod |

---

## Estructura del proyecto

```
src/
├── app/
│   ├── api/
│   │   └── extract-dni/
│   │       └── route.ts        ← API endpoint POST /api/extract-dni
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                ← Página principal
├── components/
│   ├── dni-uploader.tsx        ← Componente de upload dual (frente + reverso)
│   └── worker-form.tsx         ← Formulario con auto-fill
└── lib/
    ├── dni-schemas.ts          ← Tipos TypeScript + schemas Zod
    └── extract-dni.ts          ← Lógica de extracción con Gemini
```

---

## Cómo correr en local

```bash
git clone https://github.com/PepitoLee/Kronos-One.git
cd Kronos-One
npm install
```

Crear archivo `.env.local` en la raíz:

```env
GEMINI_API_KEY=<pedir_a_henry>
```

```bash
npm run dev
# Abrir http://localhost:3000
```

---

## Cómo funciona la extracción

### Flujo

```
Usuario sube foto DNI (frente)
        │
        ▼
POST /api/extract-dni  (FormData: dni_image + side="front")
        │
        ▼
Gemini 2.5 Flash analiza la imagen
        │
        ▼
Devuelve JSON con campos extraídos
        │
        ▼
Formulario se auto-rellena
        │
        ▼
Usuario sube foto DNI (reverso)
        │
        ▼
POST /api/extract-dni  (FormData: dni_image + side="back")
        │
        ▼
Nuevos campos se FUSIONAN con los anteriores (no se pisan)
        │
        ▼
Formulario completo → Usuario verifica y guarda
```

### API: POST /api/extract-dni

**Request** (multipart/form-data):
- `dni_image`: File (JPG, PNG, WebP, max 10MB)
- `side`: "front" | "back" (opcional, mejora la precisión del prompt)

**Response** (200):
```json
{
  "data": {
    "dni": "12345678",
    "apellido_paterno": "GARCIA",
    "apellido_materno": "LOPEZ",
    "nombres": "JUAN CARLOS",
    "fecha_nacimiento": "15/03/1990",
    "sexo": "M",
    "estado_civil": "SOLTERO",
    "direccion": "AV. AREQUIPA 1234 DPTO 501",
    "departamento": "LIMA",
    "provincia": "LIMA",
    "distrito": "LINCE",
    "ubigeo": "150116",
    "fecha_emision": "01/02/2020",
    "fecha_caducidad": "01/02/2028"
  }
}
```

Los campos que la IA no pueda leer vienen como `null`.

**Response** (error):
```json
{
  "error": "mensaje de error"
}
```

---

## Qué falta para conectar a Kronos

### 1. Base de datos (Supabase / PostgreSQL)

Crear tabla `workers` en el schema de Kronos. Migración sugerida:

```sql
CREATE TABLE workers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),

  -- Datos del DNI
  dni VARCHAR(8) UNIQUE NOT NULL,
  apellido_paterno VARCHAR(100) NOT NULL,
  apellido_materno VARCHAR(100) NOT NULL,
  nombres VARCHAR(150) NOT NULL,
  fecha_nacimiento DATE,
  sexo VARCHAR(1) CHECK (sexo IN ('M', 'F')),
  estado_civil VARCHAR(20),

  -- Domicilio
  direccion TEXT,
  departamento VARCHAR(50),
  provincia VARCHAR(50),
  distrito VARCHAR(50),
  ubigeo VARCHAR(6),

  -- Documento
  dni_fecha_emision DATE,
  dni_fecha_caducidad DATE,

  -- Imágenes del DNI (URLs en storage)
  dni_front_url TEXT,
  dni_back_url TEXT,

  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES users(id),

  -- Multi-tenant RLS
  CONSTRAINT fk_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id)
);

-- RLS obligatorio
ALTER TABLE workers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "tenant_isolation" ON workers
  USING (tenant_id = current_setting('app.tenant_id')::UUID);

-- Índices
CREATE INDEX idx_workers_tenant ON workers(tenant_id);
CREATE INDEX idx_workers_dni ON workers(dni);
```

### 2. Storage para imágenes del DNI

Las fotos del DNI deben guardarse en storage (MinIO / Supabase Storage):

```
/tenants/{tenant_id}/workers/{worker_id}/dni_front.jpg
/tenants/{tenant_id}/workers/{worker_id}/dni_back.jpg
```

### 3. API de persistencia

Crear endpoint en el backend de Kronos (NestJS) o como Server Action en Next.js:

```typescript
// Lo que hay que hacer en worker-form.tsx → handleSubmit:
// 1. Subir imágenes del DNI al storage
// 2. POST a la API de Kronos con los datos del formulario
// 3. Mostrar confirmación o errores

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  // TODO: Reemplazar con llamada real al backend
  const response = await fetch("/api/workers", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...formData,
      // Convertir fechas de DD/MM/YYYY a ISO
      fecha_nacimiento: parseDateToISO(formData.fecha_nacimiento),
    }),
  });
};
```

### 4. Integración con microservicio kronos-hr

Según el blueprint, este módulo pertenece al microservicio `kronos-hr`. La conexión sería:

```
Frontend (Next.js)
    │
    ▼
kronos-gateway (API Gateway)
    │
    ▼
kronos-hr (NestJS microservice)
    │
    ├── POST /hr/workers          → Crear trabajador
    ├── GET  /hr/workers          → Listar trabajadores
    ├── GET  /hr/workers/:id      → Detalle de trabajador
    ├── PUT  /hr/workers/:id      → Actualizar trabajador
    └── POST /hr/workers/extract  → Mover aquí la extracción de DNI
```

### 5. Validación con SUNAT (opcional pero recomendado)

Después de extraer el DNI, validar contra la API de SUNAT:
- Consulta por DNI → Confirmar que nombres coinciden
- Esto se haría en `kronos-connect` o directamente en `kronos-hr`

---

## Archivos clave que vas a modificar

| Archivo | Qué cambiar |
|---------|-------------|
| `src/components/worker-form.tsx` | Conectar `handleSubmit` al backend real |
| `src/app/api/extract-dni/route.ts` | Eventualmente mover a `kronos-hr` microservice |
| `src/lib/dni-schemas.ts` | Agregar campos extra si el formulario crece |

---

## Costo de la IA

- **Gemini 2.5 Flash**: ~$0.0001 por DNI procesado
- Gratis para desarrollo (Google AI Studio da generous free tier)
- API key: https://aistudio.google.com/apikey

---

## Notas importantes

- La extracción funciona con fotos de celular, escaneos, y capturas
- Si la foto es borrosa, los campos vienen como `null` — el usuario completa manualmente
- Los campos con badge **"IA"** fueron extraídos automáticamente
- El usuario SIEMPRE puede editar los campos antes de guardar
- **NUNCA** guardar las imágenes del DNI sin encriptación — es dato personal sensible (Ley 29733)
