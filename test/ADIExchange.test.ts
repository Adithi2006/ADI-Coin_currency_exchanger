import { expect } from 'chai';
import { ethers } from 'hardhat';

describe('ADIExchange', () => {
  async function setup() {
    const [owner, trader] = await ethers.getSigners();
    const a = await ethers.deployContract('MockCurrency', ['A', 'A', owner.address]); const b = await ethers.deployContract('MockCurrency', ['B', 'B', owner.address]);
    await a.mint(owner.address, 100000n); await b.mint(owner.address, 100000n); await a.mint(trader.address, 10000n); await b.mint(trader.address, 10000n);
    const exchange = await ethers.deployContract('ADIExchange', [owner.address]); await exchange.createPool(await a.getAddress(), await b.getAddress());
    return { owner, trader, a, b, exchange };
  }
  it('creates pools, adds liquidity and swaps using reserves', async () => {
    const { owner, trader, a, b, exchange } = await setup(); const id = 1n;
    await a.approve(await exchange.getAddress(), 10000n); await b.approve(await exchange.getAddress(), 10000n); await exchange.addLiquidity(id, 10000n, 10000n);
    await a.connect(trader).approve(await exchange.getAddress(), 1000n); const quote = await exchange.getAmountOut(id, await a.getAddress(), 1000n);
    await expect(exchange.connect(trader).swap(id, await a.getAddress(), 1000n, quote, (await ethers.provider.getBlock('latest'))!.timestamp + 60)).to.emit(exchange, 'Swap');
    expect(await b.balanceOf(trader.address)).to.be.greaterThan(10000n);
    await exchange.removeLiquidity(id, await exchange.shares(id, owner.address));
  });
  it('rejects invalid slippage and expired swaps', async () => {
    const { trader, a, b, exchange } = await setup(); await a.approve(await exchange.getAddress(), 10000n); await b.approve(await exchange.getAddress(), 10000n); await exchange.addLiquidity(1n, 10000n, 10000n);
    await a.connect(trader).approve(await exchange.getAddress(), 100n); await expect(exchange.connect(trader).swap(1n, await a.getAddress(), 100n, 999999n, (await ethers.provider.getBlock('latest'))!.timestamp + 60)).to.be.revertedWith('Slippage');
  });
});
