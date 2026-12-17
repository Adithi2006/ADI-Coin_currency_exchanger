import { expect } from 'chai';
import { ethers } from 'hardhat';

describe('ADICoin', () => {
  it('sets supply, owner and token metadata', async () => {
    const [owner] = await ethers.getSigners(); const coin = await ethers.deployContract('ADICoin', [1000n, 5000n, owner.address]);
    expect(await coin.name()).to.equal('ADI Coin'); expect(await coin.symbol()).to.equal('ADI'); expect(await coin.balanceOf(owner.address)).to.equal(1000n);
  });
  it('restricts minting and enforces max supply', async () => {
    const [owner, user] = await ethers.getSigners(); const coin = await ethers.deployContract('ADICoin', [1000n, 1200n, owner.address]);
    await expect(coin.connect(user).mint(user.address, 1n)).to.be.revertedWithCustomError(coin, 'OwnableUnauthorizedAccount');
    await expect(coin.mint(owner.address, 201n)).to.be.revertedWithCustomError(coin, 'MaxSupplyExceeded');
    await coin.mint(user.address, 200n); expect(await coin.totalSupply()).to.equal(1200n);
  });
  it('transfers and burns', async () => {
    const [owner, user] = await ethers.getSigners(); const coin = await ethers.deployContract('ADICoin', [1000n, 5000n, owner.address]);
    await coin.transfer(user.address, 100n); await coin.connect(user).burn(25n); expect(await coin.balanceOf(user.address)).to.equal(75n);
  });
});
