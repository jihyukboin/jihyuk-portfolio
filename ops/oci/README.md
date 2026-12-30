# jihyuk-main deployment

Push to `main` or dispatch the production workflow on `main`. GitHub Actions uses the variable `MAIN_OCI_HOST` and secrets `MAIN_DEPLOY_KEY` and `MAIN_KNOWN_HOSTS`. The key can only invoke the release command for `/opt/services/portfolio`. The server owns Compose, runtime configuration and Cloudflare Tunnel routing. No host port is published.

The server builds the committed source with the public values from its local environment file. The container uses the managed MySQL database via DATABASE_URL.

The standalone release includes `drizzle/`. Server startup applies pending migrations before accepting requests and exits on connection or migration failure. No production test database or `TEST_DATABASE_URL` is required.

After a successful OCI release, the workflow purges `/`, `/maybe-tomorrow`, `/super-docs`, `/images/portfolio-opengraph.png`, `/llms.txt`, `/robots.txt`, and `/sitemap.xml` through Cloudflare. Add `CLOUDFLARE_API_TOKEN` (zone-scoped `Cache Purge` permission) and `CLOUDFLARE_ZONE_ID` to the same GitHub `production` environment.

## Introduction page cache

All current pages under `src/app/(introduce)/` (`/maybe-tomorrow` and `/super-docs`) are statically generated. The Cloudflare Cache Rule `Cache introduction page HTML` makes their HTML eligible for edge caching with this expression:

```text
(http.host eq "jihyuk.tech" and http.request.uri.path in {"/maybe-tomorrow" "/super-docs"} and http.request.uri.query eq "" and not has_key(http.request.headers, "rsc"))
```

Edge TTL uses the origin cache-control header and bypasses cache if it is absent. Browser TTL respects the origin TTL. Only query-free HTML requests match, so RSC and query-string variants remain outside this rule and URL-based deployment purges cover every HTML entry it creates. When adding an introduction page, update both the rule's path list and the workflow's purge URLs.

## Validation and build

Pull requests targeting main run Oxlint, Prettier, server-side unit tests, and a Next.js build (including TypeScript 7 checking). Only main pushes and manual main runs deploy. PR runs cancel superseded validation; production deployments run serially. Node.js 24 and npm lockfile installs are used in CI. The Next.js cache is refreshed per commit with a lockfile-scoped fallback. OCI builds again with production environment values and native dependencies; postbuild includes database migrations, and the deploy script copies public assets and Next.js static chunks into the standalone release.
