import { z } from "zod";

/**
 * sherwood/image-upscaler-batch — actor input schema, scaffolded from the actor's PUBLISHED
 * input schema (GET /v2/acts/sherwood~image-upscaler-batch/builds/default →
 * actorDefinition.input) on 2026-12-17 via scripts/apify-scaffold.ts; curated
 * by hand thereafter (re-run the script to refresh; the drift suite
 * flags divergence — deno task drift). Non-strict by policy: the actor
 * accepts supersets — unknown fields pass through.
 */
export const zImageUpscalerBatchBody = z.object({
    imageUrls: z.array(z.string()).describe(
        "Public URLs of the images to upscale (JPG, PNG, WebP), as a list. Google Drive and Dropbox share links, Google Drive file IDs, base64 images and data URIs are accepted too. One dataset item is returned per image, with an index matching the input order. For a single URL, or several URLs in one com...",
    ).optional(),
    imageFiles: z.array(z.string()).describe(
        "Image files from your computer. Each is stored in a key-value store of your choice and read from its link. Through the API, give record links (https://api.apify.com/v2/key-value-stores/STORE/records/KEY) or any image URLs here. Merged with imageUrls.",
    ).optional(),
    datasetId: z.string().describe(
        "Read the image URLs from an Apify dataset: the output of a scraper, of sherwood/background-remover-batch or of sherwood/image-generator-batch. When this Actor runs as an integration after another Actor, leave it empty: the dataset of the run that triggered it is used. The sample imageUrls are ign...",
    ).optional(),
    urlField: z.string().describe(
        "Field of each dataset item that holds the image URL. Dots for nested fields, [] for every element of a list, [0] for the first one: outputUrl, highResolutionImages, images[].url, photo.thumbnails[0].url. Several fields separated by commas are tried in order. Empty: detected automatically (outputU...",
    ).optional(),
    maxImagesPerItem: z.number().int().min(1).max(100).describe(
        "How many image URLs to take from each dataset item, in order. Default 1: the first one, usually the main image.",
    ).optional(),
    keepFields: z.array(z.string()).describe(
        "Fields copied from each dataset item into its result, under source: asin, sku, url, title... Same path syntax as urlField.",
    ).optional(),
    imageUrl: z.string().describe(
        "A single image URL, or several URLs in one comma- or newline-separated string (they are split). A Google Drive or Dropbox share link, a Google Drive file ID, a base64 image or a data URI also works. Merged with imageUrls.",
    ).optional(),
    urls: z.array(z.string()).describe("Alias of imageUrls.").optional(),
    images: z.array(z.string()).describe("Alias of imageUrls.").optional(),
    startUrls: z.array(z.any()).describe(
        'Alias of imageUrls. Accepts plain strings or {"url": "..."} objects.',
    ).optional(),
    scale: z.enum(["2", "4"]).describe(
        "2 doubles width and height (4x the pixels). 4 quadruples them (16x the pixels). Output is capped by maxOutputMegapixels. Ignored when targetLongEdge is set.",
    ).optional(),
    restoreFaces: z.boolean().describe(
        "Run a face restoration model (CodeFormer) before upscaling: blurry, pixelated or damaged faces in old family photos, scans and low-res pictures come out sharp and natural; the rest of the image is then enlarged by SeedVR2. Every face in the picture is restored. Adds one 'Face restored' event per ...",
    ).optional(),
    faceFidelity: z.number().min(0).max(1).describe(
        "Only with restoreFaces. Balance between quality and faithfulness: 0 gives the sharpest faces but may invent details, 1 stays closest to the original face. 0.7 keeps the person recognizable while fixing the blur.",
    ).optional(),
    targetLongEdge: z.number().int().min(64).max(16384).describe(
        "Upscale each image until its longest side reaches this many pixels, for example 2048 for a Shopify product image or 3508 for an A4 print at 300 DPI. At most 4x per image, within maxOutputMegapixels. Images already this large are returned unchanged (status skipped) and not charged.",
    ).optional(),
    skipIfLongEdgeAtLeast: z.number().int().min(1).max(16384).describe(
        "Images whose longest side is already at least this many pixels are returned unchanged (status skipped, outputUrl = the original URL) and not charged. Useful when a dataset mixes thumbnails and full-size photos.",
    ).optional(),
    outputFormat: z.enum(["jpg", "png", "webp"]).describe(
        "File format of the upscaled image. Transparent inputs (cutouts from a background remover) keep their transparency in PNG and WebP; in JPG, transparent areas become white.",
    ).optional(),
    maxOutputMegapixels: z.number().int().min(1).max(64).describe(
        "Safety cap on the output size, in megapixels (width × height / 1,000,000). Images whose upscaled size would exceed it are upscaled to this size instead. 4 MP ≈ 2000×2000. Default 16.",
    ).optional(),
    maxImages: z.number().int().min(1).max(1000).describe(
        "Stop after this many images. Protects against oversized lists. Default 100.",
    ).optional(),
});
