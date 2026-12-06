// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract FarmTrace {
    address public owner;

    // Mapping from batchId to batch data hash
    mapping(string => string) private batchHashes;
    // Mapping from batchId to transaction hash or metadata
    mapping(string => string) private batchMetadata;

    event BatchRecorded(string indexed batchId, string dataHash, address indexed recorder);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function recordBatch(string memory batchId, string memory dataHash) public {
        batchHashes[batchId] = dataHash;
        emit BatchRecorded(batchId, dataHash, msg.sender);
    }

    function getBatchHash(string memory batchId) public view returns (string memory) {
        return batchHashes[batchId];
    }
}
