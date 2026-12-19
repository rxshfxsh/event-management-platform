# Event Management Web Application
The application provides separate organiser and attendee interfaces.
Organisers can manage events, while attendees can browse published
events and register to attend.

## Features

### Organisers
- Register and log in to an organiser account.
- Store passwords as bcrypt hashes.
- Use session-based authentication to access organiser pages.
- Create, edit and delete events.
- Manage draft and published events.
- Configure event dates, capacity and ticket pricing fields.
- Update studio and organiser names.

### Attendees
- Browse published events.
- View individual event details.
- Register for an event using a name and email address.
- Receive a message when an event has reached its registration capacity.

## Technology Stack

- **Node.js** — server runtime
- **Express** — routing and middleware
- **SQLite** — relational database
- **EJS** — server-rendered HTML templates
- **CSS** — interface styling
- **bcrypt** — password hashing
- **express-session** — session management

## Running Locally

### Prerequisites

- Node.js and npm
- The SQLite command-line tool, available as `sqlite3`

The SQLite command-line tool is required by the database setup scripts;
installing the npm dependencies alone does not provide this command.

### Installation

1. Clone this repository and open its folder.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Create the database.

   On macOS or Linux:

   ```bash
   npm run build-db
   ```

   On Windows:

   ```bash
   npm run build-db-win
   ```

4. Start the application:

   ```bash
   npm start
   ```

5. Open http://localhost:3000 in your browser.

### Try the Application

1. Visit `/organiser/register` to create an organiser account.
2. Log in at `/organiser/login`.
3. Create an event and set its status to published.
4. Visit `/attendee/home` to browse published events.
5. Open an event and submit an attendee registration.

The database starts without sample accounts or events.

## Project Structure

```text
public/          CSS stylesheets and static assets
routes/          Organiser and attendee route handlers
views/           EJS page templates
database.js      SQLite database connection
db_schema.sql    Database table definitions
index.js         Express application and middleware configuration
package.json     Dependencies and npm scripts
```

## Database Design

The database contains four tables:

- `organisers` — organiser accounts and hashed passwords
- `events` — event details, publication status and organiser references
- `registrations` — attendee details linked to events
- `organiser_settings` — studio and organiser display names

The schema defines relationships between organisers, their events,
their settings and attendee registrations.

## Project Scope and Future Improvements

This project was developed as an educational application for local use.

Potential improvements include:
- More comprehensive input validation and automated tests.
- Clearer registration confirmation messages.
- Stronger handling of simultaneous registrations near event capacity.
- Environment-based session configuration and persistent session storage
  before public deployment.

Ticket pricing and quantity fields are included in event configuration.
The application does not implement payment processing.ß