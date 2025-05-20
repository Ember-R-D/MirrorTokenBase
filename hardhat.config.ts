import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import "@openzeppelin/hardhat-upgrades";
import * as dotenv from "dotenv";

dotenv.config();

const ALCHEMY_TESTNET = process.env.ALCHEMY_BNB_TESTNET_URL;
const ALCHEMY_MAINNET = process.env.ALCHEMY_BNB_MAINNET_URL;
const DEPLOYER_PRIVATE_KEY = process.env.DEPLOYER_PRIVATE_KEY;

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
    bnbTestnet: {
      chainId: 97,
      url: ALCHEMY_TESTNET,
      accounts: [DEPLOYER_PRIVATE_KEY!],
      gasPrice: 20e9,
    },
    bnbMainnet: {
      chainId: 56,
      url: ALCHEMY_MAINNET,
      accounts: [DEPLOYER_PRIVATE_KEY!],
      gasPrice: 5e9,
    },
  },
  // etherscan: {
  //   apiKey: {
  //     bsc: process.env.BSCSCAN_API_KEY!,
  //     bscTestnet: process.env.BSCSCAN_API_KEY!,
  //   }
  // },
};

export default config;
