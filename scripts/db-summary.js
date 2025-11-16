const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const candidates = [
  path.resolve(process.cwd(), 'database.sqlite'),
  path.resolve(process.cwd(), 'src', 'database.sqlite')
];

function checkDB(dbPath) {
  return new Promise((resolve) => {
    if (!fs.existsSync(dbPath)) {
      return resolve({ path: dbPath, exists: false });
    }
    const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READONLY, (err) => {
      if (err) return resolve({ path: dbPath, exists: true, error: err });
    });
    const info = { path: dbPath, exists: true };
    db.serialize(() => {
      db.get("SELECT count(*) as cnt FROM sqlite_master WHERE type='table' AND name='Posts'", (e, r) => {
        info.postsTable = r ? !!r.cnt : false;
        if (info.postsTable) {
          db.get('SELECT COUNT(*) as n FROM Posts', (err, row) => {
            info.postsCount = row ? row.n : 0;
            next();
          });
        } else next();
      });

      function next() {
        db.get("SELECT COUNT(*) as n FROM Users", (err, row) => {
          info.usersCount = row ? row.n : 0;
          db.close();
          resolve(info);
        });
      }
    });
  });
}

(async function(){
  for (const p of candidates) {
    const res = await checkDB(p);
    console.log('---');
    console.log('Path:', res.path);
    console.log('Exists:', res.exists);
    if (res.error) console.log('Error opening DB:', res.error.message);
    if (res.postsTable !== undefined) console.log('Posts table exists:', res.postsTable);
    if (res.postsCount !== undefined) console.log('Posts count:', res.postsCount);
    if (res.usersCount !== undefined) console.log('Users count:', res.usersCount);
  }
})();
