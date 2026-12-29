# Moving the images off the old WordPress site

Status: waiting for network access to ruralbnbafrica.com from the workspace.

Facts (checked 29 Dec 2026)
- 559 rows in `media`, all with `legacy_url` like https://ruralbnbafrica.com/wp-content/uploads/2024/09/image.png
- Types: avif, jpeg, jpg, png, webp. `data_url` is empty for all rows.
- No article body contains an image, so only `media.legacy_url` needs changing.
- Every page reads `m.data_url || m.legacy_url`; share cards proxy only ruralbnbafrica.com URLs through /api/img.

Plan
1. Allow ruralbnbafrica.com and www.ruralbnbafrica.com in claude.ai Settings > Capabilities (new chats pick this up).
2. Read all `legacy_url` values from Neon and download each file.
3. Shrink anything wider than 1800px (JPEG/WebP quality 82). Keep the same name and type. Keep avif as is.
4. Save to `site/uploads/<same path after wp-content/uploads/>` and commit (public repo: images only, no member data).
5. Deploy, check the files are in the deployment, then run:
   update media set legacy_url = '/uploads/' || substring(legacy_url from 'wp-content/uploads/(.*)$') where legacy_url like '%wp-content/uploads/%';
6. Only then point the domain at Vercel.
