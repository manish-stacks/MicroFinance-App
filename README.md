# 📱 MicroFinance Pro — React Native Mobile App

Full-featured mobile app for **Agents** and **Users (Customers)** built with React Native Expo.

---

## ⚡ Quick Setup

### Prerequisites
- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your phone (for testing)

### Steps

```bash
# 1. Install dependencies
cd lms-mobile
npm install

# 2. Set your backend URL
# Edit src/api/index.ts → change BASE_URL
# Example: export const BASE_URL = 'http://192.168.1.100:3000';
# Use your computer's IP (not localhost) so phone can connect

# 3. Start
npx expo start

# Scan QR with Expo Go app on phone
```

---

## 🔑 Login Credentials

| Role    | Email                 | Password |
|---------|-----------------------|----------|
| Agent 1 | agent1@example.com    | 123456   |
| Agent 2 | agent2@example.com    | 123456   |
| User    | (create in web panel) | 123456   |

---

## 📱 App Features

### 🧑‍💼 Agent App
- **Dashboard** — Today's collections, overdue EMIs, monthly stats
- **Collection Sheet** — Daily due list with tabs: All / Today / Overdue
- **Collect Payment** — Search loans, select EMI, auto fine calc, receipt
- **My Parties** — Browse all assigned customers
- **My Loans** — All loans with filter by status
- **Payment History** — All payments with receipt printing
- **Reports** — Collection & Overdue reports
- **Profile** — Agent info + logout

### 👤 User (Customer) App
- **Dashboard** — Loan summary, next EMI due, recent payments
- **My Loans** — All loan accounts with progress bars
- **Loan Detail** — Full EMI schedule, payment history
- **Payment History** — All payment receipts
- **Passbook** — View printable passbook (WebView)
- **Profile** — Account info + logout

### 🔗 Shared Features (Both Roles)
- 🖨️ Print Payment Receipt (WebView)
- 📒 View Loan Passbook (WebView)
- 📄 Loan Agreement (WebView)
- 📋 NOC Certificate (WebView)
- ✅ Loan Closure Certificate (WebView)
- 🔐 JWT Auth with AsyncStorage persistence
- Auto-logout on token expiry

---

## 📁 Project Structure

```
lms-mobile/
├── App.tsx                          # Root component
├── index.js                         # Entry point
├── src/
│   ├── api/index.ts                 # All API calls (axios)
│   ├── store/authStore.ts           # Zustand + AsyncStorage auth
│   ├── theme/index.ts               # Colors, fonts, spacing
│   ├── components/index.tsx         # Reusable UI components
│   ├── navigation/index.tsx         # Stack + Tab navigators
│   └── screens/
│       ├── auth/
│       │   └── LoginScreen.tsx      # Beautiful login screen
│       ├── agent/
│       │   ├── AgentDashboard.tsx   # Agent home
│       │   ├── CollectPaymentScreen.tsx
│       │   ├── CollectionSheetScreen.tsx
│       │   ├── AgentPartiesScreen.tsx
│       │   ├── AgentLoansScreen.tsx
│       │   └── AgentReportsScreen.tsx
│       ├── user/
│       │   ├── UserDashboard.tsx    # Customer home
│       │   └── UserLoansScreen.tsx
│       └── shared/
│           ├── PartyDetailScreen.tsx
│           ├── LoanDetailScreen.tsx
│           ├── PaymentHistoryScreen.tsx
│           ├── ProfileScreen.tsx
│           ├── ReceiptScreen.tsx    # WebView receipt
│           └── WebDocScreen.tsx    # WebView docs
```

---

## ⚙️ Configuration

### Set Backend URL
Edit `src/api/index.ts`:
```typescript
export const BASE_URL = 'http://YOUR_COMPUTER_IP:3000';
```

**How to find your IP:**
- Windows: `ipconfig` → IPv4 Address
- Mac/Linux: `ifconfig` or `ip addr`

### Build APK (Android)
```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure build
eas build:configure

# Build APK
eas build --platform android --profile preview
```

### Build for iOS
```bash
eas build --platform ios
```

---

## 🏗️ Tech Stack

| Library | Purpose |
|---------|---------|
| React Native 0.74 | Core framework |
| Expo SDK 51 | Dev tools + native APIs |
| React Navigation 6 | Stack + Tab navigation |
| Zustand | State management |
| AsyncStorage | Token persistence |
| Axios | HTTP client |
| Expo Linear Gradient | Gradient UI |
| React Native WebView | Receipt/Doc viewer |
| date-fns | Date formatting |
| @expo/vector-icons | Ionicons |

---

## 🔄 Navigation Structure

```
RootNavigation
├── LoginScreen (unauthenticated)
└── App (authenticated)
    ├── Agent Role → AgentTabs
    │   ├── Tab: AgentDashboard
    │   ├── Tab: CollectionSheet
    │   ├── Tab: AgentParties
    │   ├── Tab: AgentLoans
    │   └── Tab: PaymentHistory
    └── User Role → UserTabs
        ├── Tab: UserDashboard
        ├── Tab: UserLoans
        ├── Tab: PaymentHistory
        └── Tab: Profile
    
    Shared Modals/Screens (both roles):
    ├── CollectPayment (modal)
    ├── LoanDetail
    ├── PartyDetail
    ├── Receipt (WebView modal)
    ├── WebDoc (WebView modal)
    └── Profile
```

---

MIT License
