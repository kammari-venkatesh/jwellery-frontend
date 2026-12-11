# AYRA admin manual Vercel deployment

Use a separate Vercel project in the existing AYRA workspace. The project builds the admin application from the same GitHub repository as the storefront. [Vercel monorepo setup](https://vercel.com/docs/monorepos)

## Project settings

| Setting                                         | Value                                                 |
| ----------------------------------------------- | ----------------------------------------------------- |
| Git repository                                  | `kammari-venkatesh/jwellery-frontend`                 |
| Production branch                               | `main`                                                |
| Root Directory                                  | `admin`                                               |
| Framework Preset                                | Vite                                                  |
| Node.js                                         | 24.x                                                  |
| Install Command                                 | `npm ci --prefix .. --include=dev`                    |
| Build Command                                   | `npm run build`                                       |
| Output Directory                                | `dist`                                                |
| Include source files outside the Root Directory | Enabled for the workspace lockfile and shared package |

The commands run from the `admin` directory. [Admin Vercel configuration](../vercel.json)

The admin build requires no environment variables. It always selects API mode in production. Leave `VITE_API_BASE_URL` unset or set it explicitly to `/api/v1`. The checked-in same-origin rewrite forwards requests to the existing AYRA backend. Keep credentials and MFA secrets in the backend project. Values beginning with `VITE_` are public at build time.

## Production handoff

Copy the actual HTTPS production URL from the new admin project's Vercel Domains view. Use the public origin for the backend environment settings and redeploy the backend after saving them. Confirm the exact values against the verified deployment URLs. [Vercel environment variables](https://vercel.com/docs/environment-variables/managing-environment-variables)

Verify the admin entry page and its same-origin `/api/v1/health`, `/api/v1/ready`, `/api/v1/ready/writes` and `/api/v1/auth/session` responses. Then verify sign-in with a genuinely verified, TOTP-enrolled administrator. Keep commercial actions unavailable and catalogue publication subject to owner approval.
