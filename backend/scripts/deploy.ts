import { ethers } from "hardhat";

async function main() {
  console.log("🚀 Bắt đầu deploy IdentityIssuer (Chuẩn ERC-725 & Privacy-Preserving)...");

  const Factory = await ethers.getContractFactory("IdentityIssuer");
  const contract = await Factory.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("📌 ISSUER_CONTRACT_ADDRESS =", address);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
