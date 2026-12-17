import { BrowserProvider, Contract, JsonRpcSigner, isAddress, parseUnits } from 'ethers';

export const expectedChainId = Number(import.meta.env.VITE_CHAIN_ID || 11155111);
export const addresses = {
  coin: import.meta.env.VITE_ADI_COIN_ADDRESS || '',
  exchange: import.meta.env.VITE_ADI_EXCHANGE_ADDRESS || '',
  faucet: import.meta.env.VITE_ADI_FAUCET_ADDRESS || '',
  usd: import.meta.env.VITE_MOCK_USD_ADDRESS || '',
  inr: import.meta.env.VITE_MOCK_INR_ADDRESS || '',
  eur: import.meta.env.VITE_MOCK_EUR_ADDRESS || '',
  gbp: import.meta.env.VITE_MOCK_GBP_ADDRESS || '',
};

export const coinAbi = ['function balanceOf(address) view returns (uint256)', 'function totalSupply() view returns (uint256)', 'function maxSupply() view returns (uint256)', 'function owner() view returns (address)', 'function transfer(address,uint256)', 'function approve(address,uint256)', 'function mint(address,uint256)', 'function burn(uint256)', 'event Transfer(address indexed from,address indexed to,uint256 value)'];
export const mockAbi = ['function balanceOf(address) view returns (uint256)', 'function approve(address,uint256)', 'function mint(address,uint256)', 'function symbol() view returns (string)'];
export const exchangeAbi = ['function feeBps() view returns (uint256)', 'function getAmountOut(uint256,address,uint256) view returns (uint256)', 'function swap(uint256,address,uint256,uint256,uint256)', 'function addLiquidity(uint256,uint256,uint256)', 'function removeLiquidity(uint256,uint256)', 'function poolByPair(address,address) view returns (uint256)', 'function pools(uint256) view returns (address token0,address token1,uint256 reserve0,uint256 reserve1,uint256 totalShares)', 'function shares(uint256,address) view returns (uint256)', 'event Swap(uint256 indexed poolId,address indexed trader,address tokenIn,uint256 amountIn,address tokenOut,uint256 amountOut)', 'event LiquidityAdded(uint256 indexed poolId,address indexed provider,uint256 amount0,uint256 amount1,uint256 sharesMinted)', 'event LiquidityRemoved(uint256 indexed poolId,address indexed provider,uint256 amount0,uint256 amount1,uint256 sharesBurned)'];
export const faucetAbi = ['function claim()', 'function claimAmount() view returns (uint256)', 'function cooldown() view returns (uint256)', 'function lastClaim(address) view returns (uint256)', 'function token() view returns (address)', 'event Claimed(address indexed account,uint256 amount,uint256 timestamp)'];

export type WalletConnection = { provider: BrowserProvider; signer: JsonRpcSigner; address: string; chainId: number };
export type DeploymentStatus = { missing: Array<keyof typeof addresses>; invalid: Array<keyof typeof addresses> };

export function deploymentStatus(): DeploymentStatus {
  const entries = Object.entries(addresses) as Array<[keyof typeof addresses, string]>;
  return { missing: entries.filter(([, value]) => !value).map(([key]) => key), invalid: entries.filter(([, value]) => value && !isAddress(value)).map(([key]) => key) };
}

export function networkName(chainId: number): string { return chainId === 11155111 ? 'Sepolia' : chainId === 31337 ? 'Hardhat local' : `Chain ${chainId}`; }
export async function connectWallet(): Promise<WalletConnection> {
  if (!window.ethereum) throw new Error('MetaMask is not installed');
  await window.ethereum.request({ method: 'eth_requestAccounts' });
  const provider = new BrowserProvider(window.ethereum); const network = await provider.getNetwork(); const chainId = Number(network.chainId);
  if (chainId !== expectedChainId) throw new Error(`Wrong network: switch MetaMask to ${networkName(expectedChainId)}`);
  const signer = await provider.getSigner(); return { provider, signer, address: await signer.getAddress(), chainId };
}
export async function switchToExpectedNetwork(): Promise<void> {
  if (!window.ethereum) throw new Error('MetaMask is not installed');
  const chainId = `0x${expectedChainId.toString(16)}`;
  await window.ethereum.request({ method: 'wallet_switchEthereumChain', params: [{ chainId }] });
}
function requireAddress(key: keyof typeof addresses): string { const value = addresses[key]; if (!value) throw new Error(`Missing ${key} contract address. Deploy contracts and set VITE_${key.toUpperCase()}_ADDRESS.`); if (!isAddress(value)) throw new Error(`Invalid ${key} contract address in the Vite environment.`); return value; }
export function coinContract(runner: JsonRpcSigner | BrowserProvider) { return new Contract(requireAddress('coin'), coinAbi, runner); }
export function exchangeContract(runner: JsonRpcSigner | BrowserProvider) { return new Contract(requireAddress('exchange'), exchangeAbi, runner); }
export function faucetContract(runner: JsonRpcSigner | BrowserProvider) { return new Contract(requireAddress('faucet'), faucetAbi, runner); }
export function tokenContract(key: Exclude<keyof typeof addresses, 'coin' | 'exchange' | 'faucet'>, runner: JsonRpcSigner | BrowserProvider) { return new Contract(requireAddress(key), mockAbi, runner); }
export function validateRecipient(value: string): boolean { return isAddress(value); }
export function missingAddressLabel(key: keyof typeof addresses): string { return key === 'usd' ? 'Mock USD' : key === 'inr' ? 'Mock INR' : key === 'eur' ? 'Mock EUR' : key === 'gbp' ? 'Mock GBP' : key === 'coin' ? 'ADI Coin' : key === 'exchange' ? 'ADI Exchange' : 'ADI Faucet'; }
export { parseUnits };

declare global { interface Window { ethereum?: { request: (args: { method: string; params?: unknown[] }) => Promise<unknown>; on?: (event: string, handler: (...args: unknown[]) => void) => void; }; } }
