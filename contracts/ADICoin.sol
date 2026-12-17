// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {ERC20Burnable} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract ADICoin is ERC20, ERC20Burnable, Ownable {
    uint256 public immutable maxSupply;

    error MaxSupplyExceeded();

    constructor(uint256 initialSupply, uint256 maximumSupply, address initialOwner)
        ERC20("ADI Coin", "ADI")
        Ownable(initialOwner)
    {
        require(maximumSupply > 0 && initialSupply <= maximumSupply, "Invalid supply");
        maxSupply = maximumSupply;
        _mint(initialOwner, initialSupply);
    }

    function mint(address recipient, uint256 amount) external onlyOwner {
        if (totalSupply() + amount > maxSupply) revert MaxSupplyExceeded();
        _mint(recipient, amount);
    }
}
