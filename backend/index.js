const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const PORT = process.env.PORT || 3000;
const DB_HOST = process.env.DB_HOST || 'database';
const DB_PORT = process.env.DB_PORT || 27017;
const DB_NAME = process.env.DB_NAME || 'myappdb';
const DB_USER = process.env.DB_USER;
const DB_PASS = process.env.DB_PASS;

const app = express();
app.use(express.json());
app.use(cors());

const uri = DB_USER && DB_PASS
  ? `mongodb://${DB_USER}:${DB_PASS}@${DB_HOST}:${DB_PORT}/${DB_NAME}?authSource=admin`
  : `mongodb://${DB_HOST}:${DB_PORT}/${DB_NAME}`;

mongoose.connect(uri, {useNewUrlParser: true, useUnifiedTopology: true})
  .then(()=> console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err.message));

const itemSchema = new mongoose.Schema({ name: String, createdAt: { type: Date, default: Date.now } });
const Item = mongoose.model('Item', itemSchema);

app.get('/health', async (req,res)=>{
          const state = mongoose.connection.readyState;
          res.json({ok: state === 1, mongooseState: state});
});

app.get('/items', async (req,res)=>{
          const items = await Item.find().limit(50).lean();
          res.json(items);
});

app.post('/items', async (req,res)=>{
          const it = new Item({ name: req.body.name || 'unnamed' });
          await it.save();
          res.json(it);
});

app.listen(PORT, '0.0.0.0', ()=> console.log(`API running on port ${PORT}`));