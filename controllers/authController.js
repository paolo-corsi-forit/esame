const User = require('../models/User');

const registerPage = (req, res) => {
    res.render('register');
}

const loginPage = (req, res) => {
    res.render('login');
}

const login = async (req, res) => {
    try {

        const { username, password } = req.body;
        const { user, match } = await User.authenticate(username, password);

        if (!user || !match) {
            req.session.error = `Username or Password incorrect!`;
            return res.redirect('login')
        }


        req.session.userId = user.id;
        res.redirect('/dashboard');


    } catch (err) {
        console.error("Error during login; ", err);
req.session.error = `Error during login: ${err}`;
        res.redirect('login')
    }
}

const register = async (req, res) => {
    try {

        const { username, password } = req.body;
        let errMessage = null;
        if (username.trim().length < 3 || password.trim().length < 3) {
            errMessage = "Username or Password are not long enough.";
        }

        const userExistence = await User.getByUsername(username);
        if (userExistence) {
            errMessage = "Username already exists.";
        }
        if (errMessage) {
            req.session.error = errMessage;
            res.redirect('register')
        } else {
            const user = await User.create(username, password);
            req.session.welcomeApiKey = user.apiKey
            req.session.userId = user.lastID;
            res.redirect('dashboard');
        }
    } catch (err) {
        console.error("Error during registration: ", err);
        req.session.error = `Error during registration: ${err}`;
        res.redirect('register');
    }
}

const logout = (req, res) => {
    req.session = null
    res.redirect('/login');
}

module.exports = { registerPage, loginPage, login, register, logout }