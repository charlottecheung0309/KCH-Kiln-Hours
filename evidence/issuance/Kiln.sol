// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import "@openzeppelin/contracts@5.2.0/token/ERC20/ERC20.sol";

contract Kiln is ERC20 {

    address public immutable manager;

    // 100 kiln hours expressed in tenths
    uint public constant capacity = 1000;

    uint public consumed;

    mapping(bytes32 => bool) public used;
    mapping(bytes32 => bool) public approved;

    event Approved(
        bytes32 indexed request,
        bytes32 intent
    );

    event Issued(
        bytes32 indexed request,
        address recipient,
        uint units
    );

    event Booked(
        bytes32 indexed booking,
        address holder,
        uint units
    );

    constructor()
        ERC20("Kiln Cooperative Hours", "KCH")
    {
        manager = msg.sender;
    }

    function decimals()
        public pure override returns (uint8)
    {
        return 1;
    }

    // Validate issuance requests
    function check(
        bytes32 request,
        address recipient,
        uint units,
        uint dated,
        bytes32 evidence
    ) public view returns (bytes32) {

        require(
            request != 0 && !used[request],
            "request"
        );

        require(
            recipient == manager,
            "recipient"
        );

        require(
            units > 0 && units <= 800,
            "mandate"
        );

        require(
            evidence != 0 &&
            dated <= block.timestamp &&
            block.timestamp - dated <= 86400,
            "date"
        );

        require(
            totalSupply() + consumed + units <= capacity,
            "capacity"
        );

        return keccak256(
            abi.encode(
                block.chainid,
                address(this),
                this.issue.selector,
                request,
                recipient,
                units,
                dated,
                evidence
            )
        );
    }

    // Human approval before issuance
    function approveIssue(
        bytes32 request,
        address recipient,
        uint units,
        uint dated,
        bytes32 evidence
    ) external {

        require(msg.sender == manager, "manager");

        bytes32 intent = check(
            request,
            recipient,
            units,
            dated,
            evidence
        );

        approved[intent] = true;

        emit Approved(request, intent);
    }

    // Issue approved tokens
    function issue(
        bytes32 request,
        address recipient,
        uint units,
        uint dated,
        bytes32 evidence
    ) external {

        bytes32 intent = check(
            request,
            recipient,
            units,
            dated,
            evidence
        );

        require(approved[intent], "approval");

        delete approved[intent];

        used[request] = true;

        _mint(recipient, units);

        emit Issued(request, recipient, units);
    }

    // Redeem tokens for kiln usage
    function book(
        bytes32 booking,
        uint units
    ) external {

        require(
            booking != 0 &&
            !used[booking] &&
            units > 0,
            "booking"
        );

        used[booking] = true;

        consumed += units;

        _burn(msg.sender, units);

        emit Booked(booking, msg.sender, units);
    }
}