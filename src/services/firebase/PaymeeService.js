// 🌐 Domaine FRONTEND (Firebase Hosting)
const FRONT_DOMAIN = "https://learntounsi-7d90b.web.app";

// 🌐 Domaine BACKEND (serveur Node.js + Ngrok pour webhook)
const BACK_DOMAIN = "https://unadvisable-kyoko-undallying.ngrok-free.dev";

const PaymeeService = {
  apiKey: "9034cf8dfbd8aa3b88376aed80fd5c7928257a76",
  baseUrl: "https://sandbox.paymee.tn/api/v2",

  async initiatePayment({ amount, note, firstName, lastName, email, phone, orderId, realCourseId, type }) {
    try {
      amount = parseInt(amount);

      // Clean ID Paymee (12 chars max)
      const cleanOrderId = orderId.replace(/[^A-Za-z0-9]/g, "").substring(0, 12);

      // 📌 URLs de retour (PAS de "payment_token", Paymee ne renvoie pas ces valeurs sur return_url)
      let returnUrl = "";

      // ⭐ Redirections selon le type de paiement :
      if (type === "panier") {
        returnUrl = `${FRONT_DOMAIN}/payment-success-panier?price=${amount}`;
      } 
      else if (type === "matiere") {
        returnUrl = `${FRONT_DOMAIN}/paymentsuccm?matiere_id=${realCourseId}&price=${amount}`;
      } 
      else {
        returnUrl = `${FRONT_DOMAIN}/payment-success?course_id=${realCourseId}&price=${amount}`;
      }

      const body = {
        amount,
        first_name: firstName,
        last_name: lastName,
        email,
        phone,
        note,
        order_id: cleanOrderId,

        // 🔵 URL où Paymee renvoie l'utilisateur
        return_url: returnUrl,

        // 🔴 URL en cas d'annulation paiement
        cancel_url: `${FRONT_DOMAIN}/payment-cancel`,

        // 🟧 Webhook (envoyé à ton backend → Node + Ngrok)
        webhook_url: `${BACK_DOMAIN}/webhook`,
      };

      console.log("📤 PAYMEE REQUEST SENT:", body);
      console.log(">>> RETURN_URL :", returnUrl);


      const response = await fetch(`${this.baseUrl}/payments/create`, {
        method: "POST",
        headers: {
          Authorization: `Token ${this.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const json = await response.json();
      console.log("📥 PAYMEE RESPONSE:", json);

      return json;

    } catch (err) {
      console.error("❌ Paymee ERROR:", err);
      return null;
    }
  }
};

export default PaymeeService;
