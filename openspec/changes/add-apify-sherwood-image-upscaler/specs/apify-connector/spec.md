# apify-connector (delta)

## ADDED Requirements

### Requirement: The image upscaler bills delivered images only

`apify#sherwood/image-upscaler-batch` SHALL count `image_upscaled` as the rows
whose `status` is `ok`, `extra_megapixel` as the sum over those rows of the
started output megapixels above 4, and `face_restored` as those rows whose
`facesRestored` is true.

#### Scenario: Mixed outcomes

- **WHEN** a run returns `ok` rows of 4, 4.01 and 9.5 megapixels, the last two
  with faces restored, plus one `skipped` and one `error` row
- **THEN** the evidence is 3 `image_upscaled`, 7 `extra_megapixel`, 2
  `face_restored` and 1 `actor_start`

### Requirement: The image upscaler accepts only countable inputs

The binding SHALL require a non-empty `imageUrls` with one image per entry and
SHALL reject the actor's alias and dataset inputs, so that the estimate covers
every image the run can bill.

#### Scenario: Two URLs in one entry

- **WHEN** an `imageUrls` entry holds two comma-separated URLs
- **THEN** the run fails INVALID_INPUT before any wire call

#### Scenario: Estimate at the cap

- **WHEN** three images are estimated with the default `maxOutputMegapixels`
- **THEN** the evidence is 3 `image_upscaled`, 36 `extra_megapixel` and 1
  `actor_start`
