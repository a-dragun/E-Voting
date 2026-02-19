// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract EVoting {

    address public admin;
    bool public votingActive = false;
    string[] public candidates;

    struct VoteToken {
        bool valid;
        bool used;
    }

    mapping(bytes32 => VoteToken) public voteTokens;
    mapping(string => uint256) public votes;

    event VoteCast(string candidate);
    event TokenAdded(bytes32 token);

    constructor() {
        admin = msg.sender;
        candidates.push("Alice");
        candidates.push("Bob");
        candidates.push("Charlie");
    }

    modifier onlyAdmin() {
        require(msg.sender == admin, "Samo admin moze izvrsiti ovu akciju");
        _;
    }

    function addToken(bytes32 tokenHash) public onlyAdmin {
        voteTokens[tokenHash] = VoteToken(true, false);
        emit TokenAdded(tokenHash);
    }

    function setVotingActive(bool status) public onlyAdmin {
        votingActive = status;
    }

    function vote(string memory candidate, bytes32 tokenHash) public {
        require(votingActive, "Glasovanje nije aktivno");
        require(voteTokens[tokenHash].valid, "Neispravan token");
        require(!voteTokens[tokenHash].used, "Token je vec iskoristen");

        bool validCandidate = false;

        for (uint i = 0; i < candidates.length; i++) {
            if (
                keccak256(bytes(candidates[i])) ==
                keccak256(bytes(candidate))
            ) {
                validCandidate = true;
                break;
            }
        }

        require(validCandidate, "Nepostojeci kandidat");

        votes[candidate] += 1;
        voteTokens[tokenHash].used = true;

        emit VoteCast(candidate);
    }

    function getCandidates() public view returns (string[] memory) {
        return candidates;
    }

    function getVotes(string memory candidate) public view returns (uint256) {
        return votes[candidate];
    }
}