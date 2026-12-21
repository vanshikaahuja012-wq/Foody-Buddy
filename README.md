# 🍔 Foody Buddy

A mobile-first, clickable prototype of a **campus group-ordering application** that helps hostel students save money by sharing delivery costs. Students can join nearby group orders, add their own food items, and pay only for their individual order while the delivery fee is split among participants.

> **Status:** Academic concept prototype. This project is created for educational purposes only. It is not affiliated with or endorsed by any food-delivery platform. All restaurants, prices, users, and transactions shown are fictional. No real payments or student verification take place.

---

## 🌐 Live Demo

**Try the application here:**  
🔗 https://priyanka12324.github.io/foody-buddy/

---

## 📖 Problem Statement

Hostel students frequently order food individually, leading to high delivery charges and minimum-order requirements. While multiple students often order from the same restaurants, coordinating through messaging apps is inefficient because one student usually has to collect payments and manage the entire order.

Foody Buddy addresses this by providing a simple platform where students can create or join shared food orders, split delivery costs automatically, and manage their own orders independently.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 👤 Student Onboarding | Simulated student registration and verification |
| 🏫 Campus Selection | Select campus and hostel block without storing room numbers |
| 🍕 Group Orders | Join existing food orders or create a new order room |
| ⏱️ Live Countdown | View remaining time before an order closes |
| 📈 Order Progress | Track minimum order completion |
| 🛒 Individual Cart | Every participant maintains their own cart |
| 💳 Mock Payments | Simulated payment flow for each participant |
| 🚚 Shared Delivery Fee | Delivery cost decreases as more students join |
| 🎯 Campus Deals | Browse offers with category filters and sponsored labels |
| 📦 Order Tracking | Simulated order status updates |
| 💰 Wallet | Basic credit balance and transaction view |
| ⚙️ Profile | Privacy and notification settings |

---

## 🚀 Getting Started

### Clone the repository

```bash
git clone <your-repository-url>
```

### Navigate into the project

```bash
cd foody-buddy
```

### Run locally

No build process is required.

```bash
python3 -m http.server 8000
```

Open your browser and visit:

```
http://localhost:8000
```

---

## 🌐 Deployment

Deploy the project using **GitHub Pages**.

1. Push the project to a GitHub repository.
2. Open **Repository → Settings → Pages**.
3. Under **Source**, choose **Deploy from a branch**.
4. Select:
   - Branch: `main`
   - Folder: `/ (root)`
5. Save the settings.

Your project will be available at:

```
https://<username>.github.io/<repository-name>/
```

---

## 📁 Project Structure

```text
index.html          Application entry point
css/
 └── style.css      Mobile-first styling

js/
 ├── app.js         Application logic and UI rendering
 └── data.js        Mock restaurants, orders, and deals

docs/
 ├── validation-plan.md
 └── test-script.md

LICENSE
README.md
```

---

## 📌 MVP Scope

Implemented features include:

- Student onboarding
- Simulated verification
- Campus and hostel selection
- Live group ordering
- Create and join order rooms
- Individual shopping carts
- Mock payment system
- Shared delivery cost calculation
- Campus deals
- Order tracking
- Wallet
- Profile settings

### Future Enhancements

The following features are intentionally outside the current scope:

- Shared grocery carts
- Meal subscription plans
- Student membership/pass
- AI-based group recommendations
- Budget analytics
- Backend integration
- Real-time synchronization
- Secure authentication
- Online payment gateway

---

## ⚠️ Known Limitations

- Data is stored locally using browser **LocalStorage**.
- No backend or database is connected.
- Other students and order rooms are simulated using mock data.
- Payments and verification are demonstrations only.
- Savings shown are estimated values based on delivery fee sharing.
- The prototype has not yet undergone formal user testing.

---

## 🛠️ Technologies Used

- HTML5
- CSS3
- JavaScript (ES6)
- LocalStorage

---

## 📄 Development Note

This project was developed as an academic prototype to demonstrate the concept of collaborative campus food ordering. Modern development tools were used to assist with implementation, while the project structure, feature customization, testing, documentation, and final design decisions were completed by the project team.

---

## 📜 License

This project is licensed under the **MIT License**.

See the `LICENSE` file for more information.

---

## 👥 Contributors

- **Vanshika Ahuja**
- **Priyanka Rawat**
- **Lopamudra Batabyal**

---

⭐ *If you found this project interesting, consider giving it a star!*
