# Pasanauri

Customer restaurant website built with Next.js, TypeScript, Tailwind, shadcn, next-intl, and Zustand. Georgian, English, and Russian are supported. Admin is maintained separately; there is no customer login.

## Development

```sh
npm install
npm run dev
```

No configuration is required for development fixtures. To connect the customer backend, set both `OFFSPACE_BACKEND_API_URL` and `OFFSPACE_BACKEND_RESTAURANT_TOKEN` from [.env.example](.env.example). Use `OFFSPACE_BACKEND_API_URL=http://localhost:5000` and paste the full backend-issued token. Run `npm run dev` alongside the backend on port 5000. These variables stay server-only in development and deployment. Production requires the Next.js server or serverless runtime, not a static export. See [the API map](docs/FrontendApiMap.md) for contracts and remaining backend gaps.

## Checks

```sh
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
```

On Windows PowerShell with script execution disabled, use `npm.cmd` and `npx.cmd`.

See [application documentation](DOCUMENTATION.md), [architecture](docs/architecture.md), [requirements](docs/productRequirements.md), and [data limits](docs/placeholderData.md).
