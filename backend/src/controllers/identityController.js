const { Op } = require('sequelize');
const { Identity, User } = require('../models');
const blockchain = require('../services/blockchainService');
const privacy = require('../services/privacyService');
const ipfs = require('../services/ipfsService');

/* ============================================================
   1) NỘP / CẬP NHẬT HỒ SƠ DANH TÍNH (User)
   - Tự động mã hóa dữ liệu & đẩy lên IPFS
   - Sinh Salt bí mật và tính Commitment Hash ẩn danh
   - Khởi tạo địa chỉ hợp đồng ERC-725 cho công dân (SSI)
===============================================================*/
exports.submitIdentity = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      idNumber,
      fullName,
      dob,
      phoneNumber,
      healthInsuranceNumber,
      driverLicenseNumber,
      walletAddress
    } = req.body;

    if (!idNumber || !fullName || !dob || !phoneNumber) {
      return res.status(400).json({
        message: 'Vui lòng điền đầy đủ: Số CCCD, Họ tên, Ngày sinh và Số điện thoại.'
      });
    }

    // Kiểm tra CCCD có bị trùng lặp ở tài khoản khác không
    const duplicate = await Identity.findOne({
      where: {
        idNumber,
        userId: { [Op.ne]: userId }
      }
    });

    if (duplicate) {
      return res.status(409).json({ message: 'Số CCCD này đã được liên kết với một tài khoản khác.' });
    }

    let identity = await Identity.findOne({ where: { userId } });

    // 1. Sinh Salt bí mật và tính Commitment Hash = keccak256(CCCD + Salt)
    const secretSalt = identity?.secretSalt || privacy.generateSalt();
    const commitmentHash = privacy.computeCommitmentHash(idNumber, secretSalt);

    // 2. Mã hóa toàn bộ dữ liệu cá nhân (AES-256)
    const encryptedPayload = privacy.encryptPayload({
      idNumber,
      fullName,
      dob,
      phoneNumber,
      healthInsuranceNumber,
      driverLicenseNumber,
      timestamp: Date.now()
    });

    // 3. Tải dữ liệu mã hóa lên IPFS ➔ Nhận IPFS CID
    const ipfsResult = await ipfs.uploadEncryptedToIPFS(encryptedPayload);
    const ipfsCid = ipfsResult.cid;

    const normalizedWallet =
      typeof walletAddress === 'string' && /^0x[a-fA-F0-9]{40}$/.test(walletAddress.trim())
        ? walletAddress.trim()
        : (identity?.walletAddress || null);

    // 4. Khởi tạo địa chỉ ERC-725 Identity của công dân (SSI)
    let erc725Address = identity?.erc725Address;
    if (!erc725Address) {
      erc725Address = await blockchain.createERC725Identity(normalizedWallet || undefined);
    }

    if (identity) {
      if (identity.status === 'VERIFIED') {
        return res.status(400).json({ message: 'Danh tính này đã được xác thực, không thể chỉnh sửa.' });
      }

      await identity.update({
        idNumber,
        fullName,
        dob,
        phoneNumber,
        healthInsuranceNumber: healthInsuranceNumber || null,
        driverLicenseNumber: driverLicenseNumber || null,
        walletAddress: normalizedWallet,
        erc725Address,
        ipfsCid,
        commitmentHash,
        secretSalt,
        status: 'PENDING'
      });
    } else {
      identity = await Identity.create({
        userId,
        idNumber,
        fullName,
        dob,
        phoneNumber,
        healthInsuranceNumber: healthInsuranceNumber || null,
        driverLicenseNumber: driverLicenseNumber || null,
        walletAddress: normalizedWallet,
        erc725Address,
        ipfsCid,
        commitmentHash,
        secretSalt,
        status: 'PENDING'
      });
    }

    return res.status(201).json({
      message: '✔ Nộp hồ sơ thành công! Dữ liệu đã mã hóa lên IPFS và sẵn sàng xác thực ERC-725.',
      identity
    });
  } catch (error) {
    console.error('submitIdentity error:', error);
    return res.status(500).json({ message: 'Lỗi server khi nộp hồ sơ danh tính.' });
  }
};

