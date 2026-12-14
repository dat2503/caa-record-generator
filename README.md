# CAA record generator

[Open the tool](https://caa-record-generator.pages.dev/)

Static browser utility for BIND zone files and tab-separated DNS provider fields. No build, external scripts, telemetry, DNS lookups or writes. Serve public/ over HTTP with JavaScript MIME support for .mjs. Run tests with Node 22 using `node --test test.mjs`.

Supports ASCII domain names, simple CA identifiers without parameters, conservative mailto and HTTPS reporting URIs and flags 0. Confirm identifier support and renewal requirements before making any DNS changes.

See [RFC 8659](https://www.rfc-editor.org/rfc/rfc8659.html), [Let's Encrypt](https://letsencrypt.org/docs/caa/) and [Cloudflare CA identifiers](https://developers.cloudflare.com/ssl/edge-certificates/caa-records/).

Production uses Cloudflare Pages direct upload from public/ on main. Git pushes alone do not deploy.
