const Web3 = require('web3');
const fs = require('fs');
const crypto = require('crypto');
const dotenv = require('dotenv');
dotenv.config();

const web3 = new Web3(process.env.INFURA_URL);
const abi = JSON.parse(fs.readFileSync('./EVotingABI.json', 'utf8'));
const contract = new web3.eth.Contract(abi, process.env.CONTRACT_ADDRESS);
const adminAccount = web3.eth.accounts.privateKeyToAccount(process.env.ADMIN_PRIVATE_KEY);
web3.eth.accounts.wallet.add(adminAccount);
async function registerTokenOnChain() {
    const secretToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = web3.utils.soliditySha3(secretToken);

    await contract.methods.addToken(tokenHash).send({
        from: adminAccount.address,
        gas: 300000
    });

    return secretToken; 
}

module.exports = { web3, contract, adminAccount, registerTokenOnChain };