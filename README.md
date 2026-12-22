GOLDPLAY — ADMIN PANEL

GoldPlay Official Admin Panel
Developed and maintained by StackOrbit Studio

The GoldPlay Admin Panel is the administrative dashboard for managing the GoldPlay platform. It connects to the same Firebase project used by the public GoldPlay website.

1. Project Overview

The Admin Panel is designed to manage:

- User accounts and user activity
- Coin balances and wallet history
- Withdrawal requests
- Coin conversion and withdrawal rates
- Referral and signup bonus settings
- Games and game rewards configuration
- Tasks and task rewards configuration
- Notifications and announcements
- Reports and platform statistics
- Game and task history

2. Technology Stack

- HTML5
- CSS3
- JavaScript
- Firebase Authentication
- Cloud Firestore
- Firebase Web SDK (Compat)
- GitHub Pages

3. Repository Structure

File| Purpose
"index.html"| Admin login
"app.js"| Firebase initialization and admin authentication
"dashboard.html"| Main dashboard and statistics
"users.html"| User management
"wallet.html"| Wallet and coin management
"withdraw.html"| Withdrawal request management
"rates.html"| Coin conversion and withdrawal rates
"settings.html"| Platform settings
"referrals.html"| Referral settings and bonus management
"tasks.html"| Task management
"task-history.html"| Task reward history
"games.html"| Game management
"game-history.html"| Game win history
"notifications.html"| Notification campaigns
"reports.html"| Reports and analytics
"debug.html"| Admin authentication diagnostics

4. Firebase Configuration

The Admin Panel uses the shared GoldPlay Firebase project.

Firebase services used:

- Firebase Authentication
- Cloud Firestore

Both the public website and Admin Panel must use the correct Firebase project configuration.

Important: Firebase configuration values used by browser applications are not secret credentials. Database security must be enforced through Firestore Security Rules and trusted backend services.

5. Admin Authentication and Security

The Admin Panel is intended for one authorized administrator.

Security requirements:

1. Only the designated administrator Gmail account is permitted.
2. Google account 2-Step Verification must remain enabled.
3. Firebase Authentication must verify the signed-in account.
4. The administrator's Firestore authorization must also be verified.
5. Every protected admin page must perform admin authorization before loading sensitive data or allowing administrative actions.
6. Unauthorized accounts must be denied access.
7. Sensitive account information must not be exposed on public pages.

Important security distinction: GitHub Pages is a public hosting service. The repository and its static files should not be considered private merely because the Admin Panel is intended for one administrator. Actual access protection depends on Firebase Authentication, Firestore Security Rules and trusted backend authorization.

6. Financial Operations

The following operations require additional server-side protection before production use:

- Coin balance changes
- Signup and referral bonuses
- Game rewards
- Task rewards
- Withdrawal approval and rejection
- Wallet transactions
- Conversion rate changes

Browser-side checks alone cannot protect financial operations from manipulation.

These operations must ultimately be validated and processed by trusted backend functions, with atomic database updates and appropriate authorization.

7. Referral System

GoldPlay's normal referral system is separate from optional referral-related tasks.

The core referral system manages referral relationships and referral settings.

Optional tasks, such as inviting a specified number of friends, must remain independently manageable through the Tasks module. They must not be hard-coded into the core referral system.

8. Deployment

Current hosting:

GitHub Pages

The Admin Panel is intended to remain hosted separately from the public GoldPlay website.

Deployment URL:

https://stackorbitstudio.github.io/GOLDPLAY-ADMIN-PANEL/

9. Development and Verification Status

The repository has received updates to several administrative modules, including:

- Authentication
- Dashboard
- User management
- Wallet
- Withdrawals
- Rates
- Settings
- Referrals
- Notifications
- Reports
- Tasks
- Task history
- Games
- Game history
- Debug diagnostics

These updates have been committed and individually checked against the GitHub repository.

However, a successful code commit does not establish that every feature has been tested against the live Firebase project.

Remaining verification includes:

- Live Firebase authentication tests
- Firestore Security Rules audit
- Backend reward and financial operation security
- Cross-checking website and Admin Panel database contracts
- End-to-end testing of administrative workflows
- Mobile compatibility testing

10. Important Development Rules

- Preserve the approved GoldPlay design and visual identity.
- Do not change layouts, colors or styling without authorization.
- Keep the Admin Panel connected to the correct shared Firebase project.
- Maintain the single-authorized-Gmail restriction.
- Verify administrator permissions on every protected page.
- Keep optional referral tasks separate from the core referral system.
- Do not trust client-side coin, reward or withdrawal calculations.
- Test changes before declaring a feature production-ready.

---

Project: GoldPlay Admin Panel
Organization: StackOrbit Studio
Repository: "GOLDPLAY-ADMIN-PANEL"
Status: Under development and security verification.
