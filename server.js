const express = require('express');
const app = express();

const WAREHOUSE_URL = 'http://localhost:4000/warehouse/stock';
const POLL_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes, per spec
//const POLL_INTERVAL_MS = 10 * 1000; // 10 seconds, just for testing
const TRACKED_SKUS = ['SKU-123', 'SKU-456', 'SKU-789'];

// In-memory cache - just a plain object living in RAM
const stockCache = {};

async function pollWarehouse() {
  console.log(`[${new Date().toISOString()}] Polling warehouse...`);

  for (const sku of TRACKED_SKUS) {
    try {
      const response = await fetch(`${WAREHOUSE_URL}/${sku}`);
      if (!response.ok) throw new Error(`Warehouse returned ${response.status}`);
      const data = await response.json();

      stockCache[sku] = {
        stock: data.stock,
        lastUpdated: new Date().toISOString()
      };

      console.log(` ${sku}: ${data.stock} units`);
    } catch (err) {
      console.error(` Failed to poll ${sku}:`, err.message);
      // Deliberately NOT clearing the cache on failure —
      // stale data is better than no data for a "is this in stock?" tool
    }
  }
}

// Poll immediately on startup, then every 5 minutes
pollWarehouse();
setInterval(pollWarehouse, POLL_INTERVAL_MS);

// The query endpoint; reads from cache, never touches the warehouse directly
app.get('/stock/:sku', (req, res) => {
  const sku = req.params.sku;
  const cached = stockCache[sku];

  if (!cached) {
    return res.status(404).json({ error: 'No cached data for this SKU yet' });
  }

  res.json({ sku, ...cached });
});

app.listen(3000, () => console.log('Inventory sync service running on http://localhost:3000'));