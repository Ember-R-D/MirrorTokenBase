/*  
         _ )  |              |       \  | _)                           
         _ \  |   _` |   _|  | /    |\/ |  |   _| _| _ \   _|          
        ___/ _| \__,_| \__| _\_\   _|  _| _| _| _| \___/ _|


   _ \   _| _| _)      _)         |     __ __|      |               
  (   |  _| _|  |   _|  |   _` |  |        |   _ \  | /   -_)    \  
 \___/ _| _|   _| \__| _| \__,_| _|       _| \___/ _\_\ \___| _| _| 
*/

// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts-upgradeable/token/ERC20/ERC20Upgradeable.sol";
import "@openzeppelin/contracts-upgradeable/token/ERC20/extensions/ERC20CappedUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/token/ERC20/extensions/ERC20BurnableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/token/ERC20/extensions/ERC20VotesUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/utils/PausableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/access/AccessControlUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";

/// @notice Interface for the timelock
/// @dev Used to check if the caller is the timelock
interface ITimelock {
    function delay() external view returns (uint256);
}
/// @title MirrorToken
/// @author Black Mirror Experience Team
/// @notice Black Mirror Experience Official ERC20 Token
/// @dev Uses OpenZeppelin v5.3.0 upgradeable contracts with UUPS proxy pattern
contract MirrorToken is
    Initializable,
    ERC20Upgradeable,
    ERC20CappedUpgradeable,
    ERC20BurnableUpgradeable,
    ERC20VotesUpgradeable,
    PausableUpgradeable,
    AccessControlUpgradeable,
    UUPSUpgradeable
{
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");

    address public timelock;

    /// @custom:oz-upgrades-unsafe-allow constructor
    /// @dev Disables the constructor to prevent direct deployment
    constructor() { 
        _disableInitializers(); 
    }

    /// @notice Initializes the token contract
    /// @dev Sets up the token with the given parameters
    /// @param name The name of the token
    /// @param symbol The symbol of the token
    /// @param cap The maximum supply of the token
    /// @param admin The address of the admin who will be granted the DEFAULT_ADMIN_ROLE
    function initialize(
        string calldata name,
        string calldata symbol,
        uint256 cap,
        address admin
    ) public initializer {
        __ERC20_init(name, symbol);
        __ERC20Capped_init(cap);
        __ERC20Burnable_init();
        __EIP712_init(name, "1");
        __ERC20Votes_init();
        __Pausable_init();
        __AccessControl_init();
        __UUPSUpgradeable_init();

        // grant roles to admin
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(MINTER_ROLE, admin);
        _grantRole(PAUSER_ROLE, admin);
    }

    // --- Pausable overrides ---
    /// @notice Updates token balances and checkpoints
    /// @dev Internal function for updating token balances and checkpoints
    /// @param from Address from which tokens are transferred
    /// @param to Address to which tokens are transferred
    /// @param amount Amount of tokens transferred
    function _update(
        address from,
        address to,
        uint256 amount
    ) internal override(ERC20Upgradeable, ERC20VotesUpgradeable, ERC20CappedUpgradeable) whenNotPaused {
        super._update(from, to, amount);
    }

    /// @notice Error thrown when minting amount is zero
    error MintAmountZero();
    /// @notice Error thrown when minting amount exceeds the cap
    error CapExceeded();
    /// @notice Error thrown when the caller is not the timelock
    error OnlyTimelock();
    /// @notice Error thrown when timelock is not a valid timelock contract
    error InvalidTimelock();
    /// @notice Error thrown when timelock is not set
    error TimelockNotSet();
    /// @notice Error thrown when timelock is set to zero address
    error TimelockZeroAddress();

    // --- External administrative functions ---
    /// @notice Pauses token transfers
    /// @dev Requires PAUSER_ROLE
    function pause() external onlyRole(PAUSER_ROLE) {
        _pause();
        emit ContractPaused(msg.sender);
    }

    /// @notice Unpauses token transfers
    /// @dev Requires PAUSER_ROLE
    function unpause() external onlyRole(PAUSER_ROLE) {
        _unpause();
        emit ContractUnpaused(msg.sender);
    }

    /// @notice Mints new tokens to the specified address
    /// @dev Requires MINTER_ROLE; emits Minted event
    /// @param to Recipient address
    /// @param amount Amount to mint
    function mint(address to, uint256 amount) external onlyRole(MINTER_ROLE) {
        if (amount == 0) revert MintAmountZero();
        if (totalSupply() + amount > cap()) revert CapExceeded();
        _mint(to, amount);
        emit Minted(to, amount);
        
    }

    /// @notice Sets the timelock address
    /// @dev Requires DEFAULT_ADMIN_ROLE
    /// @param _timelock The address of the timelock
    function setTimelock(address _timelock) external onlyRole(DEFAULT_ADMIN_ROLE) {
        if (_timelock == address(0)) revert TimelockZeroAddress();
        //timelock = _timelock;
        // validate it's a proper timelock contract
        try ITimelock(_timelock).delay() returns (uint256 delay) {
            address oldTimelock = timelock;
            timelock = _timelock;
            emit TimelockUpdated(oldTimelock, _timelock);
        } catch {
            revert InvalidTimelock();
        }
    }

    /// @notice Authorizes a contract upgrade
    /// @dev Requires DEFAULT_ADMIN_ROLE
    /// @param newImplementation Address of the new implementation contract
    function _authorizeUpgrade(address newImplementation)
        internal
        override
        onlyRole(DEFAULT_ADMIN_ROLE) //keeping admin role as fallback for timelock
    {
        // Validate the new implementation
        require(newImplementation != address(0), "Invalid implementation");
        require(newImplementation.code.length > 0, "Not a contract");
    
        // Always require timelock for upgrades
        if (timelock == address(0)) revert TimelockNotSet();
        if (msg.sender != timelock) revert OnlyTimelock();
    }

    /// @notice Emitted when tokens are minted
    /// @param to Recipient address
    /// @param amount Amount minted
    event Minted(address indexed to, uint256 amount);

    /// @notice Emitted when the contract is paused
    /// @param account The address that paused the contract
    event ContractPaused(address indexed account);

    /// @notice Emitted when the contract is unpaused
    /// @param account The address that unpaused the contract
    event ContractUnpaused(address indexed account);

    /// @notice Emitted when the timelock is updated
    /// @param oldTimelock The old timelock address
    /// @param newTimelock The new timelock address
    event TimelockUpdated(address indexed oldTimelock, address indexed newTimelock);

}

