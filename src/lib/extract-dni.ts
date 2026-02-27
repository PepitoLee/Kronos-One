import { GoogleGenerativeAI } from "@google/generative-ai";
import { dniDataSchema, type DNIData } from "./dni-schemas";

const FRONT_PROMPT = `Analiza esta imagen del FRENTE de un DNI peruano (Documento Nacional de Identidad) emitido por RENIEC.

El frente del DNI contiene: foto, número de DNI, apellido paterno, apellido materno, pre nombres, fecha de nacimiento, sexo, estado civil.

Extrae los datos visibles y devuelve un JSON con esta estructura:
{
  "dni": "número de 8 dígitos",
  "apellido_paterno": "primer apellido",
  "apellido_materno": "segundo apellido",
  "nombres": "nombres completos (pre nombres)",
  "fecha_nacimiento": "DD/MM/YYYY",
  "sexo": "M" o "F",
  "estado_civil": "SOLTERO" | "CASADO" | "VIUDO" | "DIVORCIADO",
  "direccion": null,
  "departamento": null,
  "provincia": null,
  "distrito": null,
  "ubigeo": null,
  "fecha_emision": null,
  "fecha_caducidad": null
}

Reglas:
- Si un campo NO es visible o legible, usa null
- Los nombres y apellidos van en MAYÚSCULAS tal como aparecen en el DNI
- Las fechas en formato DD/MM/YYYY
- Devuelve SOLO el JSON`;

const BACK_PROMPT = `Analiza esta imagen del REVERSO de un DNI peruano (Documento Nacional de Identidad) emitido por RENIEC.

El reverso del DNI contiene: dirección domiciliaria, departamento, provincia, distrito, ubigeo, fecha de emisión, fecha de caducidad, código de barras, huella, firma.

Extrae los datos visibles y devuelve un JSON con esta estructura:
{
  "dni": null,
  "apellido_paterno": null,
  "apellido_materno": null,
  "nombres": null,
  "fecha_nacimiento": null,
  "sexo": null,
  "estado_civil": null,
  "direccion": "dirección domiciliaria completa",
  "departamento": "departamento",
  "provincia": "provincia",
  "distrito": "distrito",
  "ubigeo": "código de ubigeo",
  "fecha_emision": "DD/MM/YYYY",
  "fecha_caducidad": "DD/MM/YYYY"
}

Reglas:
- Si un campo NO es visible o legible, usa null
- Las fechas en formato DD/MM/YYYY
- La dirección debe ser completa tal como aparece
- Devuelve SOLO el JSON`;

const GENERIC_PROMPT = `Analiza esta imagen de un DNI peruano (Documento Nacional de Identidad) emitido por RENIEC.

Extrae TODOS los datos visibles y devuelve un JSON con esta estructura exacta:
{
  "dni": "número de 8 dígitos",
  "apellido_paterno": "primer apellido",
  "apellido_materno": "segundo apellido",
  "nombres": "nombres completos (pre nombres)",
  "fecha_nacimiento": "DD/MM/YYYY",
  "sexo": "M" o "F",
  "estado_civil": "SOLTERO" | "CASADO" | "VIUDO" | "DIVORCIADO",
  "direccion": "dirección domiciliaria completa",
  "departamento": "departamento",
  "provincia": "provincia",
  "distrito": "distrito",
  "ubigeo": "código de ubigeo si es visible",
  "fecha_emision": "DD/MM/YYYY",
  "fecha_caducidad": "DD/MM/YYYY"
}

Reglas:
- Si un campo NO es visible o legible, usa null
- Los nombres y apellidos van en MAYÚSCULAS
- Las fechas en formato DD/MM/YYYY
- Devuelve SOLO el JSON`;

type DNISide = "front" | "back" | "generic";

const PROMPTS: Record<DNISide, string> = {
  front: FRONT_PROMPT,
  back: BACK_PROMPT,
  generic: GENERIC_PROMPT,
};

export async function extractDNIFromImage(
  imageBase64: string,
  mimeType: string,
  side: DNISide = "generic"
): Promise<DNIData> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY no está configurada");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.1,
    },
  });

  const result = await model.generateContent([
    { text: PROMPTS[side] },
    {
      inlineData: {
        data: imageBase64,
        mimeType,
      },
    },
  ]);

  const responseText = result.response.text();
  const parsed = JSON.parse(responseText);
  return dniDataSchema.parse(parsed);
}
