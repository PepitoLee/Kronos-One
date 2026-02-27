"use client";

import { useCallback, useState, useRef } from "react";

type UploadStatus = "idle" | "uploading" | "success" | "error";

interface DNISideUploaderProps {
  label: string;
  description: string;
  side: "front" | "back";
  onExtracted: (data: Record<string, string | null>) => void;
  onError: (message: string) => void;
}

function DNISideUploader({
  label,
  description,
  side,
  onExtracted,
  onError,
}: DNISideUploaderProps) {
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [preview, setPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(
    async (file: File) => {
      if (!file.type.startsWith("image/")) {
        onError("Solo se permiten imágenes (JPG, PNG, WebP)");
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target?.result as string);
      reader.readAsDataURL(file);

      setStatus("uploading");

      try {
        const formData = new FormData();
        formData.append("dni_image", file);
        formData.append("side", side);

        const response = await fetch("/api/extract-dni", {
          method: "POST",
          body: formData,
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Error al procesar");
        }

        setStatus("success");
        onExtracted(result.data);
      } catch (err) {
        setStatus("error");
        onError(
          err instanceof Error ? err.message : "Error al procesar la imagen"
        );
      }
    },
    [side, onExtracted, onError]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const reset = () => {
    setStatus("idle");
    setPreview(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const Icon = side === "front" ? FrontIcon : BackIcon;

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-semibold text-gray-800">{label}</span>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => status !== "uploading" && inputRef.current?.click()}
        className={`
          relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed
          p-6 transition-all cursor-pointer min-h-[200px]
          ${isDragging
            ? "border-indigo-500 bg-indigo-50 scale-[1.01]"
            : status === "success"
              ? "border-emerald-400 bg-emerald-50"
              : status === "error"
                ? "border-red-400 bg-red-50"
                : "border-gray-300 bg-white hover:border-gray-400 hover:bg-gray-50"
          }
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />

        {preview ? (
          <img
            src={preview}
            alt={`DNI ${label}`}
            className="max-h-[160px] rounded-lg object-contain"
          />
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100">
              <Icon />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-gray-700">{description}</p>
              <p className="mt-1 text-xs text-gray-500">
                Arrastra o haz clic para subir
              </p>
            </div>
          </div>
        )}

        {status === "uploading" && (
          <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-white/90 backdrop-blur-sm">
            <div className="flex flex-col items-center gap-3">
              <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-gray-200 border-t-indigo-600" />
              <p className="text-sm font-medium text-gray-700">
                Extrayendo datos...
              </p>
            </div>
          </div>
        )}

        {status === "success" && (
          <div className="absolute top-3 right-3">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500">
              <svg className="h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
            </div>
          </div>
        )}
      </div>

      {(status === "success" || status === "error") && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            reset();
          }}
          className="self-start text-xs font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
        >
          Cambiar imagen
        </button>
      )}
    </div>
  );
}

function FrontIcon() {
  return (
    <svg className="h-7 w-7 text-gray-500" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 9h3.75M15 12h3.75M15 15h2.25M4.5 19.5h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Zm6-10.125a1.875 1.875 0 1 1-3.75 0 1.875 1.875 0 0 1 3.75 0Zm1.294 6.336a6.721 6.721 0 0 1-3.17.789 6.721 6.721 0 0 1-3.168-.789 3.376 3.376 0 0 1 6.338 0Z" />
    </svg>
  );
}

function BackIcon() {
  return (
    <svg className="h-7 w-7 text-gray-500" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 9.776c.112-.017.227-.026.344-.026h15.812c.117 0 .232.009.344.026m-16.5 0a2.25 2.25 0 0 0-1.883 2.542l.857 6a2.25 2.25 0 0 0 2.227 1.932H19.05a2.25 2.25 0 0 0 2.227-1.932l.857-6a2.25 2.25 0 0 0-1.883-2.542m-16.5 0V6A2.25 2.25 0 0 1 6 3.75h3.879a1.5 1.5 0 0 1 1.06.44l2.122 2.12a1.5 1.5 0 0 0 1.06.44H18A2.25 2.25 0 0 1 20.25 9v.776" />
    </svg>
  );
}

interface DNIUploaderProps {
  onExtracted: (data: Record<string, string | null>, side: "front" | "back") => void;
  onError: (message: string) => void;
}

export function DNIUploader({ onExtracted, onError }: DNIUploaderProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <DNISideUploader
        label="Parte Frontal"
        description="Foto, nombres, DNI, fecha de nacimiento"
        side="front"
        onExtracted={(data) => onExtracted(data, "front")}
        onError={onError}
      />
      <DNISideUploader
        label="Parte Trasera"
        description="Dirección, departamento, distrito"
        side="back"
        onExtracted={(data) => onExtracted(data, "back")}
        onError={onError}
      />
    </div>
  );
}
