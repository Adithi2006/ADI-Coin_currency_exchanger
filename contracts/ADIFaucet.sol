// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract ADIFaucet is Ownable {
    using SafeERC20 for IERC20;
    IERC20 public immutable token;
    uint256 public immutable claimAmount;
    uint256 public immutable cooldown;
    mapping(address => uint256) public lastClaim;
    event Claimed(address indexed account, uint256 amount, uint256 timestamp);

    constructor(address token_, uint256 amount_, uint256 cooldown_, address initialOwner) Ownable(initialOwner) {
        require(token_ != address(0) && amount_ > 0, "Invalid faucet"); token = IERC20(token_); claimAmount = amount_; cooldown = cooldown_;
    }

    function claim() external {
        require(block.timestamp >= lastClaim[msg.sender] + cooldown, "Cooldown active");
        lastClaim[msg.sender] = block.timestamp; token.safeTransfer(msg.sender, claimAmount); emit Claimed(msg.sender, claimAmount, block.timestamp);
    }

    function fund(uint256 amount) external onlyOwner { token.safeTransferFrom(msg.sender, address(this), amount); }
}
