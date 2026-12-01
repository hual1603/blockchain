// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title IdentityVerification
 * @dev Hợp đồng thông minh xác minh danh tính công dân trên Blockchain
 */
contract IdentityVerification {
    address public admin;

    // Lưu trạng thái xác thực: Hash(loại giấy tờ + số giấy tờ) => bool
    mapping(bytes32 => bool) public isVerified;

    event DocumentVerified(string docType, string docNumber, uint256 timestamp);
    event DocumentRevoked(string docType, string docNumber, uint256 timestamp);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Chi admin moi co quyen");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    /**
     * @dev Xác thực giấy tờ (CCCD, BHYT, GPLX, ...)
     */
    function verify(string calldata docType, string calldata docNumber) external onlyAdmin {
        bytes32 docKey = keccak256(abi.encodePacked(docType, docNumber));
        isVerified[docKey] = true;
        emit DocumentVerified(docType, docNumber, block.timestamp);
    }

    /**
     * @dev Hủy xác thực giấy tờ
     */
    function revoke(string calldata docType, string calldata docNumber) external onlyAdmin {
        bytes32 docKey = keccak256(abi.encodePacked(docType, docNumber));
        isVerified[docKey] = false;
        emit DocumentRevoked(docType, docNumber, block.timestamp);
    }

    /**
     * @dev Kiểm tra trạng thái xác thực của giấy tờ
     */
    function check(string calldata docType, string calldata docNumber) external view returns (bool) {
        bytes32 docKey = keccak256(abi.encodePacked(docType, docNumber));
        return isVerified[docKey];
    }

    /**
     * @dev Tiện ích: Kiểm tra nhanh số CCCD
     */
    function checkCCCD(string calldata idNumber) external view returns (bool) {
        bytes32 docKey = keccak256(abi.encodePacked("CCCD", idNumber));
        return isVerified[docKey];
    }
}
