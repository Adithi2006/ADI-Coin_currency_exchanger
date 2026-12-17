import { expect } from 'chai';
import { ethers } from 'hardhat';

describe('ADIFaucet', () => {
  it('claims once per cooldown', async () => {
    const [owner, user] = await ethers.getSigners(); const token = await ethers.deployContract('MockCurrency', ['Mock', 'MOCK', owner.address]);
    const faucet = await ethers.deployContract('ADIFaucet', [await token.getAddress(), 100n, 3600, owner.address]); await token.mint(owner.address, 1000n); await token.approve(await faucet.getAddress(), 500n); await faucet.fund(500n);
    await expect(faucet.connect(user).claim()).to.emit(faucet, 'Claimed'); expect(await token.balanceOf(user.address)).to.equal(100n);
    await expect(faucet.connect(user).claim()).to.be.revertedWith('Cooldown active');
  });
});
