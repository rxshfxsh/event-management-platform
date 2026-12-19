const expressApplication = require('express');
const bcrypt = require('bcrypt');
const db = require('../database');
const organiserRouter = expressApplication.Router();

/*  REFERENCES MADE FOR EXTENSION:  https://github.com/kheehing/DNW-Github/blob/main/index.js 

    https://www.npmjs.com/package/bcrypt
    
    https://www.freecodecamp.org/news/how-to-hash-passwords-with-bcrypt-in-nodejs/
*/
//=======================EXTENSION===================================

/* checkOrganiser is a middleware function that is used to protect the organiser routes. This is done by checking if the organiser has logged in. requestFromBrowser.session.isLoggedIn checks that the organiser has logged in and requestFromBrowser.session.organiserId checks that the user who has logged is indeed the organiser. However, if any of these fails, then the user will be redirected to the organiser login page. If not, next() will be called by the middleware to pass the control to the next route handler. */
function checkOrganiser(requestFromBrowser, responseFromBrowser, next) {
    if (!requestFromBrowser.session.isLoggedIn || !requestFromBrowser.session.organiserId) {
        return responseFromBrowser.redirect('/organiser/login');
    }
    next();
}

//the route here will GET /organiser/register and then it will render the organiser registration form
organiserRouter.get('/register', (requestFromBrowser, responseFromBrowser) => {

    //the registeration form gets displayed to the new organiser who wants to register
    responseFromBrowser.render('organiserRegister');
});

//this route here will POST /organiser/register and then handle the registration of the organiser and set up all the defult settings
organiserRouter.post('/register', async (requestFromBrowser, responseFromBrowser) => {
    const { username, password } = requestFromBrowser.body;

    try {
        //first, to store the organiser's password securely, bcrypt will be used to hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        //then, the organiser's username and password will be inserted into the database
        db.run("INSERT INTO organisers (username, password) VALUES (?, ?)", [username, hashedPassword], function (err) {
            if (err) {
                console.error("Error inserting organiser:", err);
                return responseFromBrowser.render('errorPage', { message: 'Registration failed. Try a different username.' });
            }

            //here, we are getting the organiser's id that has just been inserted
            const organiserId = this.lastID;

            // then, here we are creating the default organiser settings linking to the new organiser
            db.run(
                "INSERT INTO organiser_settings (organiser_id, studio_name, organiser_name) VALUES (?, ?, ?)",
                [organiserId, 'My Studio', username],
                (err) => {
                    if (err) {
                        console.error("Failed to create default settings:", err);
                        return responseFromBrowser.render('errorPage', { message: 'Error creating default settings' });
                    }

                    //after everything has been successful, the new organiser will redirected to the login page to login from there
                    responseFromBrowser.redirect('/organiser/login');
                }
            );
        });
    } catch (error) {
        //in the case of any errors, we catch those errors and show the error page
        responseFromBrowser.render('errorPage', { message: 'Something went wrong during registration.' });
    }
});

//// the route here will GET /organiser/login and then it will display the organiser login page
organiserRouter.get('/login', (requestFromBrowser, responseFromBrowser) => {
    //the organiser login page gets rendered
    responseFromBrowser.render('organiserLogin');
});

//this route here will POST /organiser/login so that the organiser's login details can be authenticated
organiserRouter.post('/login', (requestFromBrowser, responseFromBrowser) => {
    const { username, password } = requestFromBrowser.body;

    //first, the organiser's details from the database will be retrieved here using username provided
    db.get("SELECT * FROM organisers WHERE username = ?", [username], async (err, organiser) => {

        //if the organiser cannot be found or if there are other database errors, then it will throw an error
        if (err || !organiser) {
            return responseFromBrowser.render('errorPage', { message: 'Invalid username or password' });
        }

        //then, the password that has been entered will be compared with the hashed password in the database using bcrypt.compare()
        const matchingPassword = await bcrypt.compare(password, organiser.password);
        
        //if the password does not match the hashed password, then an error will be returned
        if (!matchingPassword) {
            return responseFromBrowser.render('errorPage', { message: 'Invalid username or password' });
        }

        //if the password does match the hashed password then there will be a session created for the organiser that has logged in
        requestFromBrowser.session.isLoggedIn = true; //this is used to check the login status
        requestFromBrowser.session.organiserId = organiser.id; //organiser id is used to track the identity of the organiser
        responseFromBrowser.redirect('/organiser/home'); //then, the organiser who has succesfully logged in will be redirected to the organiser home page.
    });
});
//==========END OF EXTENSION===================================

