const express = require('express');
const quoteRoutes = require('./routes/quote.routes');
const servicesRoutes = require('./routes/services.routes');

const app = express();
app.use(express.json());

app.use('/api/quote', quoteRoutes);
app.use('/api/services', servicesRoutes);


// Basic health check
app.get('/health', (req, res) => res.json({ ok: true }));

app.listen(3000, () => console.log('Budget Engine running on port 3000'));
