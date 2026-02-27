import { z } from "zod";

export const dniDataSchema = z.object({
  dni: z.string().nullable(),
  apellido_paterno: z.string().nullable(),
  apellido_materno: z.string().nullable(),
  nombres: z.string().nullable(),
  fecha_nacimiento: z.string().nullable(),
  sexo: z.enum(["M", "F"]).nullable(),
  estado_civil: z.string().nullable(),
  direccion: z.string().nullable(),
  departamento: z.string().nullable(),
  provincia: z.string().nullable(),
  distrito: z.string().nullable(),
  ubigeo: z.string().nullable(),
  fecha_emision: z.string().nullable(),
  fecha_caducidad: z.string().nullable(),
});

export type DNIData = z.infer<typeof dniDataSchema>;

export const EMPTY_DNI_DATA: DNIData = {
  dni: null,
  apellido_paterno: null,
  apellido_materno: null,
  nombres: null,
  fecha_nacimiento: null,
  sexo: null,
  estado_civil: null,
  direccion: null,
  departamento: null,
  provincia: null,
  distrito: null,
  ubigeo: null,
  fecha_emision: null,
  fecha_caducidad: null,
};

export const DNI_FIELD_LABELS: Record<keyof DNIData, string> = {
  dni: "N° DNI",
  apellido_paterno: "Apellido Paterno",
  apellido_materno: "Apellido Materno",
  nombres: "Nombres",
  fecha_nacimiento: "Fecha de Nacimiento",
  sexo: "Sexo",
  estado_civil: "Estado Civil",
  direccion: "Dirección",
  departamento: "Departamento",
  provincia: "Provincia",
  distrito: "Distrito",
  ubigeo: "Ubigeo",
  fecha_emision: "Fecha de Emisión",
  fecha_caducidad: "Fecha de Caducidad",
};
