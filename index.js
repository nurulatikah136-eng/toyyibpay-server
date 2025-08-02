const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const TOYYIBPAY_SECRET_KEY = '0um5pff8-y8nk-6abj-ewb5-knuaj35fucts';
const TOYYIBPAY_CATEGORY_CODE = 'ynz2durg';

app.post('/create-bill', async (req, res) => {
  const { name, email, phone, amount } = req.body;

  if (!name || !email || !phone || !amount) {
    return res.status(400).json({ status: 'error', msg: 'Missing required fields' });
  }

  try {
    const response = await axios.post('https://dev.toyyibpay.com/index.php/api/createBill',
      new URLSearchParams({
        userSecretKey: TOYYIBPAY_SECRET_KEY,
        categoryCode: TOYYIBPAY_CATEGORY_CODE,
        billName: "Order from MyShop",
        billDescription: "Bayaran pesanan anda",
        billPriceSetting: 1,
        billPayorInfo: 1,
        billAmount: (amount * 100).toString(),
        billReturnUrl: 'https://yourdomain.com/thank-you',
        billCallbackUrl: 'https://yourdomain.com/callback',
        billExternalReferenceNo: 'INV001',
        billTo: name,
        billEmail: email,
        billPhone: phone
      }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      });

    const billCode = response.data[0]?.BillCode;
    return res.json({ success: true, url: `https://dev.toyyibpay.com/${billCode}` });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, msg: 'Failed to create bill' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});