// module.exports = router;
const expressApplication = require('express');
const attendeeRouter = expressApplication.Router();
const db = require('../database');

/* START OF MY CODE */
//this route here will GET /attendee/home and then show all the published events to the attendees
attendeeRouter.get('/home', (requestFromBrowser, responseFromBrowser) => {
    
    //since status = 'published', so only the events published by the organiser will be shown to the attendee
    db.all(
        `SELECT events.id, title, event_date, full_price_amount, concession_amount, capacity, last_modified, username 
         FROM events 
         JOIN organisers ON events.organiser_id = organisers.id 
         WHERE status = 'published'`,
        (err, events) => {
            if (err) {
                console.error('Error fetching events:', err);
                return responseFromBrowser.status(500).render('errorPage', { message: 'Database error' });
            }

            //the attendee home page will be rendered with all the published events
            responseFromBrowser.render('attendeeHome', { events });
        }
    );
});


//this route here will GET /attendee/event/:id and display the details of that specific event chosen by the attendee
attendeeRouter.get('/event/:id', (requestFromBrowser, responseFromBrowser) => {
    const { id } = requestFromBrowser.params;

    //details of the chosen published event by the attendee gets fetched here
    db.get("SELECT * FROM events WHERE id = ? AND status = 'published'", [id], (err, event) => {
        if (err || !event) {
            return responseFromBrowser.status(404).render('errorPage', { message: 'Event not found or not published' });
        }

        //then here, we are show the event details to the attendee in the event page
        responseFromBrowser.render('eventPage', {
            event
        });
    });
});

//this route here will POST /attendee/event/:id/register where the event registration for the attendee will be handled here
attendeeRouter.post('/event/:id/register', (requestFromBrowser, responseFromBrowser) => {
    const { id } = requestFromBrowser.params;
    const { name, email } = requestFromBrowser.body;

    //first, we check the capacity for the event
    db.get("SELECT capacity FROM events WHERE id = ?", [id], (err, row) => {
        if (err || !row) {
            return responseFromBrowser.status(404).render('errorPage', { message: 'Event not found' });
        }

        //then, we check how many people have already registered
        db.get("SELECT COUNT(*) AS count FROM registrations WHERE event_id = ?", [id], (err, result) => {
            if (err) {
                return responseFromBrowser.status(500).render('errorPage', { message: 'Error checking registration count' });
            }
            
            //after checking the capacity and if the capacity has been filled, then the registration for that event will not be allowed
            if (result.count >= row.capacity) {
                return responseFromBrowser.status(400).render('errorPage', { message: 'Event is fully booked' });
            }

            //otherwise, attendees can proceed to the registration page to register their name and email for the event
            db.run("INSERT INTO registrations (event_id, name, email) VALUES (?, ?, ?)", [id, name, email], (err) => {
                if (err) {
                    return responseFromBrowser.status(500).render('errorPage', { message: 'Registration failed' });
                }

                //after they have registered for the event, then they will redirected back to the event details page.
                responseFromBrowser.redirect(`/attendee/event/${id}`);
            });
        });
    });
});

module.exports = attendeeRouter;
/* END OF MY CODE */