/* 
start - LEARNT AND ADOPTED THE CODE THAT I HAVE LEARNT FROM 
THE LAB: 17_inserting_data_to_database & 18_database_search 
reference: https://github.com/kheehing/DNW-Github/blob/main/index.js
*/
const express = require('express');
const expressSession = require('express-session');
const bodyParser = require('body-parser');
const path = require('path'); //to handle file paths
const db = require('./database');

//routes for organiser and attendee
const organiserRoutes = require('./routes/organiserRoutes');
const attendeeRoutes = require('./routes/attendeeRoutes');
const application = express(); //express app

// the middleware to parse form data from POST requests
application.use(bodyParser.urlencoded({ extended: true }));

//ejs to be the templating engine
application.set('view engine', 'ejs');
application.set('views', path.join(__dirname, 'views'));
application.use(express.static(path.join(__dirname, 'public')));

//login & logout persistance using session configuration
application.use(expressSession({
    secret: 'your-secret-key',
    resave: false,
    saveUninitialized: true
}));

// routes to be used
application.use('/organiser', organiserRoutes);
application.use('/attendee', attendeeRoutes);

// layout to be landing page
application.get('/', (requestFromBrowser, responseFromBrowser) => {
    responseFromBrowser.render('layout');
});

application.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});
/* end */