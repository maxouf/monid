import { z } from "zod";

/**
 * sherwood/image-upscaler-batch — dataset ITEM schema, scaffolded from the actor's
 * PUBLISHED storages.dataset.fields on 2026-12-17 via
 * scripts/apify-scaffold.ts. Passthrough DOCUMENTATION (design D29):
 * non-strict, every field optional ("required" stripped) — output
 * validation can never fail a paid run over vendor drift; the drift
 * suite reports field additions/removals informationally.
 */
export const zImageUpscalerBatchOutputItem = z.object({
    index: z.number().int().describe(
        "Position of the image in your input list (0-based).",
    ).optional(),
    inputUrl: z.string().nullable().describe(
        "The image you supplied: its URL or share link, the Drive file ID, a short label for a base64 image, or the value read from the dataset.",
    ).optional(),
    sourceItemIndex: z.number().int().describe(
        "Position of the dataset item the image came from, when the input is a dataset.",
    ).optional(),
    source: z.record(z.string(), z.any()).describe(
        "Fields copied from that dataset item (keepFields).",
    ).optional(),
    outputUrl: z.string().nullable().describe(
        "Public URL of the upscaled image (stored in this run's key-value store). For a skipped image, the original URL.",
    ).optional(),
    width: z.number().int().nullable().describe(
        "Width of the upscaled image in pixels.",
    ).optional(),
    height: z.number().int().nullable().describe(
        "Height of the upscaled image in pixels.",
    ).optional(),
    megapixels: z.number().nullable().describe(
        "width × height / 1,000,000 of the upscaled image.",
    ).optional(),
    scale: z.string().describe(
        "Requested setting: 2, 4, or target (targetLongEdge).",
    ).optional(),
    factor: z.number().nullable().describe(
        "Factor actually applied (2, 4, or the one reaching targetLongEdge, lowered by maxOutputMegapixels); 1 when skipped.",
    ).optional(),
    format: z.string().describe("Output file format (jpg, png, webp).")
        .optional(),
    model: z.string().describe("Super-resolution model used.").optional(),
    facesRestored: z.boolean().describe(
        "true when the faces were restored (restoreFaces) before upscaling; false otherwise, including skipped and failed images.",
    ).optional(),
    faceModel: z.string().nullable().describe(
        "Face restoration model used, when facesRestored is true.",
    ).optional(),
    durationMs: z.number().int().describe(
        "Processing time for this image in milliseconds.",
    ).optional(),
    status: z.enum(["ok", "skipped", "error"]).describe(
        "ok when outputUrl is the upscaled image; skipped when the image was already large enough (not charged); error otherwise (not charged).",
    ).optional(),
    error: z.string().nullable().describe(
        "Why the image could not be upscaled, when status is error.",
    ).optional(),
    errorCode: z.string().nullable().describe(
        "Machine-readable reason when status is error, null otherwise: input_invalid (not an image source, invalid base64, over 25 MB), source_unreachable (dead URL, 404, web page instead of an image, Drive file not shared), upstream_error (the upscaling model failed), budget_reached (max cost per run rea...",
    ).optional(),
});
/** Tolerant by construction: an item that drifts off the documented
 *  shape still passes as a plain object — validation can NEVER fail a
 *  paid run; the typed branch is the documentation. */
export const zImageUpscalerBatchOutput = z.array(
    zImageUpscalerBatchOutputItem.or(z.record(z.string(), z.unknown())),
);
