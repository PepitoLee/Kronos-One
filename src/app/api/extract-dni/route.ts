import { NextRequest, NextResponse } from "next/server";
import { extractDNIFromImage } from "@/lib/extract-dni";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const VALID_SIDES = ["front", "back"] as const;

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("dni_image") as File | null;
    const sideParam = formData.get("side") as string | null;

    if (!file) {
      return NextResponse.json(
        { error: "No se envió ninguna imagen" },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Formato no soportado. Usa JPG, PNG o WebP" },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "La imagen excede el límite de 10MB" },
        { status: 400 }
      );
    }

    const side = VALID_SIDES.includes(sideParam as "front" | "back")
      ? (sideParam as "front" | "back")
      : "generic";

    const bytes = await file.arrayBuffer();
    const base64 = Buffer.from(bytes).toString("base64");

    const dniData = await extractDNIFromImage(base64, file.type, side);

    return NextResponse.json({ data: dniData });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Error al procesar la imagen";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
