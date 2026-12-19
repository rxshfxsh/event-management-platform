//importing sqlite3
const sqlite3 = require('sqlite3').verbose();

//connecting to database, if file doesnt exist 
// then it gets created
const connectDatabase = new sqlite3.Database('./database.db');

module.exports = connectDatabase;
