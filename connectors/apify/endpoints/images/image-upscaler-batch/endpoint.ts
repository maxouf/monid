import { z } from "zod";
import { defineEndpoint, Unit, UsageModelKind } from "@shared/core";
import { zImageUpscalerBatchBody } from "./schema/inputs.ts";
import { zImageUpscalerBatchOutput } from "./schema/output.ts";

/**
 * sherwood/image-upscaler-batch — Upscale Images.
 *
 * PURE DATA: the async machinery (lifecycle + fromError) is inherited
 * leaf-wise from the apify provider; the actorId is baked into the start
 * path (owner/name → owner~name, the Apify composite-id form).
 */
export default defineEndpoint({
    meta: {
        displayName: "Upscale Images",
        summary:
            "Upscale images 2x, 4x or to a target size with SeedVR2, with " +
            "optional face restoration.",
        description:
            "Enlarges existing images with the SeedVR2 super-resolution " +
            "model: 2x, 4x, or until the longest side reaches a target in " +
            "pixels. Takes a list of image URLs and returns one row per " +
            "image with the upscaled file's URL, width, height and status. " +
            "Optional face restoration (CodeFormer) repairs blurry or " +
            "damaged faces in old and low-resolution photos first. Outputs " +
            "JPG, PNG or WebP; PNG and WebP keep transparency. It does not " +
            "generate, retouch or remove anything from an image: for a new " +
            "image or a prompt-based edit, use an image generation endpoint.",
        docsUrl: "https://apify.com/sherwood/image-upscaler-batch",
        categories: ["image-generation"],
        notes: [
            "The size cap applies to every image: 4x on an input above 1 MP " +
            "exceeds the default maxOutputMegapixels of 16, so the image is " +
            "upscaled by a smaller factor. Read factor, width and height in " +
            "the row, and raise maxOutputMegapixels (up to 64) when the full " +
            "size matters.",
            "Billing: one image_upscaled per delivered image, with up to 4 " +
            "output megapixels included, then one extra_megapixel per started " +
            "megapixel above 4. Failed and skipped images are not billed.",
            "restoreFaces bills face_restored on every delivered image, " +
            "whether or not it contains a face: send photos without people " +
            "in a separate call.",
            "Rows arrive in completion order, not input order: match them with " +
            "index, the position of the image in imageUrls.",
            "Check status on every row: a run succeeds even when some images " +
            "fail, and those rows carry status error with errorCode and error.",
            "outputUrl points to temporary run storage: download the file " +
            "rather than keeping the link.",
            "A URL that contains a comma, a semicolon or a space is rejected: " +
            "percent-encode those characters.",
        ],
    },
    /** PUBLIC identity (design D22): the actor's own owner/slug path. */
    endpoint: "/sherwood/image-upscaler-batch",
    request: {
        method: "POST",
        path: "/v2/acts/sherwood~image-upscaler-batch/runs",
    },
    // the actor's own published default run timeout exceeds the provider's
    // 300 s budget (defaultRunOptions.timeoutSecs, 2026-12-17)
    timeouts: { runMs: 3_600_000 },
    input: {
        schema: {
            // ONE way in. The actor merges six aliases and can read another
            // Apify dataset; either would add images the estimate cannot
            // see, so they are dropped here and the binding is strict.
            body: zImageUpscalerBatchBody.omit({
                imageFiles: true,
                datasetId: true,
                urlField: true,
                maxImagesPerItem: true,
                keepFields: true,
                imageUrl: true,
                urls: true,
                images: true,
                startUrls: true,
            }).extend({
                // required: with no image the actor processes (and bills)
                // its two sample pictures. The actor splits a list entry on
                // commas, semicolons and whitespace unless it is a data URI,
                // so the pattern keeps one entry = one image.
                imageUrls: z.array(
                    z.string().regex(/^(data:.+|[^\s,;]+)$/),
                ).min(1).describe(
                    "Images to upscale, one per entry: public JPG, PNG or " +
                        "WebP URLs, Google Drive or Dropbox share links, or " +
                        "base64 data URIs. 25 MB maximum each. Duplicates " +
                        "are processed once.",
                ),
                // VERIFIED published defaults (D25): both bound the bill
                maxImages: zImageUpscalerBatchBody.shape.maxImages
                    .unwrap().default(100),
                maxOutputMegapixels: zImageUpscalerBatchBody.shape
                    .maxOutputMegapixels.unwrap().default(16),
            }).strict(),
        },
    },
    // Published dataset-item schema (design D29): passthrough
    // DOCUMENTATION — non-strict, all-optional ("required" stripped), so
    // catalogs and agents see the output shape while vendor drift can
    // never fail a paid run; the drift suite reports field changes.
    output: { schema: zImageUpscalerBatchOutput },
    usage: {
        /** The WHOLE published card (design D29): every charge event the
         *  actor publishes is a line, ids normalize from the event names
         *  (D28), amounts are the Business-tier (GOLD) rates read from
         *  /v2/acts pricingInfos on 2026-12-17. */
        model: {
            kind: UsageModelKind.COMPOSITE,
            components: {
                actor_start: {
                    kind: UsageModelKind.PER_CALL,
                    label: "base fee",
                    // vendor charge event: "apify-actor-start" — one per GB
                    // of memory; the actor is capped at 1 GB
                    consumes: { credit: "default", amount: 0.00005 },
                },
                image_upscaled: {
                    kind: UsageModelKind.PER_UNIT,
                    unit: Unit.RESULT,
                    label: "images",
                    description:
                        "one delivered image, 4 output megapixels included",
                    // vendor charge event: "image-upscaled"
                    consumes: { credit: "default", amount: 0.012 },
                },
                extra_megapixel: {
                    kind: UsageModelKind.PER_UNIT,
                    unit: Unit.RESULT,
                    label: "extra megapixels",
                    description:
                        "each started output megapixel above 4, per image",
                    // vendor charge event: "extra-megapixel"
                    consumes: { credit: "default", amount: 0.0016 },
                },
                face_restored: {
                    kind: UsageModelKind.PER_UNIT,
                    unit: Unit.RESULT,
                    label: "face restoration",
                    description: "one delivered image with restoreFaces on",
                    // vendor charge event: "face-restored"
                    consumes: { credit: "default", amount: 0.004 },
                },
            },
        },
        /** Upper bound: input sizes are unknowable before the run, so every
         *  image is held at the output cap. */
        estimate: ({ data }) => {
            const body = data.input.body;
            const images = Math.min(body.imageUrls.length, body.maxImages);
            return {
                counts: {
                    image_upscaled: images,
                    extra_megapixel: images *
                        Math.max(0, body.maxOutputMegapixels - 4),
                    ...(body.restoreFaces === true
                        ? { face_restored: images }
                        : {}),
                },
            };
        },
        /** OVERRIDES the provider evidence: only status "ok" rows are
         *  charged, and the extra megapixels follow the actor's own formula
         *  on the row's published `megapixels`. */
        evidence: ({ data, utils }) => {
            const rows = Array.isArray(data.output) ? data.output : [];
            let images = 0;
            let extra = 0;
            let faces = 0;
            for (const row of rows) {
                if (utils.json.optionalGet(row, "$.status") !== "ok") continue;
                images += 1;
                const size = utils.json.optionalNum(row, "$.megapixels") ?? 0;
                extra += Math.max(0, Math.ceil(size - 4));
                if (utils.json.optionalGet(row, "$.facesRestored") === true) {
                    faces += 1;
                }
            }
            return {
                counts: {
                    image_upscaled: images,
                    extra_megapixel: extra,
                    ...(faces > 0 ? { face_restored: faces } : {}),
                },
            };
        },
    },
});
