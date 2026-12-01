// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./ERC725Identity.sol";

/**
 * @title IdentityIssuer
 * @dev Hợp đồng của Cơ quan thẩm quyền để cấp chứng thực (Attestation) và xác minh ẩn danh
 */
contract IdentityIssuer {
    address public authority;

    // Lưu danh sách cam kết ẩn danh: CommitmentHash => Đã được xác thực hợp lệ hay chưa
    // CommitmentHash = keccak256(abi.encodePacked(idNumber, salt))
    mapping(bytes32 => bool) public verifiedCommitments;

    event IdentityAttested(address indexed identityContract, bytes32 indexed commitmentHash, uint256 timestamp);
    event IdentityRevoked(bytes32 indexed commitmentHash, uint256 timestamp);

    modifier onlyAuthority() {
        require(msg.sender == authority, "Chi co quan tham quyen moi co quyen");
        _;
    }

    constructor() {
        authority = msg.sender;
    }

    /**
     * @dev Xác thực hồ sơ: Ký duyệt mã băm cam kết lên Blockchain và lưu vào hợp đồng ERC-725 của công dân
     * Hoàn toàn KHÔNG lưu bất kỳ thông tin cá nhân trần trụi nào trên chuỗi.
     */
    function attestIdentity(
        address _identityContract,
        bytes32 _commitmentHash,
        string calldata _ipfsCid
    ) external onlyAuthority {
        require(_commitmentHash != bytes32(0), "Commitment Hash khong hop le");
        require(_identityContract != address(0), "Dia chi ERC725 khong hop le");

        verifiedCommitments[_commitmentHash] = true;

        // Cập nhật Key-Value vào hợp đồng ERC-725Y của công dân
        ERC725Identity userIdentity = ERC725Identity(_identityContract);
        userIdentity.setClaimData(userIdentity.KEY_COMMITMENT_HASH(), abi.encode(_commitmentHash), authority);
        userIdentity.setClaimData(userIdentity.KEY_IPFS_ENCRYPTED_CID(), bytes(_ipfsCid), authority);
        userIdentity.setClaimData(userIdentity.KEY_CLAIM_STATUS(), abi.encode("VERIFIED"), authority);
        userIdentity.setClaimData(userIdentity.KEY_ISSUER_ADDRESS(), abi.encode(authority), authority);

        emit IdentityAttested(_identityContract, _commitmentHash, block.timestamp);
    }

    /**
     * @dev Thu hồi chứng thực khi có sai phạm
     */
    function revokeIdentity(address _identityContract, bytes32 _commitmentHash) external onlyAuthority {
        verifiedCommitments[_commitmentHash] = false;

        if (_identityContract != address(0)) {
            ERC725Identity userIdentity = ERC725Identity(_identityContract);
            userIdentity.setClaimData(userIdentity.KEY_CLAIM_STATUS(), abi.encode("REVOKED"), authority);
        }

        emit IdentityRevoked(_commitmentHash, block.timestamp);
    }

    /**
     * @dev XÁC MINH ẨN DANH (Privacy-Preserving Verification):
     * Bên thứ ba (Ngân hàng, Cơ quan, v.v.) chỉ cần gửi Commitment Hash để kiểm tra.
     * Trả về true nếu đã được chứng thực mà KHÔNG CẦN BIẾT số CCCD hay thông tin cá nhân thật.
     */
    function verifyProof(bytes32 _commitmentHash) external view returns (bool) {
        return verifiedCommitments[_commitmentHash];
    }
}
