# Superhero Surveillance Dashboard 🦹‍♂️

## Project Overview

Build a no-framework, high-performance web app to track, sort, search, and analyze superhero intel from a confidential dataset. Designed for villains with a taste for clean code and slick UX.

## Current Status

### ✅ Completed

1. **Project Setup**
   - `index.html`, `style.css`, `script.js` initialized
   - Base layout: dropdown for page size, search input, table placeholder
   - Fetch implemented to load superhero data from remote JSON source

2. **Basic Rendering Logic**
   - Table renders: image, name, full name, powerstats, race, gender, height, weight, place of birth, alignment
   - Placeholder rows rendered correctly from fetched data

---

## 🔄 TODO - Next Steps

### 1. Pagination System (`pagination.js`)
- [ ] Implement dropdown control with options: 10, 20, 50, 100, All
- [ ] Default page size = 20
- [ ] Dynamically render paginated rows
- [ ] Add navigation (next/prev) or page numbers if needed

### 2. Search Functionality (`search.js`)
- [ ] Filter results interactively as user types
- [ ] Match against `.name` (case-insensitive, substring match)
- [ ] Refactor to allow field-specific search in future (for bonus)

### 3. Sorting Logic (`sort.js`)
- [ ] Enable click-to-sort on each column header
- [ ] Toggle ascending/descending
- [ ] Parse numeric strings like `"100 kg"` correctly
- [ ] Always push empty/missing values to bottom

### 4. Style and Layout (`style.css`)
- [ ] Dark theme or villain-inspired palette
- [ ] Responsive layout using Flexbox or Grid
- [ ] Table styles (hover effect, alignment, column width)
- [ ] Add icons for sort direction (▲ ▼)

---

## 🌟 Bonus Features (Optional)

### 5. Field-Specific Advanced Search
- [ ] Let user specify which field to search (`name`, `alignment`, `race`, etc.)
- [ ] Implement custom operators: `include`, `exclude`, `=`, `!=`, `<`, `>`, `~`

### 6. Detail View (`detailView.js`)
- [ ] Click on a hero row to open full detail modal or sidebar
- [ ] Show large image and extended info (connections, biography, stats)

### 7. URL Syncing (`stateSync.js`)
- [ ] Update URL parameters with current search, sort, page
- [ ] On load, parse URL and restore view state
- [ ] Shareable links for deep views or filters

---

## 🧪 How to Test

### Prerequisites
- Modern browser (Chrome, Firefox, Edge)
- No build tools or installs required — pure HTML/CSS/JS

### Running the App
```bash
# Open directly in browser
open index.html

OR

#node js server
If node js is installed

npx serve .
