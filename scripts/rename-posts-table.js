const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');
const dbPath = path.resolve(process.cwd(), 'database.sqlite');

if (!fs.existsSync(dbPath)) {
  console.error('DB file not found:', dbPath);
  process.exit(1);
}

const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READWRITE, (err) => {
  if (err) {
    console.error('Failed to open DB:', err);
    process.exit(1);
  }
});

function tableExists(name, cb) {
  db.get("SELECT name FROM sqlite_master WHERE type='table' AND name = ?", [name], (err, row) => {
    if (err) return cb(err);
    cb(null, !!row);
  });
}

tableExists('Posts', (err, postsExists) => {
  if (err) { console.error(err); process.exit(1); }
  tableExists('UserSpecificPosts', (err2, oldExists) => {
    if (err2) { console.error(err2); process.exit(1); }

    if (postsExists) {
      console.log('Posts table already exists. No action taken.');
      db.close();
      return;
    }

    if (!oldExists) {
      console.log('Neither Posts nor UserSpecificPosts table found. No action taken.');
      db.close();
      return;
    }

    console.log("Renaming 'UserSpecificPosts' -> 'Posts'...");
    db.run("ALTER TABLE UserSpecificPosts RENAME TO Posts;", function(err3) {
      if (err3) {
        console.error('Failed to rename table:', err3);
        db.close();
        process.exit(1);
      }
      console.log('Rename successful.');
      db.close();
    });
  });
});
