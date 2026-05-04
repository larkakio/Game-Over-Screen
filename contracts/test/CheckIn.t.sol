// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {CheckIn} from "../src/CheckIn.sol";

contract CheckInTest is Test {
    CheckIn public c;
    address public alice = address(0xA11CE);

    function setUp() public {
        c = new CheckIn();
    }

    function test_CheckIn_FirstTime() public {
        vm.prank(alice);
        c.checkIn();
        assertEq(c.streak(alice), 1);
        assertGt(c.lastCheckAt(alice), 0);
    }

    function test_CheckIn_RevertValue() public {
        vm.expectRevert(CheckIn.ValueNotZero.selector);
        c.checkIn{value: 1 wei}();
    }

    function test_CheckIn_RevertSameDay() public {
        vm.prank(alice);
        c.checkIn();
        vm.prank(alice);
        vm.expectRevert(CheckIn.AlreadyCheckedIn.selector);
        c.checkIn();
    }

    function test_CheckIn_NextDay_IncrementsStreak() public {
        vm.prank(alice);
        c.checkIn();
        uint256 currentDay = block.timestamp / 1 days;
        vm.warp((currentDay + 1) * 1 days);
        vm.prank(alice);
        c.checkIn();
        assertEq(c.streak(alice), 2);
    }

    function test_CheckIn_SkipDay_ResetsStreak() public {
        vm.prank(alice);
        c.checkIn();
        uint256 currentDay = block.timestamp / 1 days;
        vm.warp((currentDay + 2) * 1 days);
        vm.prank(alice);
        c.checkIn();
        assertEq(c.streak(alice), 1);
    }
}