/* ============================================================
   2) XEM HỒ SƠ CỦA BẢN THÂN (User)
===============================================================*/
exports.getMyIdentity = async (req, res) => {
  try {
    const userId = req.user.id;
    const identity = await Identity.findOne({ where: { userId } });

    if (!identity) {
      return res.status(404).json({ message: 'Chưa có hồ sơ danh tính.' });
    }

    // Tra cứu trạng thái thực tế của Commitment Hash trên Blockchain
    let onChainVerified = false;
    if (identity.commitmentHash) {
      const bcStatus = await blockchain.verifyProofOnChain(identity.commitmentHash);
      onChainVerified = bcStatus.isVerified || identity.status === 'VERIFIED';
    }

    return res.json({
      ...identity.toJSON(),
      onChainVerified
    });
  } catch (error) {
    console.error('getMyIdentity error:', error);
    return res.status(500).json({ message: 'Lỗi server khi lấy thông tin danh tính.' });
  }
};

/* ============================================================
   3) DANH SÁCH TẤT CẢ HỒ SƠ (Admin)
===============================================================*/
exports.listIdentities = async (req, res) => {
  try {
    const identities = await Identity.findAll({
      include: [{ model: User, as: 'user', attributes: ['id', 'username', 'email'] }]
    });

    return res.json(identities);
  } catch (error) {
    console.error('listIdentities error:', error);
    return res.status(500).json({ message: 'Lỗi server khi lấy danh sách danh tính.' });
  }
};

/* ============================================================
   4) XEM CHI TIẾT HỒ SƠ THEO SỐ CCCD (Admin)
===============================================================*/
exports.getIdentityById = async (req, res) => {
  try {
    const { idNumber } = req.params;
    const identity = await Identity.findOne({
      where: { idNumber },
      include: [{ model: User, as: 'user', attributes: ['id', 'username', 'email'] }]
    });

    if (!identity) {
      return res.status(404).json({ message: 'Không tìm thấy hồ sơ danh tính.' });
    }

    let onChainVerified = false;
    if (identity.commitmentHash) {
      const bcStatus = await blockchain.verifyProofOnChain(identity.commitmentHash);
      onChainVerified = bcStatus.isVerified || identity.status === 'VERIFIED';
    }

    return res.json({
      ...identity.toJSON(),
      onChainVerified
    });
  } catch (error) {
    console.error('getIdentityById error:', error);
    return res.status(500).json({ message: 'Lỗi server khi tra cứu.' });
  }
};

/* ============================================================
   5) ADMIN DUYỆT DANH TÍNH → GHI NHẬN LÊN BLOCKCHAIN (ERC-725)
   - Lưu trữ Commitment Hash và IPFS CID vào IdentityIssuer & ERC-725
   - KHÔNG lưu bất kỳ thông tin cá nhân trần trụi nào trên chuỗi
===============================================================*/
exports.verifyIdentity = async (req, res) => {
  try {
    const { idNumber } = req.params;
    const identity = await Identity.findOne({ where: { idNumber } });

    if (!identity) {
      return res.status(404).json({ message: 'Không tìm thấy hồ sơ để duyệt.' });
    }

    // Đảm bảo có Commitment Hash và IPFS CID
    let commitmentHash = identity.commitmentHash;
    let secretSalt = identity.secretSalt;
    if (!commitmentHash || !secretSalt) {
      secretSalt = privacy.generateSalt();
      commitmentHash = privacy.computeCommitmentHash(idNumber, secretSalt);
    }

    let ipfsCid = identity.ipfsCid || 'QmDefaultIdentityEncryptedPayloadCID';
    let erc725Address = identity.erc725Address || (await blockchain.createERC725Identity());

    // Cập nhật CSDL
    await identity.update({
      status: 'VERIFIED',
      commitmentHash,
      secretSalt,
      ipfsCid,
      erc725Address
    });

    // Ký giao dịch chứng thực Attestation lên Blockchain theo chuẩn ERC-725
    const bcResult = await blockchain.attestIdentity(erc725Address, commitmentHash, ipfsCid);

    return res.json({
      message: '✔ Đã xác thực danh tính chuẩn ERC-725 và bảo vệ quyền riêng tư trên Blockchain!',
      identity,
      blockchain: bcResult
    });
  } catch (error) {
    console.error('verifyIdentity error:', error);
    return res.status(500).json({ message: 'Lỗi khi duyệt danh tính.' });
  }
};

