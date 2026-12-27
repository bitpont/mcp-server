# Bitpont GET API index

Find a path or MCP name with **Ctrl+F** or **⌘F**. Prefix each path with `https://www.bitpont.com/api/v1`. Linked paths open the [Bitpont request builder](https://www.bitpont.com/developers/api-reference/#api-explorer) with the resource selected. Choose JavaScript, Python or cURL to generate a request locally.

[Client setup and examples](README.md) · [SDK and types](https://www.bitpont.com/developers/sdk/) · [OpenAPI 3.1](https://www.bitpont.com/api/v1/openapi.json) · [Agent catalog](https://www.bitpont.com/assets/agent-catalogue/index.json)

## How to read the index

- **Access.** Contract `1.36.0` documents 163 GET operations. The first 153 permit requests without a bearer token. The last 10 require one. A keyless read can still require an account identifier or return limited data. Keep private identifiers out of prompts and shared links.
- **Inputs.** Each row lists the required query parameters. Check the [API reference](https://www.bitpont.com/developers/api-reference/#operations) for optional filters, value formats and conditional rules. Some combinations are invalid even with every required field present.
- **MCP.** In compact mode, pass the exact capability name to `bitpont_getTool` as `name` to inspect the schema. The [hosted server](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/) offers discovery, dispatch and direct operations. A catalog mapping does not mean the operation appears in the default tool list. Its catalog maps 150 GET routes to named capabilities. “No mapping” means the exact HTTP method and path have no entry in this catalog.
- **Results.** Check `state`, `freshness`, `observedAt` and any partial result flags. Follow the [resource catalog](https://www.bitpont.com/api/v1/resources) for pagination and continuation fields. Observe [shared request limits](https://www.bitpont.com/developers/free-access/).

The index reflects the 20 December 2026 contract. Recheck the live schema before integrating. A documented operation can be unavailable at runtime.

## Browse by task

[Markets and lending](#markets-and-lending) · [Swaps and bridges](#swaps-and-bridges) · [Liquidity pools](#liquidity-pools) · [Solana yield and lending](#solana-yield-and-lending) · [Derivatives](#derivatives) · [Hyperliquid](#hyperliquid) · [Wallets and treasury](#wallets-and-treasury)

[Network and swap discovery](#network-and-swap-discovery) · [Chain tools and receipts](#chain-tools-and-receipts) · [Agent catalogs and policies](#agent-catalogs-and-policies) · [API and workflow metadata](#api-and-workflow-metadata) · [Bearer access](#bearer-access)

## Markets and lending

| GET path | Required query fields | MCP capability |
| --- | --- | --- |
| [`/read/aave.account`](https://www.bitpont.com/developers/api-reference/?resource=aave.account#api-explorer) | `network`, `wallet` | `bitpont_read_aave_account` |
| [`/read/aave.reserve`](https://www.bitpont.com/developers/api-reference/?resource=aave.reserve#api-explorer) | `network` | `bitpont_read_aave_reserve` |
| [`/read/connected-vaults.account`](https://www.bitpont.com/developers/api-reference/?resource=connected-vaults.account#api-explorer) | `protocol`, `network`, `vault`, `wallet` | `bitpont_read_connected_vaults_account` |
| [`/read/connected-vaults.market`](https://www.bitpont.com/developers/api-reference/?resource=connected-vaults.market#api-explorer) | `protocol`, `network`, `vault` | `bitpont_read_connected_vaults_market` |
| [`/read/connected-vaults.markets`](https://www.bitpont.com/developers/api-reference/?resource=connected-vaults.markets#api-explorer) | `protocol`, `network` | `bitpont_read_connected_vaults_markets` |
| [`/read/connected.positions`](https://www.bitpont.com/developers/api-reference/?resource=connected.positions#api-explorer) | `protocol`, `network`, `wallet` | `bitpont_read_connected_positions` |
| [`/read/earn.opportunities`](https://www.bitpont.com/developers/api-reference/?resource=earn.opportunities#api-explorer) | None | `bitpont_read_earn_opportunities` |
| [`/read/ethereum-products.account`](https://www.bitpont.com/developers/api-reference/?resource=ethereum-products.account#api-explorer) | `product`, `wallet` | `bitpont_read_ethereum_products_account` |
| [`/read/etherfi.account`](https://www.bitpont.com/developers/api-reference/?resource=etherfi.account#api-explorer) | `wallet` | `bitpont_read_etherfi_account` |
| [`/read/etherfi.request`](https://www.bitpont.com/developers/api-reference/?resource=etherfi.request#api-explorer) | `wallet`, `requestId` | `bitpont_read_etherfi_request` |
| [`/read/etherfi.requests`](https://www.bitpont.com/developers/api-reference/?resource=etherfi.requests#api-explorer) | `wallet` | `bitpont_read_etherfi_requests` |
| [`/read/fluid-credit.account`](https://www.bitpont.com/developers/api-reference/?resource=fluid-credit.account#api-explorer) | `vault`, `wallet` | `bitpont_read_fluid_credit_account` |
| [`/read/fluid-credit.markets`](https://www.bitpont.com/developers/api-reference/?resource=fluid-credit.markets#api-explorer) | None | `bitpont_read_fluid_credit_markets` |
| [`/read/llamalend.account`](https://www.bitpont.com/developers/api-reference/?resource=llamalend.account#api-explorer) | `vault`, `wallet` | `bitpont_read_llamalend_account` |
| [`/read/llamalend.markets`](https://www.bitpont.com/developers/api-reference/?resource=llamalend.markets#api-explorer) | None | `bitpont_read_llamalend_markets` |
| [`/read/morpho-vault.account`](https://www.bitpont.com/developers/api-reference/?resource=morpho-vault.account#api-explorer) | `network`, `wallet` | `bitpont_read_morpho_vault_account` |
| [`/read/morpho.market`](https://www.bitpont.com/developers/api-reference/?resource=morpho.market#api-explorer) | `network`, `marketId` | `bitpont_read_morpho_market` |
| [`/read/morpho.markets`](https://www.bitpont.com/developers/api-reference/?resource=morpho.markets#api-explorer) | `network` | `bitpont_read_morpho_markets` |
| [`/read/morpho.positions`](https://www.bitpont.com/developers/api-reference/?resource=morpho.positions#api-explorer) | `network`, `wallet` | `bitpont_read_morpho_positions` |
| [`/read/pendle.market`](https://www.bitpont.com/developers/api-reference/?resource=pendle.market#api-explorer) | `network`, `market` | `bitpont_read_pendle_market` |
| [`/read/pendle.markets`](https://www.bitpont.com/developers/api-reference/?resource=pendle.markets#api-explorer) | `network` | `bitpont_read_pendle_markets` |
| [`/read/sparklend.account`](https://www.bitpont.com/developers/api-reference/?resource=sparklend.account#api-explorer) | `asset`, `wallet` | `bitpont_read_sparklend_account` |
| [`/read/sparklend.markets`](https://www.bitpont.com/developers/api-reference/?resource=sparklend.markets#api-explorer) | None | `bitpont_read_sparklend_markets` |

## Swaps and bridges

| GET path | Required query fields | MCP capability |
| --- | --- | --- |
| [`/read/across.progress`](https://www.bitpont.com/developers/api-reference/?resource=across.progress#api-explorer) | `source`, `destination`, `wallet`, `amount`, `minOut`, `sourceHash` | `bitpont_read_across_progress` |
| [`/read/across.recover`](https://www.bitpont.com/developers/api-reference/?resource=across.recover#api-explorer) | `wallet`, `source`, `sourceHash` | `bitpont_read_across_recover` |
| [`/read/bridge.networks`](https://www.bitpont.com/developers/api-reference/?resource=bridge.networks#api-explorer) | None | `bitpont_read_bridge_networks` |
| [`/read/bridge.tokens`](https://www.bitpont.com/developers/api-reference/?resource=bridge.tokens#api-explorer) | `chainId` | `bitpont_read_bridge_tokens` |
| [`/read/cctp.recover`](https://www.bitpont.com/developers/api-reference/?resource=cctp.recover#api-explorer) | `wallet`, `source`, `sourceHash` | `bitpont_read_cctp_recover` |
| [`/read/cow.allowance`](https://www.bitpont.com/developers/api-reference/?resource=cow.allowance#api-explorer) | `network`, `wallet`, `token` | `bitpont_read_cow_allowance` |
| [`/read/cow.status`](https://www.bitpont.com/developers/api-reference/?resource=cow.status#api-explorer) | `network`, `wallet`, `uid` | `bitpont_read_cow_status` |
| [`/read/evm-limit.orders`](https://www.bitpont.com/developers/api-reference/?resource=evm-limit.orders#api-explorer) | `network`, `wallet` | `bitpont_read_evm_limit_orders` |
| [`/read/thorchain.progress`](https://www.bitpont.com/developers/api-reference/?resource=thorchain.progress#api-explorer) | `wallet`, `sourceHash` | `bitpont_read_thorchain_progress` |

## Liquidity pools

| GET path | Required query fields | MCP capability |
| --- | --- | --- |
| [`/read/liquidity-v4.pool`](https://www.bitpont.com/developers/api-reference/?resource=liquidity-v4.pool#api-explorer) | `network`, `token0`, `token1`, `fee`, `poolSpacing` | `bitpont_read_liquidity_v4_pool` |
| [`/read/liquidity-v4.position`](https://www.bitpont.com/developers/api-reference/?resource=liquidity-v4.position#api-explorer) | `network`, `wallet`, `tokenId` | `bitpont_read_liquidity_v4_position` |
| [`/read/liquidity-v4.positions`](https://www.bitpont.com/developers/api-reference/?resource=liquidity-v4.positions#api-explorer) | `network`, `wallet` | `bitpont_read_liquidity_v4_positions` |
| [`/read/liquidity.pool`](https://www.bitpont.com/developers/api-reference/?resource=liquidity.pool#api-explorer) | `network`, `token0`, `token1`, `fee` | `bitpont_read_liquidity_pool` |
| [`/read/liquidity.position`](https://www.bitpont.com/developers/api-reference/?resource=liquidity.position#api-explorer) | `network`, `wallet`, `tokenId` | `bitpont_read_liquidity_position` |
| [`/read/liquidity.positions`](https://www.bitpont.com/developers/api-reference/?resource=liquidity.positions#api-explorer) | `network`, `wallet` | `bitpont_read_liquidity_positions` |
| [`/read/receipt-liquidity.pool`](https://www.bitpont.com/developers/api-reference/?resource=receipt-liquidity.pool#api-explorer) | `network`, `protocol`, `pool` | `bitpont_read_receipt_liquidity_pool` |
| [`/read/receipt-liquidity.pools`](https://www.bitpont.com/developers/api-reference/?resource=receipt-liquidity.pools#api-explorer) | `network`, `protocol` | `bitpont_read_receipt_liquidity_pools` |
| [`/read/solana-liquidity.pool`](https://www.bitpont.com/developers/api-reference/?resource=solana-liquidity.pool#api-explorer) | `provider`, `address` | `bitpont_read_solana_liquidity_pool` |
| [`/read/solana-liquidity.pools`](https://www.bitpont.com/developers/api-reference/?resource=solana-liquidity.pools#api-explorer) | `provider`, `token0`, `token1` | `bitpont_read_solana_liquidity_pools` |
| [`/read/solana-liquidity.position`](https://www.bitpont.com/developers/api-reference/?resource=solana-liquidity.position#api-explorer) | `provider`, `pool`, `position`, `wallet` | `bitpont_read_solana_liquidity_position` |
| [`/read/solana-liquidity.positions`](https://www.bitpont.com/developers/api-reference/?resource=solana-liquidity.positions#api-explorer) | `provider`, `pool`, `wallet` | `bitpont_read_solana_liquidity_positions` |

## Solana yield and lending

| GET path | Required query fields | MCP capability |
| --- | --- | --- |
| [`/read/jupiter-lending.portfolio`](https://www.bitpont.com/developers/api-reference/?resource=jupiter-lending.portfolio#api-explorer) | `wallet` | `bitpont_read_jupiter_lending_portfolio` |
| [`/read/jupiter-lending.position`](https://www.bitpont.com/developers/api-reference/?resource=jupiter-lending.position#api-explorer) | `wallet`, `vaultId`, `positionId` | `bitpont_read_jupiter_lending_position` |
| [`/read/jupiter-lending.vault`](https://www.bitpont.com/developers/api-reference/?resource=jupiter-lending.vault#api-explorer) | `vaultId` | `bitpont_read_jupiter_lending_vault` |
| [`/read/jupiter-lending.vaults`](https://www.bitpont.com/developers/api-reference/?resource=jupiter-lending.vaults#api-explorer) | None | `bitpont_read_jupiter_lending_vaults` |
| [`/read/marinade.account`](https://www.bitpont.com/developers/api-reference/?resource=marinade.account#api-explorer) | `wallet` | `bitpont_read_marinade_account` |
| [`/read/marinade.state`](https://www.bitpont.com/developers/api-reference/?resource=marinade.state#api-explorer) | None | `bitpont_read_marinade_state` |
| [`/read/solana-earn.portfolio`](https://www.bitpont.com/developers/api-reference/?resource=solana-earn.portfolio#api-explorer) | `wallet` | `bitpont_read_solana_earn_portfolio` |
| [`/read/solana-earn.products`](https://www.bitpont.com/developers/api-reference/?resource=solana-earn.products#api-explorer) | None | `bitpont_read_solana_earn_products` |
| [`/read/solana-earn.providers`](https://www.bitpont.com/developers/api-reference/?resource=solana-earn.providers#api-explorer) | None | `bitpont_read_solana_earn_providers` |

## Derivatives

| GET path | Required query fields | MCP capability |
| --- | --- | --- |
| [`/read/boros.market`](https://www.bitpont.com/developers/api-reference/?resource=boros.market#api-explorer) | `marketId` | `bitpont_read_boros_market` |
| [`/read/boros.markets`](https://www.bitpont.com/developers/api-reference/?resource=boros.markets#api-explorer) | None | `bitpont_read_boros_markets` |
| [`/read/boros.portfolio`](https://www.bitpont.com/developers/api-reference/?resource=boros.portfolio#api-explorer) | `wallet` | `bitpont_read_boros_portfolio` |
| [`/read/gmx.account`](https://www.bitpont.com/developers/api-reference/?resource=gmx.account#api-explorer) | `wallet` | `bitpont_read_gmx_account` |
| [`/read/gmx.chart`](https://www.bitpont.com/developers/api-reference/?resource=gmx.chart#api-explorer) | `market` | `bitpont_read_gmx_chart` |
| [`/read/gmx.history`](https://www.bitpont.com/developers/api-reference/?resource=gmx.history#api-explorer) | `wallet` | `bitpont_read_gmx_history` |
| [`/read/gmx.markets`](https://www.bitpont.com/developers/api-reference/?resource=gmx.markets#api-explorer) | None | `bitpont_read_gmx_markets` |
| [`/read/options.contract`](https://www.bitpont.com/developers/api-reference/?resource=options.contract#api-explorer) | `currency`, `instrument` | `bitpont_read_options_contract` |
| [`/read/options.contracts`](https://www.bitpont.com/developers/api-reference/?resource=options.contracts#api-explorer) | `currency` | `bitpont_read_options_contracts` |
| [`/read/options.deposit-readiness`](https://www.bitpont.com/developers/api-reference/?resource=options.deposit-readiness#api-explorer) | `managerId`, `amount`, `wallet` | `bitpont_read_options_deposit_readiness` |
| [`/read/options.funding`](https://www.bitpont.com/developers/api-reference/?resource=options.funding#api-explorer) | None | `bitpont_read_options_funding` |
| [`/read/ostium.account`](https://www.bitpont.com/developers/api-reference/?resource=ostium.account#api-explorer) | `wallet`, `pairId` | `bitpont_read_ostium_account` |
| [`/read/ostium.candles`](https://www.bitpont.com/developers/api-reference/?resource=ostium.candles#api-explorer) | `pairId` | `bitpont_read_ostium_candles` |
| [`/read/ostium.market`](https://www.bitpont.com/developers/api-reference/?resource=ostium.market#api-explorer) | `pairId` | `bitpont_read_ostium_market` |
| [`/read/ostium.markets`](https://www.bitpont.com/developers/api-reference/?resource=ostium.markets#api-explorer) | None | `bitpont_read_ostium_markets` |
| [`/read/ostium.prices`](https://www.bitpont.com/developers/api-reference/?resource=ostium.prices#api-explorer) | None | `bitpont_read_ostium_prices` |
| [`/read/ostium.quote`](https://www.bitpont.com/developers/api-reference/?resource=ostium.quote#api-explorer) | `pairId` | `bitpont_read_ostium_quote` |
| [`/read/ostium.settlement`](https://www.bitpont.com/developers/api-reference/?resource=ostium.settlement#api-explorer) | `wallet`, `requestHash` | `bitpont_read_ostium_settlement` |
| [`/read/solana-perps.accounts`](https://www.bitpont.com/developers/api-reference/?resource=solana-perps.accounts#api-explorer) | `wallet` | `bitpont_read_solana_perps_accounts` |
| [`/read/solana-perps.attribution`](https://www.bitpont.com/developers/api-reference/?resource=solana-perps.attribution#api-explorer) | `wallet` | `bitpont_read_solana_perps_attribution` |
| [`/read/solana-perps.book`](https://www.bitpont.com/developers/api-reference/?resource=solana-perps.book#api-explorer) | `marketIndex` | `bitpont_read_solana_perps_book` |
| [`/read/solana-perps.collateral`](https://www.bitpont.com/developers/api-reference/?resource=solana-perps.collateral#api-explorer) | `wallet`, `subAccountId` | `bitpont_read_solana_perps_collateral` |
| [`/read/solana-perps.funding`](https://www.bitpont.com/developers/api-reference/?resource=solana-perps.funding#api-explorer) | `wallet`, `asset` | `bitpont_read_solana_perps_funding` |
| [`/read/solana-perps.markets`](https://www.bitpont.com/developers/api-reference/?resource=solana-perps.markets#api-explorer) | None | `bitpont_read_solana_perps_markets` |
| [`/read/solana-perps.overview`](https://www.bitpont.com/developers/api-reference/?resource=solana-perps.overview#api-explorer) | `wallet`, `subAccountId` | `bitpont_read_solana_perps_overview` |
| [`/read/solana-perps.performance`](https://www.bitpont.com/developers/api-reference/?resource=solana-perps.performance#api-explorer) | `wallet`, `subAccountId`, `days` | `bitpont_read_solana_perps_performance` |

## Hyperliquid

| GET path | Required query fields | MCP capability |
| --- | --- | --- |
| [`/read/hyperliquid.account`](https://www.bitpont.com/developers/api-reference/?resource=hyperliquid.account#api-explorer) | `wallet` | `bitpont_read_hyperliquid_account` |
| [`/read/hyperliquid.book`](https://www.bitpont.com/developers/api-reference/?resource=hyperliquid.book#api-explorer) | `market` | `bitpont_read_hyperliquid_book` |
| [`/read/hyperliquid.cctp-context`](https://www.bitpont.com/developers/api-reference/?resource=hyperliquid.cctp-context#api-explorer) | `wallet`, `amount` | `bitpont_read_hyperliquid_cctp_context` |
| [`/read/hyperliquid.cctp-progress`](https://www.bitpont.com/developers/api-reference/?resource=hyperliquid.cctp-progress#api-explorer) | `wallet`, `nonce`, `amount` | `bitpont_read_hyperliquid_cctp_progress` |
| [`/read/hyperliquid.chart`](https://www.bitpont.com/developers/api-reference/?resource=hyperliquid.chart#api-explorer) | `market` | `bitpont_read_hyperliquid_chart` |
| [`/read/hyperliquid.depth`](https://www.bitpont.com/developers/api-reference/?resource=hyperliquid.depth#api-explorer) | `kind`, `market` | `bitpont_read_hyperliquid_depth` |
| [`/read/hyperliquid.directory`](https://www.bitpont.com/developers/api-reference/?resource=hyperliquid.directory#api-explorer) | None | `bitpont_read_hyperliquid_directory` |
| [`/read/hyperliquid.history`](https://www.bitpont.com/developers/api-reference/?resource=hyperliquid.history#api-explorer) | `wallet` | `bitpont_read_hyperliquid_history` |
| [`/read/hyperliquid.markets`](https://www.bitpont.com/developers/api-reference/?resource=hyperliquid.markets#api-explorer) | None | `bitpont_read_hyperliquid_markets` |
| [`/read/hyperliquid.permissions`](https://www.bitpont.com/developers/api-reference/?resource=hyperliquid.permissions#api-explorer) | `wallet` | `bitpont_read_hyperliquid_permissions` |
| [`/read/hyperliquid.portfolio`](https://www.bitpont.com/developers/api-reference/?resource=hyperliquid.portfolio#api-explorer) | `wallet` | `bitpont_read_hyperliquid_portfolio` |
| [`/read/hyperliquid.routing`](https://www.bitpont.com/developers/api-reference/?resource=hyperliquid.routing#api-explorer) | None | `bitpont_read_hyperliquid_routing` |
| [`/read/hyperliquid.snapshot`](https://www.bitpont.com/developers/api-reference/?resource=hyperliquid.snapshot#api-explorer) | `kind`, `market` | `bitpont_read_hyperliquid_snapshot` |
| [`/read/hyperliquid.status`](https://www.bitpont.com/developers/api-reference/?resource=hyperliquid.status#api-explorer) | `wallet`, `oid` | `bitpont_read_hyperliquid_status` |
| [`/read/hyperliquid.twap-fills`](https://www.bitpont.com/developers/api-reference/?resource=hyperliquid.twap-fills#api-explorer) | `wallet`, `twapId` | `bitpont_read_hyperliquid_twap_fills` |
| [`/read/hyperliquid.withdrawal-cursor`](https://www.bitpont.com/developers/api-reference/?resource=hyperliquid.withdrawal-cursor#api-explorer) | None | `bitpont_read_hyperliquid_withdrawal_cursor` |
| [`/read/hyperliquid.withdrawal-progress`](https://www.bitpont.com/developers/api-reference/?resource=hyperliquid.withdrawal-progress#api-explorer) | `wallet`, `nonce`, `amount`, `fromBlock` | `bitpont_read_hyperliquid_withdrawal_progress` |
| [`/read/hyperliquid.withdrawal-proof`](https://www.bitpont.com/developers/api-reference/?resource=hyperliquid.withdrawal-proof#api-explorer) | `wallet`, `nonce`, `amount`, `hash` | `bitpont_read_hyperliquid_withdrawal_proof` |

## Wallets and treasury

| GET path | Required query fields | MCP capability |
| --- | --- | --- |
| [`/read/evm-wallet.balances`](https://www.bitpont.com/developers/api-reference/?resource=evm-wallet.balances#api-explorer) | `network`, `wallet` | `bitpont_read_evm_wallet_balances` |
| [`/read/site.search`](https://www.bitpont.com/developers/api-reference/?resource=site.search#api-explorer) | None | `bitpont_read_site_search` |
| [`/read/transactions.status`](https://www.bitpont.com/developers/api-reference/?resource=transactions.status#api-explorer) | `network`, `hash` | `bitpont_read_transactions_status` |
| [`/read/treasury.account`](https://www.bitpont.com/developers/api-reference/?resource=treasury.account#api-explorer) | `chainId`, `safe` | `bitpont_read_treasury_account` |
| [`/read/treasury.lending`](https://www.bitpont.com/developers/api-reference/?resource=treasury.lending#api-explorer) | `chainId`, `safe` | `bitpont_read_treasury_lending` |
| [`/read/treasury.solana-balance`](https://www.bitpont.com/developers/api-reference/?resource=treasury.solana-balance#api-explorer) | `wallet`, `mint` | `bitpont_read_treasury_solana_balance` |
| [`/read/treasury.token`](https://www.bitpont.com/developers/api-reference/?resource=treasury.token#api-explorer) | `chainId`, `safe`, `tokenAddress` | `bitpont_read_treasury_token` |

## Network and swap discovery

| GET path | Required query fields | MCP capability |
| --- | --- | --- |
| `/agent/discovery/network-availability` | None | `bitpont_networkAvailability` |
| `/agent/discovery/network-observation` | `network` | `bitpont_networkObservation` |
| `/agent/discovery/network-pools` | `network` | `bitpont_networkPools` |
| `/agent/discovery/swap-assets` | `network`, `query` | `bitpont_swapAssetSearch` |
| `/agent/discovery/swap-coverage` | None | `bitpont_swapMarketCoverage` |
| `/agent/discovery/swap-integration` | `network` | `bitpont_swapIntegration` |
| `/agent/discovery/swap-observations` | `network` | `bitpont_swapRouteObservations` |
| `/agent/discovery/swap-pairs` | `network` | `bitpont_swapPairBrowser` |
| `/agent/discovery/swap-pools` | `network`, `from`, `to` | `bitpont_swapPoolLookup` |
| `/agent/discovery/swap-workflow` | `network`, `from`, `to` | `bitpont_swapMarketWorkflow` |
| `/agent/networks` | None | `bitpont_networks` |
| `/agent/swap/pairs` | `chainId` | `bitpont_swapPairs` |

## Chain tools and receipts

| GET path | Required query fields | MCP capability |
| --- | --- | --- |
| `/agent/swap/aptos/receipt` | `hash` | `bitpont_aptosReceipt` |
| `/agent/swap/deposit-venues/status` | `ticketId` | `bitpont_venueDepositStatus` |
| `/agent/swap/eclipse/config` | None | `bitpont_eclipseConfig` |
| `/agent/swap/eclipse/receipt` | `signature` | `bitpont_eclipseReceipt` |
| `/agent/swap/sonic-svm/config` | None | `bitpont_sonicSvmConfig` |
| `/agent/swap/sonic-svm/receipt` | `signature` | `bitpont_sonicSvmReceipt` |
| `/agent/swap/sui/balances` | `wallet` | `bitpont_suiBalances` |
| `/agent/swap/sui/orders` | `wallet` | `bitpont_suiOrders` |
| `/agent/swap/sui/orders/eligibility` | None | `bitpont_suiOrderEligibility` |
| `/agent/swap/sui/receipt` | `digest` | `bitpont_suiReceipt` |
| `/agent/swap/sui/tokens` | None | `bitpont_suiTokens` |
| `/agent/swap/tron/allowance` | `owner`, `token` | `bitpont_tronAllowance` |
| `/agent/swap/tron/balances` | `owner`, `token` | `bitpont_tronBalances` |
| `/agent/swap/tron/chart` | `from`, `to` | `bitpont_tronChart` |
| `/agent/swap/tron/config` | None | `bitpont_tronConfig` |
| `/agent/swap/tron/observations` | None | `bitpont_tronRouteObservations` |
| `/agent/swap/tron/receipt` | `txID` | `bitpont_tronReceipt` |

## Agent catalogs and policies

| GET path | Required query fields | MCP capability |
| --- | --- | --- |
| `/access-policy` | None | No mapping |
| `/agent` | None | `bitpont_manifest` |
| `/agent/bridge/fees` | None | `bitpont_bridgeFeePolicy` |
| `/agent/business` | None | `bitpont_businessIntegrations` |
| `/agent/execution/routes` | None | `bitpont_executionRoutes` |
| `/agent/operations` | None | `bitpont_operations` |
| `/agent/products` | None | `bitpont_products` |
| `/agent/treasury` | None | `bitpont_treasury` |
| `/execution-engine` | None | No mapping |
| `/receipt-events.schema.json` | None | No mapping |

## API and workflow metadata

For `/workflows/prepare`, review the permitted combinations of network, source, destination and amount with `bitpont_getTool` before building a request.

| GET path | Required query fields | MCP capability |
| --- | --- | --- |
| `/capabilities` | None | `bitpont_capabilities` |
| `/compositions` | None | `bitpont_listCompositions` |
| `/integrations/manifest` | None | `bitpont_integrationManifest` |
| `/openapi.json` | None | `bitpont_openApiSchema` |
| `/resources` | None | `bitpont_readResources` |
| `/usage` | None | `bitpont_apiUsage` |
| `/views` | None | `bitpont_listViews` |
| `/workflows` | None | `bitpont_listWorkflows` |
| `/workflows/prepare` | `network`, `source`, `destination`, `amount` | `bitpont_workflowQuery` |
| `/workflows/starters` | None | `bitpont_workflowStarters` |

## Bearer access

These routes require [bearer authentication](https://www.bitpont.com/developers/authentication/). Use a server-side client and keep the key out of URLs. The last column gives the OpenAPI operation ID. None of these exact GET routes appears in the agent catalog.

| GET path | Required query fields | Operation ID |
| --- | --- | --- |
| `/markets/morpho` | `network`, `marketId` | `getMorphoMarket` |
| `/opportunities` | None | `getOpportunities` |
| `/pools/liquidity` | `network`, `token0`, `token1`, `fee` | `getLiquidityPool` |
| `/pools/liquidity-v4` | `network`, `token0`, `token1`, `fee`, `poolSpacing` | `getLiquidityV4Pool` |
| `/pools/receipts` | `network`, `protocol`, `pool` | `getReceiptPool` |
| `/positions/ethereum` | `product`, `wallet` | `getEthereumProductPositions` |
| `/positions/liquidity` | `network`, `wallet` | `getLiquidityPositions` |
| `/positions/liquidity-v4` | `network`, `wallet` | `getLiquidityV4Positions` |
| `/positions/morpho` | `network`, `wallet` | `getMorphoPositions` |
| `/positions/solana-liquidity` | `provider`, `pool`, `wallet` | `getSolanaLiquidityPositions` |
