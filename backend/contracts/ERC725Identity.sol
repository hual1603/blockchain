// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./IERC725Y.sol";

/**
 * @title ERC725Identity
 * @dev Hợp đồng danh tính chuẩn ERC-725Y do người dùng tự chủ (Self-Sovereign Identity - SSI)
 */
contract ERC725Identity is IERC725Y {
    address public owner; // Chủ sở hữu hợp đồng danh tính (Công dân)

    // Key-Value Store theo chuẩn ERC-725Y
    mapping(bytes32 => bytes) private _store;

    // Các key chuẩn ERC-725Y định danh
    bytes32 public constant KEY_IPFS_ENCRYPTED_CID = keccak256("IPFS_ENCRYPTED_CID");
    bytes32 public constant KEY_COMMITMENT_HASH    = keccak256("COMMITMENT_HASH");
    bytes32 public constant KEY_CLAIM_STATUS       = keccak256("CLAIM_STATUS");
    bytes32 public constant KEY_ISSUER_ADDRESS     = keccak256("ISSUER_ADDRESS");

    modifier onlyOwner() {
        require(msg.sender == owner, "Chi chu so huu moi co quyen thay doi");
        _;
    }

    constructor(address _owner) {
        owner = _owner;
    }

    /**
     * @dev Đọc dữ liệu từ ERC-725 Store
     */
    function getData(bytes32 dataKey) external view override returns (bytes memory) {
        return _store[dataKey];
    }

    /**
     * @dev Người dùng tự cập nhật dữ liệu của mình (SSI)
     */
    function setData(bytes32 dataKey, bytes memory dataValue) external override onlyOwner {
        _store[dataKey] = dataValue;
        emit DataChanged(dataKey, dataValue);
    }

    /**
     * @dev Cơ quan thẩm quyền (hoặc Owner) cập nhật Claim xác thực ẩn danh
     */
    function setClaimData(bytes32 dataKey, bytes memory dataValue, address issuer) external {
        require(msg.sender == owner || msg.sender == issuer, "Khong co quyen ghi nhan Claim");
        _store[dataKey] = dataValue;
        emit DataChanged(dataKey, dataValue);
    }

    /**
     * @dev Chuyển quyền sở hữu hợp đồng định danh
     */
    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "Dia chi moi khong hop le");
        owner = newOwner;
    }
}
