---
name: model-specs-system
description: Per-model storage and color filtering for sell flow + admin product creation + variant manager
type: feature
---
Storage and color options are filtered per device model via `src/data/deviceSpecs.ts`.

- `MODEL_SPECS` holds explicit per-model overrides keyed by `DeviceModel.id` from `src/data/devices.ts` (covers iPhone 13–17, Galaxy S10–S25 + Z Fold/Flip, Pixel 6–10, Xiaomi 12–15 + Mi 11, OnePlus 9–13, Huawei P/Mate, iPad Pro/Air/Mini current gen, Galaxy Tab S8–S10 + A9, AirPods, Apple Watch, consoles).
- Series-level `CATEGORY_RULES` provide fallback specs for any model without an explicit entry (matched by name keywords like "ultra", "pro", "max").
- `getStorageOptionsForModel(model, categoryId)` and `getColorOptionsForModel(model, categoryId)` are the public API — return filtered subsets of `storageOptions` / `colorOptions` from `devices.ts`. Color list always includes `other` ("Altă culoare") as escape hatch.

Wired into:
- `src/components/DeviceSelector.tsx` (sell flow): storage + color steps use filtered lists for the chosen model.
- `src/components/admin/ProductForm.tsx`: storage/color dropdowns enabled only after model is picked, filtered per model. Changing model resets storage/color values.
- `src/components/admin/ProductVariantsManager.tsx`: variant editor resolves the matching `DeviceModel` from product.brand + product.category + product.name and filters dropdowns accordingly.

When adding new device models to `devices.ts`, optionally add an entry in `MODEL_SPECS` for accuracy; otherwise the series fallback applies automatically.
