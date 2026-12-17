# ADI COIN

**Your currency. Your blockchain. Your freedom.**

ADI Coin is a hackathon-ready, evaluator-readable EVM platform. The repository contains Solidity source, Hardhat tests and deployment scripts, plus a React/Vite frontend that reads balances and submits transactions through MetaMask.

## Architecture

```mermaid
flowchart LR
  Wallet[MetaMask] --> UI[React + Vite frontend]
  UI --> RPC[Sepolia or local JSON-RPC]
  RPC --> Coin[ADICoin ERC-20]
  RPC --> Exchange[ADIExchange AMM]
  RPC --> Faucet[ADIFaucet]
  Exchange --> Mocks[Mock USD / INR / EUR / GBP]
```

## Contracts

- `ADICoin.sol`: OpenZeppelin ERC-20 with owner-only minting, immutable maximum supply, and public burn.
- `ADIExchange.sol`: constant-product AMM with SafeERC20 transfers, fee accounting, deadline and slippage protection, liquidity shares, and reentrancy protection.
- `MockCurrency.sol`: owner-mintable test assets; these are not real fiat currencies.
- `ADIFaucet.sol`: funded test-token faucet with a configurable cooldown.

## Run locally

```bash
npm install
npm run compile
npm test
npm run dev
```

For a local chain, use a second terminal:

```bash
npx hardhat node
npm run deploy:local
```

The deployment script writes `deployments/addresses.json`, `deployments/frontend.env`, and the compiled JSON ABIs under `src/contracts/abi/`. Copy `deployments/frontend.env` into the project `.env` (or copy its values manually), then restart Vite. The local deployment also seeds pool 1 (`ADI / mUSD`) and funds the ADI faucet.

## Sepolia deployment

Copy `.env.example` to `.env`, set `SEPOLIA_RPC_URL` and `DEPLOYER_PRIVATE_KEY`, then run:

```bash
npm run deploy:sepolia
```

The same command writes the real Sepolia addresses to `deployments/addresses.json` and `deployments/frontend.env`. Copy that generated frontend file into `.env`, restart Vite, and configure MetaMask for Sepolia (`chainId 11155111`). Never commit `.env`, private keys, seed phrases, or API secrets. The frontend only receives public contract addresses.

Required frontend variables are `VITE_CHAIN_ID`, `VITE_ADI_COIN_ADDRESS`, `VITE_ADI_EXCHANGE_ADDRESS`, `VITE_ADI_FAUCET_ADDRESS`, `VITE_MOCK_USD_ADDRESS`, `VITE_MOCK_INR_ADDRESS`, `VITE_MOCK_EUR_ADDRESS`, and `VITE_MOCK_GBP_ADDRESS`. The app reports the exact missing contract instead of presenting generic transaction errors. It also rejects non-EVM recipient strings and offers a network-switch action when MetaMask is on the wrong chain.

## GitHub Pages

The included `.github/workflows/deploy.yml` builds the Vite app and deploys `dist` to GitHub Pages on pushes to `main`. Enable GitHub Pages with **GitHub Actions** as the source. The workflow supplies the repository base path automatically. Public contract addresses may be added as repository variables or committed to a deployment-specific environment file; no private key belongs in frontend variables.

## Limitations and security notes

This is an educational testnet project. Mock currencies have no fiat value. The exchange is intentionally minimal and should receive a professional audit before handling value. Pool IDs and supported-token configuration are deployment concerns, not hardcoded live exchange rates. Contract tests cover core supply, AMM, slippage, transfer, and faucet behavior.
