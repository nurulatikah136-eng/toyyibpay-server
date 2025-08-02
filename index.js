const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Guna secret key dan category code yang kau bagi
const TOYYIBPAY_SECRET_KEY = '0um5pff8-y8nk-6abj-ewb5-knuaj35fucts';
const TOYYIBPAY_CATEGORY_CODE = 'ynz2durg';

// Endpoint API untuk create bill
app.post('/create-bill', async (req, res) => {
  const { name, email, phone, amount } = req.body;

  // Validation
  if (!name || !email || !phone || !amount) {
    return res.status(400).json({ success: false, msg: 'Missing required fields' });
  }

  try {
    const billData = new URLSearchParams({
      userSecretKey: TOYYIBPAY_SECRET_KEY,
      categoryCode: TOYYIBPAY_CATEGORY_CODE,
      billName: "Order from MyShop",
      billDescription: "Bayaran pesanan anda",
      billPriceSetting: "1", // 1 = tetap
      billPayorInfo: "1",    // paparkan info pembayar
      billAmount: (amount * 100).toString(), // ToyyibPay pakai sen
      billReturnUrl: 'https://yourdomain.com/thank-you',
      billCallbackUrl: 'https://yourdomain.com/callback',
      billExternalReferenceNo: 'INV001',
      billTo: name,
      billEmail: email,
      billPhone: phone
    });

    const response = await axios.post(
      'https://dev.toyyibpay.com/index.php/api/createBill',
      billData,
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    );

// Tambah ni untuk debug
console.log('ToyyibPay response:', response.data);
    
    const billCode = response.data[0]?.BillCode;

    // Kalau berjaya
    if (billCode) {
      return res.json({ success: true, url: `https://dev.toyyibpay.com/${billCode}` });
    } else {
      return res.status(500).json({ success: false, msg: 'BillCode not returned from ToyyibPay' });
    }

  } catch (err) {
    console.error('Error:', err.response?.data || err.message);
    return res.status(500).json({ success: false, msg: 'Failed to create bill' });
  }
});

// Run server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
