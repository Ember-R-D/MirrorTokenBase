const { ethers, upgrades } = require("hardhat");

async function main() {
  console.log("🚀 Deploying MirrorToken to Base Mainnet");
  console.log("=========================================");

  const [deployer] = await ethers.getSigners();
  const network = await deployer.provider.getNetwork();

  console.log("Network:", network.name);
  console.log("Chain ID:", network.chainId);
  // console.log("Gas Price:", ethers.formatUnits(await deployer.provider.getGasPrice(), "gwei"), "gwei");
  console.log("Deploying MirrorToken with account:", deployer.address);
  console.log("Account balance:", ethers.formatEther(await deployer.provider.getBalance(deployer.address)), "ETH");

  try {
    const feeData = await deployer.provider.getFeeData();
    console.log("Gas Price:", ethers.formatUnits(feeData.gasPrice || "1000000000", "gwei"), "gwei");
    if (feeData.maxFeePerGas) {
      console.log("Max Fee:", ethers.formatUnits(feeData.maxFeePerGas, "gwei"), "gwei");
    }
  } catch (gasError) {
    console.log("Gas info: Using default values (1 gwei)");
  }
  
  // Get the contract factory
  const MirrorToken = await ethers.getContractFactory("MirrorToken");
  
  // Deploy the proxy with initialization
  console.log("Deploying MirrorToken proxy...");
  const mirrorToken = await upgrades.deployProxy(MirrorToken, [
    "Mirror Token",                              // name
    "MIRROR",                                   // symbol  
    ethers.parseEther("1000000000"),           // cap (1B tokens)
    deployer.address                           // admin address
  ], {
    kind: 'uups',                              // IMPORTANT: Specify UUPS
    initializer: 'initialize'                  // Initialization function
  });

  await mirrorToken.waitForDeployment();

  const proxyAddress = await mirrorToken.getAddress();
  const implementationAddress = await upgrades.erc1967.getImplementationAddress(proxyAddress);
  
  console.log("\n📄 Deployment Results:");
  console.log("═══════════════════════");
  console.log("🔸 Proxy Address:        ", proxyAddress);
  console.log("🔸 Implementation:       ", implementationAddress);
  console.log("🔸 Admin:               ", deployer.address);
  console.log("🔸 Network:             ", (await deployer.provider.getNetwork()).name);
  
  // Verify deployment
  console.log("\n🔍 Verifying deployment...");
  const name = await mirrorToken.name();
  const symbol = await mirrorToken.symbol();
  const cap = await mirrorToken.cap();
  
  console.log("✅ Token Name:          ", name);
  console.log("✅ Token Symbol:        ", symbol);
  console.log("✅ Token Cap:           ", ethers.formatEther(cap));
  
  // Save deployment info
  const deploymentInfo = {
    proxy: proxyAddress,
    implementation: implementationAddress,
    admin: deployer.address,
    network: (await deployer.provider.getNetwork()).name,
    blockNumber: await deployer.provider.getBlockNumber(),
    timestamp: new Date().toISOString()
  };
  
  console.log("\n💾 Deployment Info:");
  console.log(JSON.stringify(deploymentInfo, null, 2));
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:");
    console.error(error);
    process.exit(1);
  });


// const { ethers, upgrades } = require("hardhat");

// async function main() {
//   const MirrorToken = await ethers.getContractFactory("MirrorToken");
//   const token = await upgrades.deployProxy(
//     MirrorToken, 
//     ["MirrorToken", "MIRROR", ethers.parseEther("1000000000"), (await ethers.getSigners())[0].address],
//     { initializer: "initialize" }
//   );
//   await token.waitForDeployment();
//   console.log("MirrorToken deployed to:", await token.getAddress());
// }

// main().catch((error) => {
//   console.error(error);
//   process.exitCode = 1;
// });