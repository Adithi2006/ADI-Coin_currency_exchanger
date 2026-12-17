// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract ADIExchange is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    uint256 public constant FEE_DENOMINATOR = 10_000;
    uint256 public feeBps = 30;
    uint256 public nextPoolId;

    struct Pool { address token0; address token1; uint256 reserve0; uint256 reserve1; uint256 totalShares; }
    mapping(uint256 => Pool) public pools;
    mapping(address => mapping(address => uint256)) public poolByPair;
    mapping(uint256 => mapping(address => uint256)) public shares;

    event PoolCreated(uint256 indexed poolId, address indexed token0, address indexed token1);
    event LiquidityAdded(uint256 indexed poolId, address indexed provider, uint256 amount0, uint256 amount1, uint256 sharesMinted);
    event LiquidityRemoved(uint256 indexed poolId, address indexed provider, uint256 amount0, uint256 amount1, uint256 sharesBurned);
    event Swap(uint256 indexed poolId, address indexed trader, address tokenIn, uint256 amountIn, address tokenOut, uint256 amountOut);

    constructor(address initialOwner) Ownable(initialOwner) {}

    function createPool(address tokenA, address tokenB) external onlyOwner returns (uint256 poolId) {
        require(tokenA != tokenB && tokenA != address(0) && tokenB != address(0), "Invalid pair");
        (address token0, address token1) = tokenA < tokenB ? (tokenA, tokenB) : (tokenB, tokenA);
        require(poolByPair[token0][token1] == 0, "Pool exists");
        poolId = ++nextPoolId;
        pools[poolId] = Pool(token0, token1, 0, 0, 0);
        poolByPair[token0][token1] = poolId;
        emit PoolCreated(poolId, token0, token1);
    }

    function addLiquidity(uint256 poolId, uint256 amountA, uint256 amountB) external nonReentrant returns (uint256 minted) {
        Pool storage pool = pools[poolId];
        require(pool.token0 != address(0) && amountA > 0 && amountB > 0, "Invalid liquidity");
        (uint256 amount0, uint256 amount1) = _ordered(pool, amountA, amountB);
        if (pool.totalShares == 0) minted = _sqrt(amount0 * amount1);
        else minted = _min(amount0 * pool.totalShares / pool.reserve0, amount1 * pool.totalShares / pool.reserve1);
        require(minted > 0, "Small liquidity");
        IERC20(pool.token0).safeTransferFrom(msg.sender, address(this), amount0);
        IERC20(pool.token1).safeTransferFrom(msg.sender, address(this), amount1);
        pool.reserve0 += amount0; pool.reserve1 += amount1; pool.totalShares += minted; shares[poolId][msg.sender] += minted;
        emit LiquidityAdded(poolId, msg.sender, amount0, amount1, minted);
    }

    function removeLiquidity(uint256 poolId, uint256 shareAmount) external nonReentrant returns (uint256 amount0, uint256 amount1) {
        Pool storage pool = pools[poolId];
        require(shareAmount > 0 && shares[poolId][msg.sender] >= shareAmount, "Invalid shares");
        amount0 = shareAmount * pool.reserve0 / pool.totalShares; amount1 = shareAmount * pool.reserve1 / pool.totalShares;
        shares[poolId][msg.sender] -= shareAmount; pool.totalShares -= shareAmount; pool.reserve0 -= amount0; pool.reserve1 -= amount1;
        IERC20(pool.token0).safeTransfer(msg.sender, amount0); IERC20(pool.token1).safeTransfer(msg.sender, amount1);
        emit LiquidityRemoved(poolId, msg.sender, amount0, amount1, shareAmount);
    }

    function getAmountOut(uint256 poolId, address tokenIn, uint256 amountIn) public view returns (uint256 amountOut) {
        Pool memory pool = pools[poolId]; require(amountIn > 0, "Invalid input");
        bool zeroForOne = tokenIn == pool.token0; require(zeroForOne || tokenIn == pool.token1, "Token not in pool");
        (uint256 reserveIn, uint256 reserveOut) = zeroForOne ? (pool.reserve0, pool.reserve1) : (pool.reserve1, pool.reserve0);
        uint256 afterFee = amountIn * (FEE_DENOMINATOR - feeBps) / FEE_DENOMINATOR;
        amountOut = afterFee * reserveOut / (reserveIn + afterFee);
    }

    function swap(uint256 poolId, address tokenIn, uint256 amountIn, uint256 minAmountOut, uint256 deadline) external nonReentrant returns (uint256 amountOut) {
        require(block.timestamp <= deadline, "Expired");
        Pool storage pool = pools[poolId]; bool zeroForOne = tokenIn == pool.token0; require(zeroForOne || tokenIn == pool.token1, "Token not in pool");
        address tokenOut = zeroForOne ? pool.token1 : pool.token0; amountOut = getAmountOut(poolId, tokenIn, amountIn);
        require(amountOut >= minAmountOut && amountOut > 0, "Slippage");
        IERC20(tokenIn).safeTransferFrom(msg.sender, address(this), amountIn); IERC20(tokenOut).safeTransfer(msg.sender, amountOut);
        if (zeroForOne) { pool.reserve0 += amountIn; pool.reserve1 -= amountOut; } else { pool.reserve1 += amountIn; pool.reserve0 -= amountOut; }
        emit Swap(poolId, msg.sender, tokenIn, amountIn, tokenOut, amountOut);
    }

    function setFee(uint256 newFeeBps) external onlyOwner { require(newFeeBps <= 100, "Fee too high"); feeBps = newFeeBps; }
    function _ordered(Pool memory pool, uint256 amountA, uint256 amountB) private pure returns (uint256, uint256) { return pool.token0 < pool.token1 ? (amountA, amountB) : (amountB, amountA); }
    function _min(uint256 a, uint256 b) private pure returns (uint256) { return a < b ? a : b; }
    function _sqrt(uint256 x) private pure returns (uint256 y) { if (x == 0) return 0; uint256 z = (x + 1) / 2; y = x; while (z < y) { y = z; z = (x / z + z) / 2; } }
}
