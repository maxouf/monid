# Proposal: add-apify-sherwood-image-upscaler

## Why

The open catalog generates and edits images, but has no endpoint that enlarges
an existing one. `sherwood/image-upscaler-batch` is a public, pay-per-event
Apify actor that does it with SeedVR2, one row per image. It is submitted by the
actor's publisher.

## What Changes

- **One endpoint**, `apify#sherwood/image-upscaler-batch`, under a new `images`
  folder of `connectors/apify/endpoints/`. Pure data on the existing provider
  lifecycle.
- **Whole published card (D29)** at the Business-tier (GOLD) rates read from
  `/v2/acts/{id}` `pricingInfos` on 2026-12-17: `actor_start` (flat),
  `image_upscaled`, `extra_megapixel`, `face_restored`.
- **One way in.** The actor merges six input aliases and can read another Apify
  dataset. Both could add images the estimate cannot count, so the binding drops
  them, requires `imageUrls` and is strict. The scaffolded mirror keeps every
  field.
- **Estimate as an upper bound (D25).** Input sizes are unknown before the run:
  each image is held at `maxOutputMegapixels`, the actor's published default of
  16 unless the caller lowers it.
- **Own evidence.** Only rows with `status: "ok"` bill. Extra megapixels are the
  started megapixels above 4, per row, from the published `megapixels`.
- Existing `image-generation` category; no new leaf.

## Capabilities

- `apify-connector`.

## Non-goals

- No `usage.consolidate` (owner decision 2026-09-17) and no new fixture: the
  shared chains serve this doc.
- No other actor from the same publisher.

## Impact

One endpoint tree, one `test-inputs.json` row, one `CHAIN_COUNTS` row, three
tests, one id. No engine, `shared/`, `config.yml` or `ENGINE_VERSION` change.
