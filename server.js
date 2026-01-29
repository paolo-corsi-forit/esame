const express = require('express');
const session = require('cookie-session')
const http = require('http');
const app = express();
const { Server } = require("socket.io");

const db = require('./config/db');

const linkRoutes = require('./routes/linkRoutes');
const apiRoutes = require('./routes/apiRoutes');
const authRoutes = require('./routes/authRoutes');

const port = process.env.PORT || 3000;

const server = http.createServer(app);
const io = new Server(server);
app.set('trust proxy', 1);
app.use((req, res, next) => {
    req.io = io;
    next();
});



io.on('connection', (socket) => {
    console.log('user connected');

    if (socket.request.session && socket.request.session?.userId) {
        socket.join(socket.request.session.userId.toString());
        console.log(`SocketId ${socket.id} joined to room(and userId): ${socket.request.session?.userId}`);
    }


    socket.on('disconnect', () => {
        console.log('User DISCONNECTED')
    })
})

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.set('view engine', 'ejs');
app.set('views', __dirname + '/view');

app.use(express.static(__dirname + '/public'))


/**
 * SESSION MANAGEMENT
*/
const cookieMiddleware = session({
    secret: '4247131c-4d3f-48d5-96d7-e892cf6b20ee',
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 24 * 60 * 60 * 1000
})
app.use(cookieMiddleware);
io.use((socket, next) => {

    cookieMiddleware(socket.request, {}, next)

});

app.use((req, res, next) => {
    res.locals.error = req.session.error || null;
    delete req.session.error;

    res.locals.success = req.session.success || null;
    delete req.session.success;

    res.locals.successDelete = req.session.successDelete || null;
    delete req.session.successDelete;

    res.locals.welcomeApiKey = req.session.welcomeApiKey || null;
    delete req.session.welcomeApiKey;

    next();
});
//LOGIN/REGISTER ROUTES
app.use('/', authRoutes);

//API ROUTES
app.use('/api', apiRoutes);

//DASHBOARD/LINKS ROUTES
app.use('/', linkRoutes);



db.initDb().then(() => {
    server.listen(port, () => {
        console.log(`server is running on mini.me:${port}`);
    })
}).catch(err => {
    console.warn("Error inizialiting database: ", err);
    process.exit(1);
})

process.on('SIGINT', async () => {
    console.log("SIGINT Received, db closing...");
    if (db) {
        await db.closeDb();
        console.log('Connection to database closed');

        process.exit(0);
    }
});