//start of my code with some reference to: https://github.com/kheehing/DNW-Github/blob/main/routes/author.js
//this route here will GET /organiser/home and then display the organiser home page with the published and draft events
organiserRouter.get('/home', checkOrganiser, (requestFromBrowser, responseFromBrowser) => {
    const organiserId = requestFromBrowser.session.organiserId;

    //first, we get the organiser's studio and personal name from the settings
    db.get("SELECT studio_name, organiser_name FROM organiser_settings WHERE organiser_id = ?", [organiserId], (err, settings) => {
        if (err || !settings) {
            return responseFromBrowser.render('errorPage', { message: 'Error loading organiser settings' });
        }

        //then, we get all the published events that was created by the organiser
        db.all("SELECT * FROM events WHERE status = 'published' AND organiser_id = ?", [organiserId], (err, publishedEvents) => {
            if (err) {
                return responseFromBrowser.render('errorPage', { message: 'Error fetching published events' });
            }

            //then, here we are getting all the draft events that the organiser has created
            db.all("SELECT * FROM events WHERE status = 'draft' AND organiser_id = ?", [organiserId], (err, draftEvents) => {
                if (err) {
                    return responseFromBrowser.render('errorPage', { message: 'Error fetching draft events' });
                }

                //finally, we get all information such as the organiser's studio and personal name from the settings, published and draft events by the organiser and then render the organiser home page with all these information
                responseFromBrowser.render('organiserHome', {
                    studioName: settings.studio_name,
                    organiserName: settings.organiser_name,
                    publishedEvents,
                    draftEvents
                });
            });
        });
    });
});

//this route here will GET /organiser/settings and then display the organiser's current studio and profile settings
organiserRouter.get('/settings', checkOrganiser, (requestFromBrowser, responseFromBrowser) => {

    //here, we are querying the organiser's organiser_settings table
    db.get("SELECT * FROM organiser_settings WHERE organiser_id = ?", [requestFromBrowser.session.organiserId], (err, row) => {
        if (err || !row) {
            return responseFromBrowser.render('errorPage', { message: 'Unable to fetch settings' });
        }
        //this is the settings object that we are going to pass to the view
        const settings = {
            studioName: row.studio_name,
            organiserName: row.organiser_name
        };

        //then, we will render the organiserSettings.ejs page with the current settings
        responseFromBrowser.render('organiserSettings', { settings });
    });
});

//this route here will POST /organiser/settings and then update the organiser's studio and profile settings
organiserRouter.post('/settings', checkOrganiser, (requestFromBrowser, responseFromBrowser) => {
    const { studioName, organiserName } = requestFromBrowser.body;

    //here, we are updating the organiser_settings table with the new values
    db.run(
        "UPDATE organiser_settings SET studio_name = ?, organiser_name = ? WHERE organiser_id = ?",
        [studioName, organiserName, requestFromBrowser.session.organiserId],
        (err) => {
            if (err) {
                return responseFromBrowser.render('errorPage', { message: 'Error updating settings' });
            }
            //after updating the organiser_settings table, the organiser gets redirected to their home page with the newly updated details
            responseFromBrowser.redirect('/organiser/home');
        }
    );
});

//this route here will GET /organiser/create and then render an empty form for organisers to create a new event
organiserRouter.get('/create', checkOrganiser, (requestFromBrowser, responseFromBrowser) => {

    //null is being passed here so that the createEvent.ejs forn is empty
    responseFromBrowser.render('createEvent', { event: null });
});

//this route here will POST /organiser/create and then handle the logic for creating of an event and then storing it in the database
organiserRouter.post('/create', checkOrganiser, (requestFromBrowser, responseFromBrowser) => {
    const {
        title, description, capacity, event_date, status,
        full_price_quantity, full_price_amount,
        concession_quantity, concession_amount
    } = requestFromBrowser.body;

    //here, the new event will be inserted into the database with the organiser ID and the timestamp as to when the event was created
    db.run(
        `INSERT INTO events (
            title, description, capacity, event_date, status, organiser_id, last_modified,
            full_price_quantity, full_price_amount, concession_quantity, concession_amount
        ) VALUES (?, ?, ?, ?, ?, ?, datetime('now'), ?, ?, ?, ?)`,
        [
            title, description, capacity, event_date, status, requestFromBrowser.session.organiserId,
            full_price_quantity || 0, full_price_amount || 0.0,
            concession_quantity || 0, concession_amount || 0.0
        ],
        function (err) {
            if (err) {
                //if there is any error then they will be redirected to the error page
                return responseFromBrowser.render('errorPage', { message: 'Error creating event' });
            }
            //finally, organiser will directed back to the organiser home page where they can view the new event that they have created
            responseFromBrowser.redirect('/organiser/home');
        }
    );
});

