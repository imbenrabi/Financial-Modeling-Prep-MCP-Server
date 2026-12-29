# Changelog

All notable changes to the Financial Modeling Prep MCP Server will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.11.0] - 2026-12-29

### Added
- Serverdex badge in the README and Serverdex entry in the registry list

### Changed
- **Node.js 26.15.1 or later is now required** (was 25.3.0). Node 25 reached end of life on 2026-06-01, and Node 26 before 26.15.1 has a critical `JSON.parse` flaw ([CVE-2026-143945](https://nodejs.org/en/blog/vulnerability/december-2026-json-parse-vulnerability)). The Docker image, CI and the release workflow use Node 26

### Security
- `axios` must now be `^1.22.0` (locked at 1.23.0), which clears [GHSA-6746-99mh-37fc](https://github.com/advisories/GHSA-6746-99mh-37fc) and [GHSA-26pv-57r2-4g6r](https://github.com/advisories/GHSA-26pv-57r2-4g6r)
- Lockfile refresh clears the remaining `npm audit` findings: `semver` 7.8.6, `hono` 4.13.28, and `vite` 8.4.6 (test runner only)

## [2.10.0] - 2026-12-08

### Added
- Optional parameters that FMP documents and a live check confirmed: `page` on `getDividendsCalendar` and `getEarningsCalendar`, `includeReportTimes` on `getEarningsReports`, `timestamp` (Unix seconds) on `getExchangeMarketHours` and `getAllExchangeMarketHours`, and `limit` on `getOwnerEarnings`. Other documented but unsent parameters are not included: they could not be tested on the FMP plan used for the check

### Changed
- Moved to `toolception` `^0.10.0`. That release makes `@modelcontextprotocol/server`, `@modelcontextprotocol/node`, `fastify` and `zod` peer dependencies, so the server now lists `@modelcontextprotocol/node` (`^2.1.2`) itself; the other three were already listed. `verify:toolception` also checks that `@modelcontextprotocol/node` resolves to a single copy. No server code changed
- Response types gain fields that a live FMP check confirmed: optional `splitType` on `StockSplit` (confirmed on `/splits` only; values seen: `stock-split`, `spin-off`), `priceToEarningsDilutedRatio` and `priceToEarningsDilutedGrowthRatio` on the ratios type, and their `TTM` versions on the ratios-ttm type. Tools already returned these fields, so this changes only the TypeScript types. IPO `dealSize`, ESG benchmark `period` and ETF info `isActivelyTrading` stay untyped until a plan that can call those endpoints confirms them

### Fixed
- `--help` said server configuration beats session configuration for every setting. It now lists the mode and tool set order (CLI, environment, defaults) and the token order (session `?config=`, then `--fmp-token`, then `FMP_ACCESS_TOKEN`), and says dynamic mode starts with 5 meta-tools, not 3
- Docs: the tool count is 267 (was "250+"), the Docker Compose healthcheck uses `wget` because the Alpine image has no `curl`, the publishing guides ask for Node.js 25.3.0, and the registry listings are corrected. `.github/copilot-instructions.md` described a long-gone Smithery-era layout and now points to `CLAUDE.md` and `AGENTS.md`

### Security
- Lockfile refresh: `cross-spawn` 7.0.6 to 7.1.2 clears a new critical `npm audit` finding (Windows command injection and argument injection: GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh, GHSA-w3gc-668g-rf8f). It is only pulled in by the dev dependency `@modelcontextprotocol/client`, so it is not in the published package; `npm audit --omit=dev` was already clean

## [2.9.0] - 2026-11-04

### Changed
- Moved to MCP TypeScript SDK v2 and Zod 4, through `toolception` `^0.9.0`. `@modelcontextprotocol/sdk` is replaced by `@modelcontextprotocol/server` (and `@modelcontextprotocol/client` for tests and `verify:toolception`), and `zod` goes from `^3.25.76` to `^4.6.7`. Each client still gets its own server and its own enabled/disabled toolsets; a new smoke test runs two clients against `DYNAMIC_TOOL_DISCOVERY` to keep it that way
- Calling a tool the client's server no longer lists, such as one from a toolset that client disabled, is answered with a JSON-RPC error ("Tool ... not found") instead of a result with `isError: true`. This comes from SDK v2
- The `list_mcp_assets` prompt is registered with `registerPrompt` (SDK v2 removed `prompt()`, which would have dropped it silently) and now returns its text as one content block, as the MCP spec defines it, instead of a one-element array
- The tool modules in `src/tools` take a `ToolRegistrar` instead of an `McpServer`, because SDK v2 removed `McpServer.tool()`; the tool definitions and their Zod schemas are unchanged
- The server card's `z.record()` calls use Zod 4's two-argument form

### Fixed
- The `list_mcp_assets` prompt said server-level `FMP_ACCESS_TOKEN` values take precedence. The real order is the opposite: a token in the per-session `config` overrides the server's. The text now says so, and a test asserts the sentence

### Security
- Cleared all `npm audit` findings (0 now, 11 on 2.8.0). Zod 4.6.7 removes the high-severity `zod` finding (GHSA-mrhx-c7xc-m3w5); the SDK v1 `body-parser`, `qs` and `ip-address` dependencies leave the tree; `follow-redirects` (high), `fastify` 5.12.8 and `fast-uri` come from a lockfile refresh; and `vitest` / `@vitest/coverage-v8` ^4.1.12 clear the `@vitest/mocker` findings

## [2.8.0] - 2026-10-14

### Security
- **API key written to logs on upstream failures.** The 14 statements tools that log a failed FMP call (`getFinancialReportJSON`, `getFinancialReportXLSX`, `getRevenueProductSegmentation`, the as-reported statements, key metrics, ratios, scores and owner earnings among them) wrote the whole error object to stderr. Its `cause` is the `AxiosError`, whose request URL carries `apikey=`, so the API key reached the server logs on any upstream failure. They now log the error message only. Tool responses were never affected

### Added
- Fourteen tools for FMP endpoints the server did not cover: `getEnterpriseValues` (`/enterprise-values`); `getSenateTradesById`, `getHouseTradesById`, `getSenatePositions`, `getSenateProfile`, `getSenateNetWorth` and `getSenateNetWorthAggregated`; and the seven TipRanks partner endpoints (`searchTipRanksAnalystRatings`, `getTipRanksPointInTimeRatingsBySymbol`, `getTipRanksPointInTimeRatingsByAnalyst`, `getTipRanksSymbolSummary`, `getTipRanksAnalystSummary`, `getTipRanksFirmSummary`, `lookupTipRanksAnalyst`) in a new `tipranks` module, part of the `analyst` tool set. `ALL_TOOLS` now exposes 267 tools
- `stockScreener` accepts `avgVolumeMoreThan`, `avgVolumeLowerThan` and `page`; `getEarningsCalendar` accepts `includeReportTimes`

### Fixed
- Clients that send no `mcp-client-id` header lost their session when a later request reached the server from a different address than its `initialize` (for example through a proxy with several hops): the request hashed to a different client ID and got "Session not found or expired", so `tools/list` failed. A session's requests now reuse the client ID its `initialize` was given
- `server.json` now lists the hosted endpoint under top-level `remotes`, not only inside the npm package's `transport`, so registries that read a listing's tools from the manifest's remote, such as mcprush, have an endpoint to query
- `getEconomicIndicators` called `/economic-indicator` and `getESGDisclosures` called `/esg-disclosure` and `listCommodities` called `/commodity-list`; FMP documents them as `/economic-indicators`, `/esg-disclosures` and `/commodities-list`
- `ALL_TOOLS` mode registered the four `earnings-transcript` tools twice (`getLatestEarningsTranscripts`, `getEarningsTranscript`, `getEarningsTranscriptDates`, `getAvailableTranscriptSymbols`) because both the `calendar` and `earnings` tool sets listed that module. Toolception 0.8.0 rejects duplicate tool names at `initialize`. A new test fails on any module or tool name shared between tool sets
- A trailing or doubled comma in `FMP_TOOL_SETS` or `--fmp-tool-sets` (for example `search,company,`) no longer stops startup with an empty `Invalid tool sets:` message. Empty entries are ignored and invalid names are now quoted in the error. A value with no tool set name at all (`,` or a blank string of spaces) exits with an error rather than silently starting with every tool

### Changed
- `getEconomicIndicators` now lists the valid indicator names and the 90-day date range limit from FMP's documentation in its tool description
- Upgraded `toolception` from `^0.7.0` to `^0.8.0`. `disable_toolset` now removes the toolset's tools, so clients no longer list or call them after a disable (before, it only tracked state and the tools stayed callable); `enable_toolset` and `disable_toolset` are advertised with `destructiveHint: false`; and a tool name registered twice in a startup tool set now stops `ALL_TOOLS` and `STATIC_TOOL_SETS` from starting instead of leaving a tool set half loaded
- The `calendar` tool set no longer includes the transcript tools. With `STATIC_TOOL_SETS` or `DYNAMIC_TOOL_DISCOVERY`, select `earnings` for transcripts; `calendar` keeps `getEarningsCalendar`. `ALL_TOOLS` keeps the 253 tools it had in 2.7.0 (plus the 14 added above)

### Notes
- Some new and changed endpoints follow FMP's documentation and were not confirmed against the live API: the seven TipRanks tools and `/commodities-list` were never called; the Senate/House and ESG disclosure calls and the `avgVolume` screener filters returned HTTP 402 on the plan used for testing; and the `getHouseTradesById` parameter name (`senateID`) is a guess

## [2.7.0] - 2026-10-10

### Changed
- Upgraded `toolception` from `^0.6.3` to `^0.7.0` (#109). Clients now stay connected side by side in every mode (`ALL_TOOLS`, `STATIC_TOOL_SETS` and `DYNAMIC_TOOL_DISCOVERY`); previously a second client in `ALL_TOOLS` or `STATIC_TOOL_SETS` dropped the first with `Session not found or expired`
- A per-session `?config=` token (`FMP_ACCESS_TOKEN`) now reaches the tools in every mode, so clients no longer get `FMP_ACCESS_TOKEN is required` when the server has no token of its own
- Every tool registers through the SDK's `registerTool`, so its Zod input schema is advertised to clients and invalid arguments are rejected with `Input validation error`
- Raised dependency floors to match: `@modelcontextprotocol/sdk` `^1.32.1`, `fastify` `^5.12.5` and `zod` `^3.25.76`
- `ToolCollector`, `createModuleAdapter` and `ModeConfigMapper` now import their types from toolception instead of keeping local copies

### Fixed
- Prompts are registered on every per-client MCP server, so `prompts/list` no longer returns `Method not found` in `DYNAMIC_TOOL_DISCOVERY` mode (#108)
- Resolved 19 of 23 `npm audit` advisories in runtime and dev dependencies, including `@modelcontextprotocol/sdk`, `axios`, `fastify`, `hono`, `proxy-addr`, `fast-uri`, `ip-address` and `form-data`, and bumped `vitest` to `^4.1.11` to clear its critical advisories (#107)

### Added
- `npm run verify:toolception -- --source <npm version | tarball | git:ref>` checks the server against any toolception build before a future dependency bump (#109)

### CI
- The Claude Code Review workflow now runs only on manual dispatch, because its OAuth token expired (#110)

## [2.6.12] - 2026-07-02

### Added
- Version 2.6.12 release

## [2.6.11] - 2026-06-26

### Added
- Version 2.6.11 release

## [2.6.10] - 2026-04-30

### Added
- Version 2.6.10 release

## [2.6.9] - 2026-04-24

### Changed
- Renamed `from` parameter to `from_date` in MCP tool schemas to avoid Python reserved keyword conflicts
- Updated `@modelcontextprotocol/sdk` dependency from `^1.24.3` to `^1.27.1` to align with toolception

## [2.6.8] - 2026-02-03

### Changed
- Improved codebase organization by removing misleading directories, flattening unnecessary nesting in `src/schemas/`, relocating registry test configuration to `__tests__/unit/registry-tests/config.ts`, and fixing test script paths for better maintainability

## [2.6.7] - 2026-02-02

### Changed
- Clarified documentation on session configuration restrictions, explicitly allowing only `FMP_ACCESS_TOKEN` to be set per-session
- Updated Docker installation instructions to build the MCP server image from source instead of pulling a pre-built image
- Refreshed documentation for the minimum supported Node.js version and runtime requirements

### Removed
- Cleaned up code by removing the unused `sessionConfig` parameter from `ModeConfigMapper`

## [2.6.6] - 2026-02-01

### Added
- Version 2.6.6 release

## [2.6.5] - 2026-02-01

### Added
- Version 2.6.5 release

## [2.6.4] - 2026-01-30

### Added
- Version 2.6.4 release

## [2.6.3] - 2026-01-29

### Added
- Version 2.6.3 release

## [2.5.3] - 2025-12-06

### Added
- Version 2.5.3 release

## [2.5.0] - 2025-01-09

### Added

- **MCP Registry Publishing**: Complete integration with official Model Context Protocol Registry
- **GitHub Actions Automation**: Automated publishing workflow with GitHub OIDC authentication
- **Registry Metadata**: Comprehensive server.json with package configurations and transport settings
- **NPM Package Validation**: mcpName field for registry compliance and ownership verification
- **Version Synchronization**: Automated utilities to maintain consistency across package.json, server.json, and CHANGELOG.md
- **Documentation Suite**: Complete guides for version sync, and manual publishing
- **Verification Scripts**: Tools to validate GitHub secrets configuration and publishing readiness

### Changed

- **Release Workflow**: Enhanced GitHub Actions workflow to publish to both NPM and MCP Registry
- **Authentication Strategy**: Implemented GitHub OIDC for secure, secret-free registry authentication
- **Documentation Structure**: Reorganized docs with dedicated guides for registry publishing
- **README Enhancement**: Added comprehensive MCP Registry section with installation methods

### Fixed

- **Version Consistency**: Automated synchronization prevents version mismatches across metadata files
- **Publishing Pipeline**: Robust error handling and rollback procedures for failed publications
- **Registry Compliance**: Full adherence to MCP Registry schema and validation requirements

### Security

- **GitHub OIDC**: Secure authentication without long-term credentials or manual secret management
- **Token Isolation**: Local development tokens separated from CI/CD authentication
- **NPM Automation**: Secure NPM publishing with automation tokens

### Notes

- **First Automated Release**: This is the first version published using the new automated GitHub Actions workflow
- **Registry Debut**: First version available through the official MCP Registry for one-click installation
- **Breaking Change**: Publishing process now requires NPM_TOKEN secret in GitHub repository settings

## [2.4.0] - 2024-12-09

### Added

- MCP Registry metadata configuration (server.json)
- NPM package validation field (mcpName) for registry compliance
- Version synchronization scripts for package.json, server.json consistency
- Comprehensive registry documentation and installation methods

### Changed

- Enhanced README with MCP Registry section and installation options
- Updated package.json with registry-compliant mcpName field
- Improved documentation structure for better discoverability

### Fixed

- Version consistency across package.json and registry metadata files

## [2.3.0] - 2024-11-15

### Added

- Dynamic toolset management (BETA) with runtime tool loading/unloading
- Meta-tools for toolset control: enable_toolset, disable_toolset, get_toolset_status
- Server-level mode enforcement with configuration precedence hierarchy
- Session-level configuration via Base64-encoded query parameters

### Changed

- Refactored server architecture to support multiple operational modes
- Enhanced client storage with LRU cache and TTL for session management
- Improved tool registration system with dynamic loading capabilities

### Fixed

- Memory optimization through selective tool loading
- Session isolation and proper cache management

## [2.2.0] - 2024-10-20

### Added

- Comprehensive tool categorization across 24 financial domains
- Static toolset configuration for predictable performance
- Enhanced error handling and graceful degradation
- Docker support with environment variable configuration

### Changed

- Reorganized tool structure for better maintainability
- Improved API client architecture with base class inheritance
- Enhanced documentation with usage examples and system prompts

### Fixed

- Tool loading performance optimizations
- Consistent error responses across all tools

## [2.1.0] - 2024-09-25

### Added

- 253+ financial tools across comprehensive categories
- Real-time market data integration
- Financial statements and ratio analysis tools
- Technical indicators and market performance metrics

### Changed

- Migrated to TypeScript for better type safety
- Enhanced API client with context-aware authentication
- Improved tool registration patterns

### Fixed

- API rate limiting and timeout handling
- Data validation and error reporting

## [2.0.0] - 2024-08-15

### Added

- Model Context Protocol (MCP) server implementation
- Smithery SDK integration for stateful session management
- HTTP server with JSON-RPC endpoint
- Comprehensive financial data access via FMP API

### Changed

- Complete rewrite from previous versions
- New architecture with session-based tool management
- Enhanced security with token-based authentication

### Removed

- Legacy API interfaces (breaking change)
- Deprecated configuration methods

## [1.x.x] - Legacy Versions

Previous versions were experimental implementations. See git history for detailed changes.

---

## Release Process

### Version Numbering

This project follows [Semantic Versioning](https://semver.org/):

- **MAJOR** version for incompatible API changes
- **MINOR** version for backwards-compatible functionality additions
- **PATCH** version for backwards-compatible bug fixes

### Release Checklist

1. Update version in package.json
2. Run version synchronization: `npm run version:sync`
3. Update CHANGELOG.md with new version section
4. Verify GitHub secrets are configured: `npm run verify:github-secrets`
5. Create git tag: `git tag v{version}`
6. Push changes and tag: `git push origin main --tags`
7. Automated publishing workflow handles NPM and registry updates

### Automated Publishing (v2.5.0+)

Starting with version 2.5.0, releases are fully automated through GitHub Actions:

- **Trigger**: Push git tag with `v*` pattern (e.g., `v2.5.0`)
- **NPM Publishing**: Automatic with `NPM_TOKEN` secret
- **MCP Registry**: Automatic with GitHub OIDC authentication
- **GitHub Release**: Auto-generated with release notes

**Prerequisites**: Ensure `NPM_TOKEN` secret is configured in repository settings.

### Registry Publishing

Registry updates are automatically synchronized with NPM releases through GitHub Actions. Manual publishing can be performed using:

```bash
# Validate metadata
npm run version:validate

# Publish to NPM (required for registry validation)
npm publish

# Submit to MCP Registry (requires authentication)
mcp-publisher publish
```

For detailed publishing instructions, see the [MCP Registry Publishing Guide](https://docs.modelcontextprotocol.io/registry/publishing).
