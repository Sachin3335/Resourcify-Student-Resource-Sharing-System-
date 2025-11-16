const multer = require('multer');
const path = require('path');
const fs = require('fs');

const tempDir = path.resolve(__dirname, '..', '..', 'public', 'temp');

try {
    if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir, { recursive: true });
    }
} catch (err) {
    console.error('Could not create temp directory:', tempDir, err.message);
}

const storage = multer.diskStorage({
    destination : (req, file, cb)=>{
        cb(null, tempDir);
    },
    filename : (req, file, cb)=>{
        const uniqueName = Date.now() + '-' + file.originalname;
        cb(null, uniqueName);
    }
});

const upload = multer({ storage : storage });

module.exports = {
    upload
}