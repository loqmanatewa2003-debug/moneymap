# MoneyMap Pro 💰

A personal finance mobile application built with **React Native + Expo**.
Developed as the final project for **Introduction to Mobile Application Development** at **Altinbas University** (Spring 2026).

MoneyMap Pro helps users **plan their income**, **track expenses**, **reach financial goals**, and **discover ways to earn more money** — all in one clean, offline-first app.

---

## ✨ Features

### 🔐 Authentication
- Sign up with name + email + password
- Secure login (password hashing, local-only storage)
- Persistent session (stays signed in after closing the app)
- Per-user data isolation — each account has its own plan, expenses, and goals

### 📋 Smart Salary Planner
- Divides monthly income into 8 categories (Bills, Food, Shopping, Travel, Investment, Savings, Taxes, Subscriptions)
- Default 30/15/15/10/10/10/5/5 recommended rule
- Full custom mode with percentage validation (must total 100%)
- Turkish Lira formatting (`30.000,00 ₺`)

### 🧾 Expense Tracker
- Add expenses with amount, category, and optional note
- Category chips for fast selection
- Long-press any expense to delete
- Running monthly total

### 🎯 Goals with Smart Predictions
- Create goals (buy a car, house, laptop, vacation...)
- Choose from 12 emoji icons
- **Reach-date prediction engine** — based on your monthly savings rate, the app tells you exactly when you'll hit your target (e.g. *"Reach by Mar 2028 — 24 more months"*)
- Contribute to goals manually, see progress bar
- Handles already-reached goals with a celebration state

### 📊 Spending Analysis Dashboard
- Budget vs actual spending per category with progress bars
- **Auto-generated insights** (e.g. *"You are overspending on Food — 120% of your budget"*, *"Great control on Shopping — only 35% used"*)
- Monthly balance (income − spent)

### 💡 Income Ideas Library
- 12 curated income ideas organized by category (Skills, Passive, Creative, Business, Quick Cash)
- Each idea has difficulty, estimated monthly gain in ₺, and a "How to start" guide
- Expandable cards, category filters

### 👤 Profile
- User info and statistics
- Sign out with confirmation

---

## 🛠️ Technology Stack

| Area | Technology |
|------|-----------|
| Platform | React Native 0.81 + Expo 54 |
| Language | JavaScript (JSX) |
| Navigation | React Navigation 7 (bottom tabs + native stack) |
| State | React Context API (Auth + Data contexts) |
| Persistence | AsyncStorage (per-user keys) |
| UI | Custom design system, pure RN components |
| Icons | Emoji-based (no icon library dependencies) |

### Why React Native + Expo?

- **Cross-platform.** One codebase runs on iOS and Android.
- **Fast iteration.** Expo Go gives live reload on a real phone in seconds — no Xcode/Android Studio build pipeline during development.
- **Zero native config.** The course project has a 2-day timeline; Expo removes all native setup friction.
- **Ecosystem.** AsyncStorage and React Navigation are the standard, well-documented libraries for state and navigation in RN.

---

## 📁 Project Structure

```
moneymap-pro/
├── App.js                          # Root: providers + navigator
├── app.json                        # Expo config
├── package.json
├── babel.config.js
└── src/
    ├── context/
    │   ├── AuthContext.js          # Sign up / sign in / session
    │   └── DataContext.js          # Plan, expenses, goals (per user)
    ├── navigation/
    │   └── RootNavigator.js        # Auth stack + main tabs
    ├── screens/
    │   ├── LoginScreen.js
    │   ├── SignUpScreen.js
    │   ├── HomeScreen.js           # Dashboard with insights
    │   ├── PlannerScreen.js        # Salary divider
    │   ├── ExpensesScreen.js       # Expense tracker
    │   ├── GoalsScreen.js          # Goals with predictions
    │   ├── IdeasScreen.js          # Income ideas library
    │   └── ProfileScreen.js
    ├── components/
    │   ├── Screen.js               # Safe area + scroll wrapper
    │   ├── Button.js
    │   ├── Card.js
    │   ├── Input.js
    │   └── CategoryCard.js
    ├── utils/
    │   ├── theme.js                # Colors + currency constant
    │   ├── salaryCalculator.js     # Plan math + TRY formatting
    │   └── analysis.js             # Goal predictions + insights
    └── data/
        └── incomeIdeas.js          # Static income ideas dataset
```

---

## 🚀 How to Run

### Requirements
- Node.js 18 or newer
- Expo Go app on your phone (free on iOS App Store / Google Play)

### Steps

```bash
# 1. Install dependencies
npm install

# 2. Start the Expo dev server
npx expo start

# 3. Scan the QR code with the Expo Go app (Android)
#    or with the Camera app (iOS).
```

The app will load on your phone with live reload enabled.

---

## 🧠 How It Works

### Authentication (local-only)
When a user signs up, their credentials are stored in AsyncStorage under the `moneymap_users` key, with the password hashed (simple non-cryptographic hash — this is a student project, not production). The currently signed-in email is stored as a "session" key that auto-restores on app launch.

### Per-User Data
Each user's plan, expenses, and goals are stored in a bucket keyed by email (`moneymap_data_<email>`). When the signed-in user changes, `DataContext` reloads the correct bucket. This means multiple test users can use the app on the same device without seeing each other's data.

### Goal Prediction Engine
The "when will I reach my goal" calculation is deliberately simple and transparent:

```
monthlySavings = salary × (savings% + investment%)
remaining = target − saved
monthsLeft = ceil(remaining / monthlySavings)
reachDate = today + monthsLeft
```

This ties every feature of the app together — change your salary → your goal reach-date updates automatically.

### Auto-Insights
The Home dashboard compares your actual expenses against your plan per category and surfaces the most meaningful observations:
- Warnings when you're overspending (>100% of budget)
- Praise when you're under-using a category (<50%)
- Overall salary health (>90% = warning, <60% = strong saver)

---

## 📸 Screenshots

*(Add screenshots here after running the app)*

1. **Login / Sign Up** — clean auth flow
2. **Home Dashboard** — balance, insights, budget vs actual
3. **Planner** — salary entry + custom percentages
4. **Expenses** — add and track expenses
5. **Goals** — reach-date prediction in action
6. **Income Ideas** — 12 real ways to earn more
7. **Profile** — stats and sign out

---

## 🎓 Assignment Alignment

This project addresses every criterion from the Altinbas University Mobile App Project rubric:

| Rubric Criterion | How It's Met |
|------------------|--------------|
| Project idea and usefulness (10) | Real financial tool solving real problem |
| Technology choice (10) | React Native + Expo explained above |
| Planning and design (10) | Wireframed 8 screens, consistent design system |
| User interface quality (15) | Custom theme, dark mode, smooth navigation |
| Main functionality (15) | Auth, planner, expenses, goals, predictions, insights |
| Navigation and interaction (10) | 6 bottom tabs + auth stack + modals |
| Data handling (10) | AsyncStorage with per-user buckets |
| Code organization (10) | Clean folders: context / screens / components / utils / data |
| Report quality (5) | See attached PDF report |
| GitHub submission (5) | This repository |

---

## 👤 Author

**Altinbas University – Software Engineering**
Course: Introduction to Mobile Application Development
Instructor: F. Kuzey Edes Huyal
Semester: Spring 2026

---

## 📄 License

Academic project — free to use for learning purposes.
