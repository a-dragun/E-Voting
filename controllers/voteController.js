const { registerTokenOnChain, contract, adminAccount, web3 } = require('../models/blockchain');
const registeredVoters = require('../models/voterRegistry');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const DATA_DIR = path.join(__dirname, '../data');
const HASH_FILE = path.join(DATA_DIR, 'used_voter_hashes.txt');

if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(HASH_FILE)) {
    fs.writeFileSync(HASH_FILE, '');
}

exports.getHome = (req, res) => {
    res.render('index', { candidates: ["Alice", "Bob", "Charlie"] });
};

exports.requestToken = async (req, res) => {
    const { voterID } = req.body;

    if (!registeredVoters.includes(voterID)) {
        return res.status(403).send('Pogreška: Vaš ID nije na popisu birača.');
    }

    const idHash = crypto.createHash('sha256')
                     .update(voterID + process.env.VOTER_SALT)
                     .digest('hex');
    const fileContent = fs.readFileSync(HASH_FILE, 'utf-8');
    const usedHashes = fileContent.split('\n').filter(h => h.trim() !== '');

    if (usedHashes.includes(idHash)) {
        return res.status(403).send('Pogreška: Već ste podigli svoj token za glasovanje.');
    }

    try {
        fs.appendFileSync(HASH_FILE, idHash + '\n');

        const secretToken = await registerTokenOnChain();
        res.json({ secretToken });
    } catch (err) {
        console.error(err);
        res.status(500).send('Greška pri komunikaciji s blockchainom.');
    }
};
exports.castVote = async (req, res) => {
    const { secretToken, candidate } = req.body;

    try {
        const tokenHash = web3.utils.soliditySha3(secretToken);
        const receipt = await contract.methods
            .vote(candidate, tokenHash)
            .send({
                from: adminAccount.address,
                gas: 300000
            });
        res.json({
            success: true,
            txHash: receipt.transactionHash,
            message: 'Hvala na glasanju! Vaš glas je anonimno zapisan.'
        });
    } catch (err) {
        console.error(err);
        res.status(400).json({
            success: false,
            message: 'Greška: Token je možda već iskorišten ili je nevažeći.'
        });
    }
};