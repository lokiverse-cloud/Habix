# Habix - Health Beyond the Scale 🌿

> **Tagline**: Health Beyond the Scale.  
> **Vision**: An AI-powered personalized healthy lifestyle platform designed to help users build sustainable healthy habits instead of only focusing on weight loss or weight gain.

---

## 🌟 Tech Stack

### Frontend
- **Framework**: React 18 + Vite
- **Styling**: Tailwind CSS + Glassmorphism Custom Utilities
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **HTTP Client**: Axios

### Backend & Database
- **Runtime**: Node.js + Express.js
- **Database**: PostgreSQL (with DDL schema & fallback memory driver)
- **Security**: JWT (JSON Web Tokens), bcryptjs password hashing, CORS

---

## 📁 Project Structure

```
habix/
├── public/
│   └── favicon.svg
├── src/
│   ├── assets/           # Graphics & icons
│   ├── components/
│   │   ├── auth/         # SocialAuthButtons, PasswordStrengthMeter
│   │   └── common/       # Button, Input, GlassCard, Logo, ProgressBar, Badge
│   ├── contexts/         # AuthContext
│   ├── hooks/            # useAuth, useFormValidation
│   ├── layouts/          # AuthLayout
│   ├── pages/            # SplashScreen, LoginPage, RegisterPage, AIIntroPage
│   ├── services/         # apiClient, authService
│   ├── styles/           # globals.css (Tailwind & Glassmorphism system)
│   └── utils/            # validators, tokenStorage
├── server/
│   ├── controllers/      # authController
│   ├── database/         # db.js, schema.sql
│   ├── middleware/       # authMiddleware
│   ├── routes/           # authRoutes
│   ├── utils/            # jwtUtils, hashUtils
│   ├── package.json
│   └── server.js
├── tailwind.config.js
├── vite.config.js
├── package.json
└── README.md
```

---

## 🚀 Quick Start Instructions

### 1. Install Frontend Dependencies
```bash
# In the project root (habix)
npm install
```

### 2. Start Frontend Dev Server
```bash
npm run dev
```
The application will launch on **`http://localhost:3000`**.

### 3. Start Backend Server (Optional)
```bash
cd server
npm install
npm start
```
The backend server runs on **`http://localhost:5000`**.  
*Note: The frontend includes built-in fallback resilience so you can explore the complete UI and flow seamlessly even without running PostgreSQL.*

---

## 🎨 Screens Included in Phase 1

1. **Splash Screen**: Animated glowing Habix logo, tagline, loading animation, and "Get Started" call-to-action.
2. **Login Page**: Clean glassmorphic login card with Email, Password, Remember Me, Forgot Password link, and custom Apple / Google login buttons.
3. **Register Page**: Comprehensive onboarding fields for Full Name, Age, Gender, Height (cm), Weight (kg), Email, Password, Confirm Password, Password Strength Meter, and Terms Agreement.
4. **AI Health Assessment Introduction**: Post-registration welcome screen displaying "Welcome to Habix!", 5-minute time estimate badge, Step 1 progress bar, custom vitality illustration, and "Start Assessment" interactive button.
