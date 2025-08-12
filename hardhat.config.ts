import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import "@openzeppelin/hardhat-upgrades";
import "@nomicfoundation/hardhat-verify";
// import * as dotenv from "dotenv";
import "dotenv/config";

// dotenv.config();

const ALCHEMY_TESTNET = process.env.ALCHEMY_BASE_TESTNET_URL;
const ALCHEMY_MAINNET = process.env.ALCHEMY_BASE_MAINNET_URL;
const DEPLOYER_PRIVATE_KEY = process.env.DEPLOYER_PRIVATE_KEY;
const ETHERSCAN_API_KEY = process.env.ETHERSCAN_API_KEY;

if (!ALCHEMY_TESTNET || !ALCHEMY_MAINNET || !DEPLOYER_PRIVATE_KEY ) { // || !BSCSCAN_API_KEY) {
  throw new Error("Missing environment variables");
} 


const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.28",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    baseSepolia: {
      chainId: 84532,
      url: ALCHEMY_TESTNET,
      accounts: [DEPLOYER_PRIVATE_KEY!],
      //gasPrice: 1e7, //20e9,
    },
    base: {
      chainId: 8453,
      url: ALCHEMY_MAINNET,
      accounts: [DEPLOYER_PRIVATE_KEY!],
      //gasPrice: 1e7, //5e9,
    },
  },
  etherscan: {
    apiKey: ETHERSCAN_API_KEY!,
    customChains: [
      {
        network: "base",
        chainId: 8453,
        urls: {
          apiURL: "https://api.basescan.org/api",
          browserURL: "https://basescan.org"
        }
      },
      {
        network: "baseSepolia", 
        chainId: 84532,
        urls: {
          apiURL: "https://api-sepolia.basescan.org/api",
          browserURL: "https://sepolia.basescan.org"
        }
      }
    ]
  },
};

export default config;
