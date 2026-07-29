# ORBIT X - Precision Systems

A premium, modern e-commerce web application designed for a luxury smartwatch brand. The project features Apple-style 3D product animations, a sleek dark-mode user interface, and a robust full-stack architecture handling user authentication and cart management.

---

## 🌟 Key Features

- **Interactive 3D Hero Section**: A scroll-bound 3D product animation on the homepage that smoothly rotates and scales a smartwatch as the user scrolls, creating a highly engaging landing experience.
- **Premium UI/UX Design**: Uses a custom dark mode color palette (glassmorphism, cyan glowing accents, and deep blacks) built entirely with Tailwind CSS. Features subtle lighting effects, micro-animations, and custom typography.
- **Responsive Layout**: Fully optimized for mobile, tablet, and desktop devices. Includes a custom mobile hamburger menu with a smooth slide-out glass drawer.
- **User Authentication**: Secure login and signup system using hashed passwords and session cookies. The UI dynamically updates based on the user's authentication state (e.g., showing "LOG OUT" vs "LOGIN").
- **Shopping Cart System**: Add to cart, adjust quantities, remove items, and calculate subtotal/tax dynamically.
- **Database Integrated**: Persists users and product catalogs using a local SQLite database.

---

## 🏗️ Project Architecture

The project follows a decoupled (but co-hosted) Client-Server architecture:

### 1. Frontend (`/frontend`)
Built using pure, lightweight web technologies to ensure maximum performance and minimal dependency overhead.
- **HTML5**: Semantic and accessible structure.
- **Tailwind CSS (via CDN)**: Rapid utility-first styling configured with a custom color palette and font system directly in the `<head>` of the HTML files.
- **Vanilla JavaScript**: Handles DOM manipulation, mobile menu toggling, 3D canvas rendering (`script.js`), and API fetch requests.

### 2. Backend (`/backend`)
A lightweight, fast, and secure Node.js server that acts as both an API provider and a static file server.
- **Node.js & Express**: The core server framework.
- **SQLite3**: A file-based SQL database (`database.sqlite`) for storing `users` and `products`.
- **express-session**: Manages secure user sessions.
- **bcrypt**: Hashes user passwords before storing them in the database.

---

## 📂 Directory Structure

```text
ORBIT-NEW/
├── README.md               # Project documentation
├── backend/
│   ├── server.js           # Main Express server and API routes
│   ├── database.sqlite     # SQLite database file (auto-generated)
│   ├── package.json        # Node.js dependencies
│   └── package-lock.json   
└── frontend/
    ├── index.html          # Homepage with 3D animation
    ├── about.html          # About ORBIT page
    ├── products.html       # Product catalog
    ├── cart.html           # Shopping cart interface
    ├── login.html          # User authentication (Login)
    ├── signup.html         # User authentication (Signup)
    ├── profile.html        # User dashboard/profile
    ├── checkout.html       # Secure checkout flow
    ├── orders.html         # Order history
    ├── privacy.html        # Privacy policy page
    ├── terms.html          # Terms of service page
    ├── script.js           # 3D rendering and scroll logic
    ├── logo.png            # Brand logo and favicon
    └── frames/             # (Not explicitly shown but required for 3D animation) Directory containing 200+ webp frames for the scroll animation
```

---

## 🚀 Getting Started (How to Run Locally)

Follow these steps to run the website on your local machine using VS Code or any other IDE.

### Prerequisites
- Install **Node.js** from [nodejs.org](https://nodejs.org/) (this is required to run the backend server).

### Step-by-Step Installation

1. **Extract the ZIP file**
   - Extract the downloaded ZIP file to a folder on your computer.

2. **Open in your IDE**
   - Open VS Code (or your preferred IDE).
   - Go to `File > Open Folder...` and select the extracted folder (the root folder containing `frontend` and `backend`).

3. **Install Dependencies**
   - Open a terminal in your IDE (In VS Code: `Terminal > New Terminal`).
   - Navigate into the backend directory by running:
     ```bash
     cd backend
     ```
   - Install the required backend packages by running:
     ```bash
     npm install
     ```

4. **Start the Server**
   - Once installation is complete, start the server by running:
     ```bash
     node server.js
     ```
   - You should see the following message in your terminal:
     ```text
     ORBIT Backend running on http://localhost:3000
     Connected to the SQLite database.
     ```

5. **View the Website**
   - Open your web browser (Chrome, Safari, Edge, etc.).
   - Go to **[http://localhost:3000](http://localhost:3000)**
   - *Note: Do not use VS Code's "Live Server" extension to open the HTML files directly. You must view it through the Node.js server (`localhost:3000`) for the authentication and API requests to function properly.*

---

## 🔗 API Endpoints Overview

The backend exposes several RESTful endpoints used by the frontend:

**Authentication:**
- `POST /api/auth/signup`: Registers a new user and hashes the password.
- `POST /api/auth/login`: Authenticates a user and establishes a session.
- `GET /api/auth/me`: Checks if the current session is authenticated (used by frontend to toggle login/logout buttons).
- `POST /api/auth/logout`: Destroys the current user session.

**E-Commerce (Products & Cart):**
- `GET /api/products`: Retrieves the catalog of available products.
- `GET /api/cart`: Retrieves the current user's shopping cart.
- `POST /api/cart`: Adds a product to the cart or updates its quantity.
- `DELETE /api/cart/:id`: Removes a specific item from the cart.
