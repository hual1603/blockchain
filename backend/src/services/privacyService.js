const crypto = require('crypto');
const { ethers } = require('ethers');

const ALGORITHM = 'aes-256-cbc';
const SYSTEM_SECRET = process.env.SYSTEM_ENCRYPTION_KEY || 'blockchain_identity_secret_key_32bytes!!'; // 32 bytes

module.exports = {
  /**
   * Sinh Salt bí mật ngẫu nhiên cho công dân
   */
  generateSalt() {
    return crypto.randomBytes(16).toString('hex');
  },

  /**
   * Tạo mã băm cam kết ẩn danh (Commitment Hash)
   * hash = keccak256(idNumber + salt)
   * Đảm bảo tính toán hoàn toàn khớp với Smart Contract Solidity
   */
  computeCommitmentHash(idNumber, salt) {
    return ethers.solidityPackedKeccak256(
      ['string', 'string'],
      [String(idNumber).trim(), String(salt).trim()]
    );
  },

  /**
   * Mã hóa dữ liệu danh tính trước khi đưa lên IPFS (AES-256)
   */
  encryptPayload(plainObject, secretKey = SYSTEM_SECRET) {
    const key = crypto.createHash('sha256').update(secretKey).digest(); // Đảm bảo đúng 32 bytes
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

    const jsonString = JSON.stringify(plainObject);
    let encrypted = cipher.update(jsonString, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    return {
      iv: iv.toString('hex'),
      encryptedData: encrypted
    };
  },

  /**
   * Giải mã dữ liệu khi được công dân cho phép
   */
  decryptPayload(encryptedPackage, secretKey = SYSTEM_SECRET) {
    try {
      const key = crypto.createHash('sha256').update(secretKey).digest();
      const iv = Buffer.from(encryptedPackage.iv, 'hex');
      const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);

      let decrypted = decipher.update(encryptedPackage.encryptedData, 'hex', 'utf8');
      decrypted += decipher.final('utf8');

      return JSON.parse(decrypted);
    } catch (err) {
      console.error('decryptPayload error:', err.message);
      return null;
    }
  }
};
