const express = require('express');
const app = express();
const path = require('path');
const cookieParser = require('cookie-parser');
const methodOverride = require('method-override');
const { postRoute } = require('./routes/Post.routes.js');
const { authRoute } = require('./routes/Auth.routes.js');
const cors = require('cors');

app.use(cors({
    origin : [
            "https://hlprsource-2.onrender.com",
            "http://localhost:3001"
        ],
    credentials : true,
}))

app.use(express.json());
app.use(express.urlencoded({extended : true}));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, '../public')));
app.set('view engine', 'ejs'); 
app.set('views', path.join(__dirname, '../views'));
app.use(methodOverride('_method'));


app.use('/api/v1', postRoute);
app.use('/api/v1', authRoute);

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        status: 'error',
        message: 'Something went wrong!'
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        status: 'error',
        message: 'Route not found'
    });
});

module.exports = {
    app
}