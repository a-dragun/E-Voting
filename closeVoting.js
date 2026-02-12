const { web3, contract, adminAccount } = require('./models/blockchain');

async function closeVoting() {
    try {
        await contract.methods.setVotingActive(false).send({
            from: adminAccount.address,
            gas: 100000
        });
        console.log("✅ Glasanje je sada zatvoreno!");
    } catch (err) {
        console.error("Greška pri zatvaranju glasanja:", err);
    }
}

closeVoting();
