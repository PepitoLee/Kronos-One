"use client";

import { useState } from "react";
import { DNIUploader } from "./dni-uploader";
import {
  type DNIData,
  EMPTY_DNI_DATA,
  DNI_FIELD_LABELS,
} from "@/lib/dni-schemas";

type FormField = {
  key: keyof DNIData;
  type: "text" | "select";
  options?: string[];
  group: "identity" | "personal" | "location" | "document";
};

const FORM_FIELDS: FormField[] = [
  { key: "dni", type: "text", group: "identity" },
  { key: "apellido_paterno", type: "text", group: "identity" },
  { key: "apellido_materno", type: "text", group: "identity" },
  { key: "nombres", type: "text", group: "identity" },
  { key: "fecha_nacimiento", type: "text", group: "personal" },
  {
    key: "sexo",
    type: "select",
    options: ["M", "F"],
    group: "personal",
  },
  {
    key: "estado_civil",
    type: "select",
    options: ["SOLTERO", "CASADO", "VIUDO", "DIVORCIADO"],
    group: "personal",
  },
  { key: "direccion", type: "text", group: "location" },
  { key: "departamento", type: "text", group: "location" },
  { key: "provincia", type: "text", group: "location" },
  { key: "distrito", type: "text", group: "location" },
  { key: "ubigeo", type: "text", group: "location" },
  { key: "fecha_emision", type: "text", group: "document" },
  { key: "fecha_caducidad", type: "text", group: "document" },
];

const GROUP_CONFIG = [
  {
    key: "identity",
    label: "Datos de Identidad",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
      </svg>
    ),
  },
  {
    key: "personal",
    label: "Datos Personales",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
      </svg>
    ),
  },
  {
    key: "location",
    label: "Domicilio",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
      </svg>
    ),
  },
  {
    key: "document",
    label: "Datos del Documento",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
      </svg>
    ),
  },
] as const;

export function WorkerForm() {
  const [formData, setFormData] = useState<DNIData>(EMPTY_DNI_DATA);
  const [filledFields, setFilledFields] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleExtracted = (
    data: Record<string, string | null>,
    side: "front" | "back"
  ) => {
    let newFieldCount = 0;

    setFormData((prev) => {
      const merged = { ...prev };
      for (const [key, value] of Object.entries(data)) {
        if (value !== null && key in merged) {
          if ((merged as Record<string, string | null>)[key] === null) {
            newFieldCount++;
          }
          (merged as Record<string, string | null>)[key] = value;
        }
      }
      return merged as DNIData;
    });

    setFilledFields((prev) => {
      const next = new Set(prev);
      for (const [key, value] of Object.entries(data)) {
        if (value !== null) next.add(key);
      }
      return next;
    });

    const sideLabel = side === "front" ? "frontal" : "trasera";
    showToast(`Parte ${sideLabel} procesada correctamente`, "success");
  };

  const handleFieldChange = (key: keyof DNIData, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value || null }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    showToast("Trabajador registrado correctamente", "success");
  };

  const handleReset = () => {
    setFormData(EMPTY_DNI_DATA);
    setFilledFields(new Set());
  };

  const filledCount = Object.values(formData).filter(
    (v) => v !== null
  ).length;
  const totalCount = Object.keys(formData).length;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium shadow-lg transition-all animate-in slide-in-from-top-2
            ${toast.type === "success"
              ? "bg-emerald-600 text-white"
              : "bg-red-600 text-white"
            }`}
        >
          {toast.type === "success" ? (
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          ) : (
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
            </svg>
          )}
          {toast.message}
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Registro de Trabajador
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          Sube una foto del DNI (frente y reverso) para autocompletar los datos.
        </p>
      </div>

      {/* DNI Upload Section */}
      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-100">
              <svg className="h-5 w-5 text-indigo-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z" />
              </svg>
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">
                Escaneo de DNI
              </h2>
              <p className="text-xs text-gray-500">
                Sube ambos lados para extraer toda la información
              </p>
            </div>
          </div>
          {filledCount > 0 && (
            <div className="flex items-center gap-2">
              <div className="h-2 w-24 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-700"
                  style={{ width: `${(filledCount / totalCount) * 100}%` }}
                />
              </div>
              <span className="text-xs font-semibold text-gray-600">
                {filledCount}/{totalCount}
              </span>
            </div>
          )}
        </div>
        <DNIUploader
          onExtracted={handleExtracted}
          onError={(msg) => showToast(msg, "error")}
        />
      </section>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        {GROUP_CONFIG.map(({ key: group, label, icon }) => {
          const fields = FORM_FIELDS.filter((f) => f.group === group);
          return (
            <section
              key={group}
              className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <div className="mb-5 flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-gray-600">
                  {icon}
                </div>
                <h2 className="text-base font-semibold text-gray-900">
                  {label}
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
                {fields.map((field) => {
                  const value = formData[field.key] ?? "";
                  const wasFilled = filledFields.has(field.key);

                  return (
                    <div
                      key={field.key}
                      className={
                        field.key === "direccion" ? "sm:col-span-2" : ""
                      }
                    >
                      <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-gray-700">
                        {DNI_FIELD_LABELS[field.key]}
                        {wasFilled && (
                          <span className="inline-flex h-[18px] items-center rounded bg-emerald-100 px-1.5 text-[10px] font-bold tracking-wide text-emerald-700">
                            IA
                          </span>
                        )}
                      </label>
                      {field.type === "select" ? (
                        <select
                          value={value}
                          onChange={(e) =>
                            handleFieldChange(field.key, e.target.value)
                          }
                          className={`
                            block w-full rounded-lg border px-3 py-2.5 text-sm text-gray-900 outline-none transition-all
                            focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20
                            ${wasFilled
                              ? "border-emerald-300 bg-emerald-50"
                              : "border-gray-300 bg-white hover:border-gray-400"
                            }
                          `}
                        >
                          <option value="">Seleccionar...</option>
                          {field.options?.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={value}
                          onChange={(e) =>
                            handleFieldChange(field.key, e.target.value)
                          }
                          placeholder={DNI_FIELD_LABELS[field.key]}
                          className={`
                            block w-full rounded-lg border px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none transition-all
                            focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20
                            ${wasFilled
                              ? "border-emerald-300 bg-emerald-50"
                              : "border-gray-300 bg-white hover:border-gray-400"
                            }
                          `}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}

        {/* Actions */}
        <div className="flex items-center justify-between rounded-2xl border border-gray-200 bg-white px-6 py-4 shadow-sm">
          <p className="text-xs text-gray-500">
            Los campos marcados con{" "}
            <span className="inline-flex h-[18px] items-center rounded bg-emerald-100 px-1.5 text-[10px] font-bold tracking-wide text-emerald-700">
              IA
            </span>{" "}
            fueron extraídos automáticamente. Verifica antes de guardar.
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 active:bg-gray-100"
            >
              Limpiar
            </button>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 active:bg-indigo-800"
            >
              Registrar Trabajador
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
