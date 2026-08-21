const express = require('express');
const app = express();

// Just a mock warehouse inventory
const inventory = {
  'SKU-123': 42,
  'SKU-456': 7,
  'SKU-789': 0
};

app.get('/warehouse/stock/:sku', (req, res) => {
  const sku = req.params.sku;
  const stock = inventory[sku];

  if (stock === undefined) {
    return res.status(404).json({ error: 'SKU not found' });
  }

  // Simulate real-world stock fluctuating slightly on every check
  inventory[sku] = Math.max(0, stock + Math.floor(Math.random() * 3) - 1);

  res.json({ sku, stock: inventory[sku] });
});

app.listen(4000, () => console.log('Mock warehouse API running on http://localhost:4000'));