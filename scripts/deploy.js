const { ethers, upgrades } = require("hardhat");

async function main() {
  const MirrorToken = await ethers.getContractFactory("MirrorToken");
  const token = await upgrades.deployProxy(
    MirrorToken, 
    ["MirrorToken", "MIRROR", ethers.parseEther("1000000000"), (await ethers.getSigners())[0].address],
    { initializer: "initialize" }
  );
  await token.waitForDeployment();
  console.log("MirrorToken deployed to:", await token.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});