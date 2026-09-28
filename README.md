# FinFlow — Elegant Daily Expense Tracker

FinFlow is a simple, modern, and high-fidelity Daily Expense Tracker single-page application. Designed with a dark-mode first glassmorphism UI, it provides real-time transaction logging, dynamic budget analytics, interactive SVG charting, and local data persistence.



*Alternatively, you can simply double-click the `index.html` file in your system's file explorer to run it directly from the local file system.*

---

## ✨ Features

- **Dynamic Stats Panel**:
  - **Total Spent**: Live summation of your expenses.
  - **Transactions Count**: Overall tracker of your spending frequency.
  - **Top Category**: Automatically displays the category where you spend the most.
  - **Monthly Budget**: Tracks your remaining allowance with a responsive, color-coded progress bar (warning yellow at 80% capacity, danger red glow at 100%). Inline edit overlay lets you modify your budget limit on-the-fly.
- **Custom-Themed Category Selector**:
  - Fully responsive custom dropdown displaying emojis and titles.
  - Category-specific hover highlights (e.g., orange for Food, pink for Shopping, teal for Travel) that make selection intuitive.
  - Visually hidden input for native browser validation support.
- **Spending Analysis Donut Chart**:
  - Dynamic SVG donut chart rendering category segments proportionally.
  - Generates interactive, color-coded legends with percentages.
- **Real-Time Log Filters**:
  - Search bar to filter transactions by description instantly.
  - Category filter dropdown to isolate specific types of expenditure.
- **Aesthetic UX**:
  - Smooth slide-in entries for new items.
  - Fade-and-shrink animations when transaction records are deleted.
  - Full data synchronization using standard `localStorage` so your data persists on refresh.

---

## 🛠️ Built With

- **HTML5**: Semantic document structure.
- **Vanilla CSS3**: Design system tokens, flexbox/grid layout, custom scrollbars, and keyframe animations.
- **Vanilla JavaScript**: State control, local storage syncing, custom dropdown events, and SVG path calculations.
- **Lucide Icons**: Vector iconography.
