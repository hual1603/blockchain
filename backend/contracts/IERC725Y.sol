// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title IERC725Y
 * @dev Giao diện chuẩn ERC-725Y: Lưu trữ dữ liệu dạng Key-Value cho định danh phi tập trung
 */
interface IERC725Y {
    event DataChanged(bytes32 indexed dataKey, bytes dataValue);

    function getData(bytes32 dataKey) external view returns (bytes memory dataValue);
    function setData(bytes32 dataKey, bytes memory dataValue) external;
}
