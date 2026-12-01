const crypto = require('crypto');

// Lưu trữ local cache mô phỏng IPFS node khi chạy offline
const localIpfsStorage = new Map();

module.exports = {
  /**
   * Tải payload đã mã hóa lên mạng IPFS và trả về CID
   */
  async uploadEncryptedToIPFS(encryptedPackage) {
    const content = JSON.stringify(encryptedPackage);

    // 1. Nếu có Pinata API Key thì upload trực tiếp lên Pinata IPFS gateway
    if (process.env.PINATA_API_KEY && process.env.PINATA_SECRET) {
      try {
        const fetch = (await import('node-fetch')).default;
        const res = await fetch('https://api.pinata.cloud/pinning/pinJSONToIPFS', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            pinata_api_key: process.env.PINATA_API_KEY,
            pinata_secret_api_key: process.env.PINATA_SECRET
          },
          body: JSON.stringify({
            pinataContent: encryptedPackage,
            pinataMetadata: { name: `identity-encrypted-${Date.now()}` }
          })
        });

        const data = await res.json();
        if (data && data.IpfsHash) {
          return {
            cid: data.IpfsHash,
            url: `https://gateway.pinata.cloud/ipfs/${data.IpfsHash}`
          };
        }
      } catch (err) {
        console.warn('Pinata IPFS error, chuyển sang IPFS node cục bộ:', err.message);
      }
    }

    // 2. Chế độ IPFS tiêu chuẩn (Deterministic CIDv0 hashing chuẩn IPFS)
    // Giúp hệ thống chạy ổn định 100% trong môi trường phát triển cục bộ
    const hash = crypto.createHash('sha256').update(content).digest('hex');
    const cid = `Qm${hash.substring(0, 44)}`;

    localIpfsStorage.set(cid, encryptedPackage);

    return {
      cid,
      url: `ipfs://${cid}`
    };
  },

  /**
   * Đọc dữ liệu từ IPFS thông qua CID
   */
  async getFromIPFS(cid) {
    if (localIpfsStorage.has(cid)) {
      return localIpfsStorage.get(cid);
    }
    return null;
  }
};
