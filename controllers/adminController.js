const { contract, adminAccount } = require('../models/blockchain');
const registeredVoters = require('../models/voterRegistry');

exports.getLogin = (req, res) => {
    res.render('admin/login', { error: null });
};

exports.postLogin = (req, res) => {
    const { username, password } = req.body;
    
    if (username === process.env.ADMIN_USERNAME && password === process.env.ADMIN_PASSWORD) {
        req.session.isAdmin = true; 
        req.session.save((err) => {
            if (err) {
                console.error("Session save error:", err);
                return res.render('admin/login', { error: 'Greška servera' });
            }
            res.redirect('/admin/dashboard');
        });
    } else {
        res.render('admin/login', { error: 'Pogrešni podaci!' });
    }
};

exports.getDashboard = async (req, res) => {
    try {
        const candidates = await contract.methods.getCandidates().call();
        const isActive = await contract.methods.votingActive().call();

        let results = [];
        let totalVotes = 0;

        for (const candidate of candidates) {
            const votes = Number(await contract.methods.getVotes(candidate).call());
            results.push({ name: candidate, votes });
            totalVotes += votes;
        }
        results.sort((a, b) => b.votes - a.votes);

        const totalRegistered = registeredVoters.length;
        const turnout = totalRegistered > 0 ? ((totalVotes / totalRegistered) * 100).toFixed(2) : 0;
        let percentages = [];
        let winner = null;

        if (!isActive && totalVotes > 0) {
            percentages = results.map(c => ({
                name: c.name,
                votes: c.votes,
                percentage: totalVotes > 0 ? ((c.votes / totalVotes) * 100).toFixed(1) : 0
            }));
            if(!(results[0].votes == results[1].votes)) {
                winner = {
                name: results[0].name,
                votes: results[0].votes,
                percentage: ((results[0].votes / totalVotes) * 100).toFixed(1)
            };
            }
        }

        res.render('admin/dashboard', {
            results,
            isActive,
            totalVotes,
            totalRegistered,
            turnout,
            percentages,
            winner,
            showResults: !isActive && totalVotes > 0
        });

    } catch (err) {
        console.error(err);
        res.status(500).send("Greška pri učitavanju podataka.");
    }
};

exports.toggleVoting = async (req, res) => {
    const { active } = req.body;
    const status = active === 'true';
    
    try {
        await contract.methods.setVotingActive(status).send({
            from: adminAccount.address,
            gas: 1000000
        });
        res.redirect('/admin/dashboard');
    } catch (err) {
        console.error(err);
        res.status(500).send("Greška pri promjeni statusa glasanja.");
    }
};

exports.logout = (req, res) => {
    req.session.destroy();
    res.redirect('/admin/login');
};