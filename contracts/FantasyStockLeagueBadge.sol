// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title FantasyStockLeagueBadge
/// @notice Anchors Fantasy Stock League draft-lock hashes and weekly winner
/// badges on Base Sepolia (testnet). Points-only game: no funds, no prizes,
/// no token. This contract is NOT deployed yet — deployment needs a funded
/// Base Sepolia wallet (testnet ETH from a faucet) owned by the project.
/// After deployment, put the address in NEXT_PUBLIC_BADGE_CONTRACT and the
/// app's claim UI can call anchorDraft / awardWinnerBadge.
contract FantasyStockLeagueBadge {
    struct DraftAnchor {
        bytes32 lockHash;
        uint256 week;
        uint256 anchoredAt;
    }

    struct WinnerBadge {
        uint256 week;
        uint256 points;
        uint256 awardedAt;
        bool exists;
    }

    address public immutable owner;
    mapping(address => mapping(uint256 => DraftAnchor)) public draftAnchors;
    mapping(address => mapping(uint256 => WinnerBadge)) public winnerBadges;

    event DraftAnchored(address indexed manager, uint256 indexed week, bytes32 lockHash);
    event WinnerBadgeAwarded(address indexed manager, uint256 indexed week, uint256 points);

    constructor() {
        owner = msg.sender;
    }

    /// @notice Anchor your own SHA-256 draft-lock hash for a week.
    /// One anchor per manager per week — picks cannot be changed after.
    function anchorDraft(uint256 week, bytes32 lockHash) external {
        require(lockHash != bytes32(0), "empty hash");
        require(draftAnchors[msg.sender][week].anchoredAt == 0, "already anchored");
        draftAnchors[msg.sender][week] = DraftAnchor(lockHash, week, block.timestamp);
        emit DraftAnchored(msg.sender, week, lockHash);
    }

    /// @notice Owner awards the weekly winner badge after standings settle.
    function awardWinnerBadge(address manager, uint256 week, uint256 points) external {
        require(msg.sender == owner, "only owner");
        require(!winnerBadges[manager][week].exists, "badge exists");
        winnerBadges[manager][week] = WinnerBadge(week, points, block.timestamp, true);
        emit WinnerBadgeAwarded(manager, week, points);
    }
}
