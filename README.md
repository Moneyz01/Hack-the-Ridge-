# Hack-the-Ridge-
// FreshShare helps grocery stores rescue surplus food before it goes to waste. Stores log stock and expiration dates, then turn eligible items into pickup offers for local food banks. Food banks can accept or decline, track pickups in progress, and confirm completed collections. By connecting inventory, pickup coordination, and donation history, FreshShare makes food rescue easier to organize and its community impact easier to see.

What the prototype does
Store and food-bank views: Stores create donation offers; food banks review incoming items and manage their pickup status.
Stock inventory: Tracks item, category, quantity, package weight, notes, and expiration date. In-app reminders cover upcoming expiry windows.
List for pickup: Prefills a donation form from an inventory item and includes its expiration date. The store reviews and submits it.
Pickup workflow: Food banks accept or decline offers, mark pickup in progress, then confirm collection. An animated truck indicates an active pickup.
Impact and records: Calculates donated weight, estimates meals, separates active pickups from donation history, and supports CSV export.
Convenience features: Search and filters, saved drafts, notifications, store profile image, and customizable display settings.
How the code is organized
index.html defines the app’s pages, forms, navigation, and dashboards.
styles.css provides responsive layouts, themes, and UI styling.
script.js handles inventory and donation workflows, validation, calculations, notifications, and browser storage.
estimated-impact.png is the impact illustration.
Important pitch caveat: This is a front-end prototype. Its records are saved in the current browser, not shared between stores and food banks through a live server; expiry reminders also require the app to be open. A production version would need a secure shared backend and real notification delivery.