/* ============================================================
   6) ADMIN TỪ CHỐI HỒ SƠ
===============================================================*/
exports.rejectIdentity = async (req, res) => {
  try {
    const { idNumber } = req.params;
    const identity = await Identity.findOne({ where: { idNumber } });

    if (!identity) {
      return res.status(404).json({ message: 'Không tìm thấy hồ sơ.' });
    }

    await identity.update({ status: 'REJECTED' });

    return res.json({ message: 'Đã từ chối hồ sơ danh tính.', identity });
  } catch (error) {
    console.error('rejectIdentity error:', error);
    return res.status(500).json({ message: 'Lỗi khi từ chối hồ sơ.' });
  }
};

/* ============================================================
   7) ADMIN THU HỒI CHỨNG THỰC TRÊN BLOCKCHAIN
===============================================================*/
exports.revokeIdentity = async (req, res) => {
  try {
    const { idNumber } = req.params;
    const identity = await Identity.findOne({ where: { idNumber } });

    if (identity) {
      await identity.update({ status: 'REJECTED' });
      await blockchain.revokeIdentity(identity.erc725Address, identity.commitmentHash);
    }

    return res.json({
      message: 'Đã thu hồi chứng thực danh tính trên Blockchain.'
    });
  } catch (error) {
    console.error('revokeIdentity error:', error);
    return res.status(500).json({ message: 'Lỗi khi thu hồi xác thực.' });
  }
};

/* ============================================================
   8) XÁC MINH ẨN DANH (Privacy-Preserving Proof Verification)
   - Kiểm tra xem Commitment Hash có hợp lệ trên Blockchain không
   - Hoàn toàn KHÔNG cần biết số CCCD, ngày sinh hay thông tin cá nhân
===============================================================*/
exports.verifyProof = async (req, res) => {
  try {
    const { commitmentHash } = req.query;

    if (!commitmentHash) {
      return res.status(400).json({ message: 'Vui lòng cung cấp commitmentHash.' });
    }

    // Kiểm tra trực tiếp trên Blockchain qua IdentityIssuer
    const bcResult = await blockchain.verifyProofOnChain(commitmentHash);

    // Kiểm tra thêm trong CSDL nếu Blockchain node đang ở chế độ dev
    const dbRecord = await Identity.findOne({ where: { commitmentHash, status: 'VERIFIED' } });
    const isVerified = bcResult.isVerified || !!dbRecord;

    return res.json({
      commitmentHash,
      isVerified,
      standard: 'ERC-725Y & Zero-Knowledge Commitment'
    });
  } catch (error) {
    console.error('verifyProof error:', error);
    return res.status(500).json({ message: 'Lỗi khi xác minh bằng chứng ẩn danh.' });
  }
};

/* ============================================================
   9) TIỆN ÍCH CHO CÔNG DÂN TỰ TẠO BẰNG CHỨNG ẨN DANH (SSI)
   - Người dùng nhập CCCD + Salt của mình ➔ Sinh Commitment Hash để gửi cho bên thứ ba
===============================================================*/
exports.generateProof = async (req, res) => {
  try {
    const { idNumber, secretSalt } = req.body;

    if (!idNumber || !secretSalt) {
      return res.status(400).json({ message: 'Vui lòng cung cấp idNumber và secretSalt.' });
    }

    const commitmentHash = privacy.computeCommitmentHash(idNumber, secretSalt);
    const bcResult = await blockchain.verifyProofOnChain(commitmentHash);
    const dbRecord = await Identity.findOne({ where: { commitmentHash, status: 'VERIFIED' } });

    return res.json({
      idNumberRedacted: `***-***-${String(idNumber).slice(-4)}`,
      commitmentHash,
      isVerified: bcResult.isVerified || !!dbRecord
    });
  } catch (error) {
    console.error('generateProof error:', error);
    return res.status(500).json({ message: 'Lỗi khi sinh bằng chứng ẩn danh.' });
  }
};
