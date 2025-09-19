// In server.js
import express from 'express';
import mongoose from 'mongoose';
import bodyParser from 'body-parser';
import shortid from 'shortid';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './db.js';
const Url = require('./models/Url');


dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

connectDB();
app.use(cors());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

app.post('/api/shortenUrl', async (req, res) => {
    const { url } = req.body;

   
    if (!url || !url.match(/^(http|https):\/\/[^ "]+$/)) {
        return res.status(400).json({ error: 'Please enter a valid URL' });
    }

    try {
    
        let existingUrl = await Url.findOne({ originalUrl: url });

        if (existingUrl) {
            return res.status(200).json({ shortUrl: existingUrl.shortUrl });
        }

        const shortUrlId = shortid.generate();

       
        const newUrl = new Url({
            originalUrl: url,
            shortUrl: `${req.protocol}://${req.get('host')}/${shortUrlId}`,
        });

        await newUrl.save();
        res.status(201).json({ shortUrl: newUrl.shortUrl });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});


app.get('/:shortUrlId', async (req, res) => {
    try {
        const url = await Url.findOne({ shortUrl: new RegExp(`/${req.params.shortUrlId}$`) });

        if (url) {
            return res.redirect(url.originalUrl);
        } else {
            return res.status(404).send('URL not found');
        }
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Start the server
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));