const { web3, contract } = require('./models/blockchain');

async function showResults() {
    try {
        const candidates = await contract.methods.getCandidates().call();
        console.log("=== REZULTATI GLASOVANJA ===");
        for (const candidate of candidates) {
            const votes = await contract.methods.getVotes(candidate).call();
            console.log(`${candidate}: ${votes} glasova`);
        }
    } catch (err) {
        console.error("Greška pri dohvaćanju rezultata:", err);
    }
}

showResults();
