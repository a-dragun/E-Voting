const { web3, contract, adminAccount } = require('./models/blockchain');

async function openVoting() {
    try {
        await contract.methods.setVotingActive(true).send({
            from: adminAccount.address,
            gas: 100000
        });
        console.log("✅ Glasanje je sada otvoreno!");
    } catch (err) {
        console.error("Greška pri otvaranju glasanja:", err);
    }
}

openVoting();
