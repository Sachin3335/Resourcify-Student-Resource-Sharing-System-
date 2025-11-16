const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');
const dbPath = path.resolve(process.cwd(), 'database.sqlite');

if (!fs.existsSync(dbPath)) {
  console.log('DB file not found:', dbPath);
  process.exit(0);
}

const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READONLY, (err) => {
  if (err) {
    console.error('Failed to open DB:', err);
    process.exit(1);
  }
});

db.all("SELECT name, type, sql FROM sqlite_master WHERE type IN ('table','view') ORDER BY name;", (err, rows) => {
  if (err) {
    console.error('Query error:', err);
    process.exit(2);
  }
  if (!rows || rows.length === 0) {
    console.log('No tables/views found in DB.');
  } else {
    console.log('Tables and views:');
    rows.forEach(r => {
      console.log('-', r.name);
    });
    console.log('\nFull schema for Posts (if exists):');
    const posts = rows.find(x => x.name.toLowerCase() === 'posts');
    if (posts) {
      console.log(posts.sql);
    } else {
      console.log('Posts table not found.');
    }
  }
  db.close();
});
