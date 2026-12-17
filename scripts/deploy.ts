import { ethers } from 'hardhat';
import 'dotenv/config';
import { writeFileSync, mkdirSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

async function main() {
  const [deployer] = await ethers.getSigners();
  const units = ethers.parseEther;
  const coin = await ethers.deployContract('ADICoin', [units('1000000'), units('10000000'), deployer.address]);
  await coin.waitForDeployment();
  const mockNames = [['Mock USD Token', 'mUSD'], ['Mock INR Token', 'mINR'], ['Mock EUR Token', 'mEUR'], ['Mock GBP Token', 'mGBP']];
  const mocks: Record<string, string> = {};
  for (const [name, symbol] of mockNames) {
    const token = await ethers.deployContract('MockCurrency', [name, symbol, deployer.address]);
    await token.waitForDeployment(); mocks[symbol] = await token.getAddress();
    await token.mint(deployer.address, units('1000000'));
  }
  const exchange = await ethers.deployContract('ADIExchange', [deployer.address]); await exchange.waitForDeployment();
  const faucet = await ethers.deployContract('ADIFaucet', [await coin.getAddress(), units('100'), 3600, deployer.address]); await faucet.waitForDeployment();
  await coin.transfer(await faucet.getAddress(), units('10000'));
  const coinAddress = await coin.getAddress();
  const poolIds: Record<string, number> = {};
  for (const symbol of Object.keys(mocks)) {
    const tokenAddress = mocks[symbol];
    await exchange.createPool(coinAddress, tokenAddress);
    const poolId = Number(await exchange.nextPoolId());
    const token = await ethers.getContractAt('MockCurrency', tokenAddress);
    await coin.approve(await exchange.getAddress(), units('100000'));
    await token.approve(await exchange.getAddress(), units('100000'));
    await exchange.addLiquidity(poolId, units('100000'), units('100000'));
    poolIds[symbol] = poolId;
  }
  const chainId = (await ethers.provider.getNetwork()).chainId.toString();
  const summary = { network: chainId, deployer: deployer.address, adiCoin: coinAddress, exchange: await exchange.getAddress(), faucet: await faucet.getAddress(), mocks, pools: poolIds };
  mkdirSync('deployments', { recursive: true }); writeFileSync('deployments/addresses.json', JSON.stringify(summary, null, 2));
  writeFileSync('deployments/frontend.env', `VITE_CHAIN_ID=${chainId}\nVITE_ADI_COIN_ADDRESS=${coinAddress}\nVITE_ADI_EXCHANGE_ADDRESS=${await exchange.getAddress()}\nVITE_ADI_FAUCET_ADDRESS=${await faucet.getAddress()}\nVITE_MOCK_USD_ADDRESS=${mocks.mUSD}\nVITE_MOCK_INR_ADDRESS=${mocks.mINR}\nVITE_MOCK_EUR_ADDRESS=${mocks.mEUR}\nVITE_MOCK_GBP_ADDRESS=${mocks.mGBP}\n`);
  const abiDir = join(process.cwd(), 'src', 'contracts', 'abi'); mkdirSync(abiDir, { recursive: true });
  for (const contractName of ['ADICoin', 'ADIExchange', 'ADIFaucet', 'MockCurrency']) {
    const artifact = join(process.cwd(), 'artifacts', 'contracts', `${contractName}.sol`, `${contractName}.json`);
    if (existsSync(artifact)) writeFileSync(join(abiDir, `${contractName}.json`), JSON.stringify(JSON.parse(readFileSync(artifact, 'utf8')).abi, null, 2));
  }
  console.log(JSON.stringify(summary, null, 2));
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
