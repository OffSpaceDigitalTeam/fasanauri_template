# Pasanauri

Pasanauri's customer storefront and staff admin run in one Next.js app. Both use the storefront's branding and support Georgian, English, and Russian. The cart and checkout belong to the customer storefront.

## Development

Use Node.js 22 or newer.

```sh
npm install
npm run dev
```

The app starts on port 3000 by default. To browse the storefront with development fixtures, leave both OffSpace variables unset. For live catalog data and staff sign-in, create an ignored `.env.local` from [.env.example](.env.example) and set the following server-only values.

| Variable                            | Value                                                                           |
| ----------------------------------- | ------------------------------------------------------------------------------- |
| `OFFSPACE_BACKEND_API_URL`          | OffSpace origin without `/v1`. Use `http://localhost:5000` for a local backend. |
| `OFFSPACE_BACKEND_RESTAURANT_TOKEN` | Full restaurant-scoped website token issued by OffSpace.                        |
| `SUPABASE_URL`                      | Origin of the Supabase project configured in OffSpace for staff Auth.           |
| `SUPABASE_PUBLISHABLE_KEY`          | Publishable API key for that Supabase project.                                  |

Live storefront browsing uses the OffSpace pair. Staff access uses all four settings. Production uses the Next.js server or serverless runtime with HTTPS and server-side environment variables. See the [OffSpace API map](docs/FrontendApiMap.md).

## Staff admin

Existing staff sign in at `/admin`, `/en/admin`, or `/ru/admin`. Sign-in requires a Supabase email and password and an active OffSpace membership for the configured restaurant. Owners can edit the catalog. Owners and staff can set item availability at a location. The Orders page reports the availability of order data.

## Security

The website token authorizes public catalog reads and identifies the restaurant. Staff operations use the signed-in person's Supabase access token and verified restaurant membership. The server handles session tokens through HttpOnly cookies and checks the role and resource scope on every admin API request. Keep local environment files outside version control and configure production values in the deployment's secrets manager. See [security boundaries](docs/security.md).

## Checks

```sh
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
npm run test:admin-http
```

`npm run test:admin-http` uses the production build and isolated Supabase and OffSpace services to check staff sign-in, permissions, catalog mutations, and storefront cart visibility.

On Windows PowerShell with script execution disabled, use `npm.cmd` and `npx.cmd`.

See [application documentation](DOCUMENTATION.md), [architecture](docs/architecture.md), [requirements](docs/productRequirements.md), and [data limits](docs/placeholderData.md).
