// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Daily check-in on Base. No fee — user pays only L2 gas.
contract CheckIn {
    error AlreadyCheckedIn();
    error ValueNotZero();

    /// @dev Last block timestamp when the user checked in (0 = never).
    mapping(address user => uint256 lastTs) public lastCheckAt;
    mapping(address user => uint256 streakCount) public streak;

    event CheckedIn(address indexed user, uint256 day, uint256 streakCount);

    /// @notice One successful call per UTC-aligned day bucket (`timestamp / 1 days`).
    function checkIn() external payable {
        if (msg.value != 0) revert ValueNotZero();

        uint256 nowTs = block.timestamp;
        uint256 currentDay = nowTs / 1 days;
        uint256 lastTs = lastCheckAt[msg.sender];

        if (lastTs != 0 && (lastTs / 1 days) == currentDay) {
            revert AlreadyCheckedIn();
        }

        uint256 newStreak;
        if (lastTs == 0) {
            newStreak = 1;
        } else {
            uint256 lastDay = lastTs / 1 days;
            if (lastDay == currentDay - 1) {
                newStreak = streak[msg.sender] + 1;
            } else {
                newStreak = 1;
            }
        }

        lastCheckAt[msg.sender] = nowTs;
        streak[msg.sender] = newStreak;

        emit CheckedIn(msg.sender, currentDay, newStreak);
    }
}