//this route here will GET /organiser/edit/:id and it will load the existing event data into the edit form
organiserRouter.get('/edit/:id', checkOrganiser, (requestFromBrowser, responseFromBrowser) => {
    db.get("SELECT * FROM events WHERE id = ? AND organiser_id = ?", [requestFromBrowser.params.id, requestFromBrowser.session.organiserId], (err, event) => {
        if (err || !event) {
            //the error page will be shown if there is an error or if the event does not belong to the organiser
            return responseFromBrowser.render('errorPage', { message: 'Event not found or access denied' });
        }

        //otherwise, the editEvent form will render with all the details that has already been filled with the current data for the event
        responseFromBrowser.render('editEvent', { event });
    });
});

//this route here will POST /organiser/edit/:id where the updating of the existing event will be handled
organiserRouter.post('/edit/:id', checkOrganiser, (requestFromBrowser, responseFromBrowser) => {
    const {
        title, description, capacity, event_date, status,
        full_price_quantity, full_price_amount,
        concession_quantity, concession_amount
    } = requestFromBrowser.body;

    //the new details will be updated into the database here
    db.run(
        `UPDATE events SET
            title = ?, description = ?, capacity = ?, event_date = ?, status = ?,
            last_modified = datetime('now'),
            full_price_quantity = ?, full_price_amount = ?,
            concession_quantity = ?, concession_amount = ?
        WHERE id = ? AND organiser_id = ?`,
        [
            title, description, capacity, event_date, status,
            full_price_quantity || 0, full_price_amount || 0.0,
            concession_quantity || 0, concession_amount || 0.0,
            requestFromBrowser.params.id, requestFromBrowser.session.organiserId
        ],
        function (err) {
            if (err) {
                //error page will be displayed if there are problems with updating the event
                return responseFromBrowser.render('errorPage', { message: 'Error updating event' });
            }
            
            //otherwise, the organiser will redirected the organiser home page where they can view the updated events
            responseFromBrowser.redirect('/organiser/home');
        }
    );
});

//this route here will POST /organiser/delete/:id and will delete the event created by the organiser
organiserRouter.post('/delete/:id', checkOrganiser, (requestFromBrowser, responseFromBrowser) => {
    db.run("DELETE FROM events WHERE id = ? AND organiser_id = ?", [requestFromBrowser.params.id, requestFromBrowser.session.organiserId], function (err) {
        if (err) {
            //if the event cannot be deleted, then the error page will be displayed
            return responseFromBrowser.render('errorPage', { message: 'Error deleting event' });
        }
        //otherwise, if everything goes well, then the organiser will be redirected to the organiser home page without the event that has been deleted
        responseFromBrowser.redirect('/organiser/home');
    });
});

//this route here will POST /organiser/logout and then end the session then log out the organiser
organiserRouter.post('/logout', (requestFromBrowser, responseFromBrowser) => {
    
    //here, the session of the organiser gets destroyed then the organiser will be redirected to the landing page
    requestFromBrowser.session.destroy(() => {
        responseFromBrowser.redirect('/');
    });
});

//this route here will POST /organiser/publish/:id where the draft event gets published as its status gets updated from draft to published
organiserRouter.post('/publish/:id', checkOrganiser, (requestFromBrowser, responseFromBrowser) => {
    const eventId = requestFromBrowser.params.id;

    //here, the status gets updated from 'draft' to 'published' with the date & time of when it was done
    db.run("UPDATE events SET status = 'published', last_modified = datetime('now') WHERE id = ? AND organiser_id = ?", 
        [eventId, requestFromBrowser.session.organiserId], 
        (err) => {
            if (err) {

                //organiser gets rediected to error page if there are problems with publishing the draft event
                return responseFromBrowser.render('errorPage', { message: 'Error publishing event' });
            }

            //otherwise, the organiser will be redirected to the organiser home page where they can view that their draft event have been published and moved to the published events column.
            responseFromBrowser.redirect('/organiser/home');
        });
});

module.exports = organiserRouter;
//end of my code