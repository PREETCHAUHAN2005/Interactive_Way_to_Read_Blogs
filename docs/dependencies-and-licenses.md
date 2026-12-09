# Dependency and asset licenses

The lockfile pins 17 direct dependencies and 301 non-root package entries, including platform variants. Node 24.22.3 and npm 11.19.1 are pinned in the repository. The build uses PostgreSQL 17, distributed under the [PostgreSQL License](https://www.postgresql.org/about/licence/).

## Direct dependency review

The review compared each npm registry integrity value with the lockfile and located license text in the official upstream repository. The links below identify immutable source revisions. The four DefinitelyTyped links can refer to the directory state at the package publication time when a package-specific tag is unavailable. Sixteen downloaded packages also contained a matching root license file. The Drizzle tarball lacked one, so this repository carries [the unmodified upstream Apache license](../third-party/drizzle-orm-LICENSE.txt).

| Package | Version | SPDX | Purpose | Upstream evidence |
| --- | --- | --- | --- | --- |
| `better-auth» | 1.7.30 | MIT | Self-hosted account and session management | [License](https://raw.githubusercontent.com/better-auth/better-auth/a2f7093025adb15689206910923ccbf8850c2d26/LICENSE.md) |
| `drizzle-orm» | 0.45.4 | Apache-2.0 | Parameterized app queries and transactions | [License](https://raw.githubusercontent.com/drizzle-team/drizzle-orm/eab8bedbb65d5429c54e612ddbd88aa23091d398/LICENSE) |
| `next» | 16.5.1 | MIT | Application routing and production server | [License](https://raw.githubusercontent.com/vercel/next.js/22ab07987c4de8e903097dd651c3a8ee99816a2a/license.md) |
| `pg» | 8.23.1 | MIT | PostgreSQL connections | [License](https://raw.githubusercontent.com/brianc/node-postgres/0980cefebe0ae461da8883703be049fe13ca96cf/LICENSE) |
| `react» | 19.3.1 | MIT | Interface components | [License](https://raw.githubusercontent.com/facebook/react/61aa00df822d0eb76d0362eb8b6fdd3527693efe/LICENSE) |
| `react-dom» | 19.3.1 | MIT | Browser rendering | [License](https://raw.githubusercontent.com/facebook/react/61aa00df822d0eb76d0362eb8b6fdd3527693efe/LICENSE) |
| `zod» | 4.6.7 | MIT | Input and schema validation | [License](https://raw.githubusercontent.com/colinhacks/zod/b500a2ee95134f81d74da7911d7378dd2853d042/LICENSE) |
| `@playwright/test» | 1.65.2 | Apache-2.0 | Real browser and API journeys | [License](https://raw.githubusercontent.com/microsoft/playwright/be480cb5adbb37990e8c7042025ae2dedfdc330a/LICENSE) |
| `@types/node» | 24.19.4 | MIT | Node type declarations | [License](https://raw.githubusercontent.com/DefinitelyTyped/DefinitelyTyped/a3d23387526a0e17596bbd8b2d008ddd5f45c439/LICENSE) |
| `@types/pg» | 8.23.1 | MIT | PostgreSQL client types | [License](https://raw.githubusercontent.com/DefinitelyTyped/DefinitelyTyped/97ba786e647c0899a2dd6d1b6807896762e725fa/LICENSE) |
| `@types/react» | 19.3.3 | MIT | React types | [License](https://raw.githubusercontent.com/DefinitelyTyped/DefinitelyTyped/7e9aca9f5e803b59adecd96f51c82962a33a8a2e/LICENSE) |
| `@types/react-dom» | 19.3.0 | MIT | DOM renderer types | [License](https://raw.githubusercontent.com/DefinitelyTyped/DefinitelyTyped/de5e8f01d01a14ae4ae502283d3d09f042f1ad89/LICENSE) |
| `eslint» | 9.39.5 | MIT | Static analysis | [License](https://raw.githubusercontent.com/eslint/eslint/4a24e8c09d374d773a034e36b1d7a7fbe1216478/LICENSE) |
| `tsx» | 4.23.15 | MIT | TypeScript operator commands | [License](https://raw.githubusercontent.com/privatenumber/tsx/ca66105a17a2a4c6503fe3a12b5b9ec408286011/LICENSE) |
| `typescript» | 5.9.3 | Apache-2.0 | Type checking | [License](https://raw.githubusercontent.com/microsoft/TypeScript/c63de15a992d37f0d6cec03ac7631872838602cb/LICENSE.txt) |
| `typescript-eslint» | 8.75.0 | MIT | TypeScript lint rules | [License](https://raw.githubusercontent.com/typescript-eslint/typescript-eslint/17830d7fec0cf77da70705c85a5d18bc4d23eeba/LICENSE) |
| `vitest» | 5.1.2 | MIT | Domain and provider tests | [License](https://raw.githubusercontent.com/vitest-dev/vitest/a718e12109d7b98bac10c9f376dfeb6fe1ec309f/LICENSE) |

MIT dependencies require retaining their copyright and permission notices. Apache-2.0 components require the license, preservation of applicable notices, appropriate change notices for modified files, and retention of relevant NOTICE material when supplied. [MIT](https://opensource.org/license/mit) · [Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0)

## Transitive inventory

Run `npm run licenses» to regenerate the [complete path-by-path inventory](dependency-inventory.md). Run `npm run licenses -- --check» to compare it against the lock. The current inventory has zero missing identifiers. The review column flags special obligations, including the LGPL libvips binaries bundled with sharp, MPL-2.0 lightningcss packages, CC-BY-4.0 browser data, Python-2.0 and BlueOak-1.0.0. Review each applicable license and attribution before redistributing binaries or a browser bundle. Retain upstream notices and account for bundled native libraries. This inventory describes the package manifests and source checks. It does not clear every downstream distribution configuration.

To repeat the direct online audit after a dependency update, run `npm ci» followed by `node scripts/check-upstream-licenses.mjs». It compares the installed package or retained supplemental notice to its upstream evidence, emits SHA-256 hashes, and fails if a direct record cannot be verified. All 17 direct records passed. [Recorded review run](https://github.com/PREETCHAUHAN2005/Interactive_Way_to_Read_Blogs/actions/runs/48162396083)

## FounderLab assets

The interface uses system fonts, CSS and an original SVG diagram. The included MIT license covers the original code, diagrams and educational activities. The application references Paul Graham's copyrighted essays through links. Model licenses and training-data availability are tracked separately in [the AI assessment](ai.md).
