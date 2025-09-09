const axios = require("axios");
require("dotenv").config();

const PAYMOB_API = "https://accept.paymobsolutions.com/api";

async function runPaymentScript() {
    try {
        const amount = 2000;
        const currency = "EGP";
        const billingData = {
            first_name: "Mohamed",
            last_name: "Ashraf",
            email: "test@test.com",
            phone_number: "0123456789",
            street: "123 Main St",
            building: "10",
            floor: "2",
            apartment: "5A",
            city: "Cairo",
            country: "EG"
        };

        const authRes = await axios.post(`${PAYMOB_API}/auth/tokens`, {
            api_key: process.env.PAYMOB_API_KEY,
        });
        const authToken = authRes.data.token;
        console.log("✅ Auth Token:", authToken);

        const orderRes = await axios.post(
            `${PAYMOB_API}/ecommerce/orders`,
            {
                amount_cents: amount * 100,
                currency,
                items: [],
                shipping_data: billingData,
            },
            { headers: { Authorization: `Bearer ${authToken}` } }
        );

        const orderId = orderRes.data.id;
        console.log("✅ Order ID:", orderId);

        const paymentKeyRes = await axios.post(
            `${PAYMOB_API}/acceptance/payment_keys`,
            {
                amount_cents: amount * 100,
                currency,
                order_id: orderId,
                billing_data: billingData,
                integration_id: process.env.PAYMOB_INTEGRATION_ID,
            },
            { headers: { Authorization: `Bearer ${authToken}` } }
        );

        const paymentKey = paymentKeyRes.data.token;
        console.log("✅ Payment Key:", paymentKey);
        console.log("✅ Iframe ID:", process.env.PAYMOB_IFRAME_ID);
        const checkoutUrl = `https://accept.paymobsolutions.com/api/acceptance/iframes/${process.env.PAYMOB_IFRAME_ID}?payment_token=${paymentKey}`;
        console.log("✅ Checkout URL:", checkoutUrl);


    } catch (err) {
        console.error("❌ Error:", err.response?.data || err.message);
    }
}


runPaymentScript();
