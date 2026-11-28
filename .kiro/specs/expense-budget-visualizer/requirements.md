# Requirements Document

## Introduction

The Expense & Budget Visualizer is a client-side web application that lets users record daily spending transactions, view a running total balance, browse a sortable and deletable transaction history, and see a pie chart breakdown of spending by category. All data is persisted in the browser's Local Storage with no backend server required. The application is implemented in plain HTML, CSS, and Vanilla JavaScript using Chart.js (loaded from CDN) for charting.

This document formalizes the requirements for the existing implementation so the codebase can be reviewed against verifiable acceptance criteria.

---

## Glossary

- **App**: The Expense & Budget Visualizer single-page web application (`index.html`).
- **Transaction**: A single spending record containing an Item Name, an Amount (in IDR), and a Category.
- **Category**: A label grouping transactions. Default categories are Food, Transport, and Fun. Users may add custom categories.
- **Balance**: The running total of all transaction amounts currently stored.
- **Chart**: The pie chart rendered by Chart.js showing spending totals per category.
- **Local_Storage**: The browser's `localStorage` API used as the sole persistence layer.
- **Transaction_List**: The scrollable `<ul>` element that displays all recorded transactions.
- **Sort_Control**: The `<select>` dropdown that controls the display order of the Transaction_List.
- **Theme**: The active color scheme — either `light` or `dark`.
- **Custom_Category**: A user-defined category name added at runtime beyond the three default categories.

---

## Requirements

### Requirement 1: Technology Stack and Project Structure

**User Story:** As a developer, I want the app built with only HTML, CSS, and Vanilla JavaScript so that it runs in any modern browser without a build step or server.

#### Acceptance Criteria

1. THE App SHALL be implemented using HTML for structure, CSS for styling, and Vanilla JavaScript with no JavaScript frameworks (such as React or Vue).
2. THE App SHALL require no backend server and SHALL be fully functional when `index.html` is opened directly in a browser.
3. THE App SHALL contain exactly one CSS file located inside the `css/` directory.
4. THE App SHALL contain exactly one JavaScript file located inside the `js/` directory.
5. THE App SHALL load and operate correctly in current stable versions of Chrome, Firefox, Edge, and Safari.

---

### Requirement 2: Data Persistence via Local Storage

**User Story:** As a user, I want my transactions and preferences saved automatically so that my data is still there when I reopen the browser.

#### Acceptance Criteria

1. THE App SHALL store all transaction data exclusively in Local_Storage using a dedicated key (`ebv_transactions`).
2. THE App SHALL store all custom category data exclusively in Local_Storage using a dedicated key (`ebv_categories`).
3. THE App SHALL store the active Theme preference in Local_Storage using a dedicated key (`ebv_theme`).
4. WHEN the App is loaded, THE App SHALL read all data from Local_Storage and restore the previous session state before the first render.
5. WHEN a Transaction is added or deleted, THE App SHALL immediately update Local_Storage so the change survives a page reload.
6. IF Local_Storage is unavailable or a parse error occurs, THEN THE App SHALL fall back to an empty default state without throwing an unhandled error.

---

### Requirement 3: Add Transaction Form

**User Story:** As a user, I want to enter a transaction with an item name, amount, and category so that I can record what I spent money on.

#### Acceptance Criteria

1. THE App SHALL provide a form with three fields: Item Name (text), Amount (numeric, in IDR), and Category (dropdown).
2. WHEN the form is submitted with all fields filled and Amount greater than zero, THE App SHALL add the Transaction to storage and immediately re-render the Balance, Transaction_List, and Chart.
3. WHEN the form is submitted successfully, THE App SHALL reset all form fields to their empty/default state.
4. IF the form is submitted with one or more empty fields, THEN THE App SHALL display an inline error message and SHALL NOT add a Transaction.
5. IF the Amount field contains a value that is not a number or is less than or equal to zero, THEN THE App SHALL display an inline error message and SHALL NOT add a Transaction.
6. WHEN a validation error message is displayed, THE App SHALL make it accessible to screen readers via an element with `role="alert"`.

---

### Requirement 4: Total Balance Display

**User Story:** As a user, I want to see my total spending at a glance so that I know how much I have recorded in total.

#### Acceptance Criteria

1. THE App SHALL display the Balance prominently at the top of the page in a visually distinct card.
2. THE Balance SHALL equal the arithmetic sum of the Amount values of all current Transactions.
3. WHEN a Transaction is added or deleted, THE App SHALL update the Balance display immediately without a page reload.
4. THE App SHALL format the Balance as Indonesian Rupiah (IDR) using `Intl.NumberFormat` with locale `id-ID`.

---

### Requirement 5: Transaction List

**User Story:** As a user, I want to browse all my transactions and remove ones I no longer need so that I can keep my records accurate.

#### Acceptance Criteria

1. THE App SHALL render all Transactions in the Transaction_List, each showing the Item Name, Category badge (color-coded), and formatted Amount.
2. WHEN no Transactions exist, THE App SHALL display an empty-state message in place of the Transaction_List items.
3. THE Transaction_List SHALL be scrollable when the number of items exceeds its visible area.
4. WHEN the user clicks the delete button for a Transaction, THE App SHALL remove that Transaction from storage and immediately re-render the Balance, Transaction_List, and Chart.
5. THE App SHALL provide an accessible label on each delete button identifying the Transaction being deleted (e.g., `aria-label="Delete <item name>"`).

---

### Requirement 6: Sort Transactions

**User Story:** As a user, I want to sort the transaction list so that I can view my spending in the order most useful to me.

#### Acceptance Criteria

1. THE App SHALL provide a Sort_Control with four options: Newest first (default), Amount: high to low, Amount: low to high, and Category (A–Z).
2. WHEN the Sort_Control value changes, THE App SHALL immediately re-render the Transaction_List in the selected order without modifying the underlying stored data.
3. WHILE the "Newest first" option is selected, THE App SHALL order transactions by descending insertion time (most recently added first).
4. WHILE the "Category (A–Z)" option is selected, THE App SHALL order transactions by category name in ascending alphabetical order.

---

### Requirement 7: Spending by Category Pie Chart

**User Story:** As a user, I want a pie chart of my spending by category so that I can quickly see where most of my money goes.

#### Acceptance Criteria

1. THE App SHALL render a pie Chart using Chart.js that shows one slice per category for which at least one Transaction exists.
2. THE Chart SHALL calculate each slice's value as the sum of all Transaction amounts in that category.
3. WHEN Transactions are added or deleted, THE App SHALL update the Chart immediately to reflect the new totals.
4. WHEN no Transactions exist, THE App SHALL hide the Chart canvas and display an empty-state message in its place.
5. WHEN at least one Transaction exists, THE App SHALL show the Chart canvas and hide the empty-state message.
6. THE Chart SHALL assign a consistent color to each category, using the same color palette used for category badges in the Transaction_List.
7. IF Chart.js fails to load from CDN, THEN THE App SHALL not throw an unhandled error and SHALL continue to function for all non-chart features.

---

### Requirement 8: Category Management

**User Story:** As a user, I want to choose from default categories and add my own so that I can categorize transactions to match my spending habits.

#### Acceptance Criteria

1. THE App SHALL pre-populate the Category dropdown with three default categories: Food, Transport, and Fun.
2. THE App SHALL provide a form to add a Custom_Category by entering a name and confirming.
3. WHEN a Custom_Category is added, THE App SHALL append it to the Category dropdown and persist it in Local_Storage.
4. IF the custom category input is empty when submitted, THEN THE App SHALL display an error message and SHALL NOT add the category.
5. IF the custom category name already exists (case-insensitive), THEN THE App SHALL display an error message and SHALL NOT add a duplicate.
6. WHEN a Custom_Category is successfully added, THE App SHALL automatically select it in the Category dropdown and clear the custom category input field.
7. THE App SHALL assign a consistent color to each category (default and custom) based on its index in the combined category list, cycling through the color palette when the number of categories exceeds the palette size.

---

### Requirement 9: Dark / Light Mode Toggle

**User Story:** As a user, I want to switch between dark and light mode so that the app is comfortable to use in different lighting conditions.

#### Acceptance Criteria

1. THE App SHALL provide a toggle button in the header to switch between light and dark Theme.
2. WHEN the Theme is set to dark, THE App SHALL apply dark-mode CSS custom properties by setting `data-theme="dark"` on the root `<html>` element.
3. WHEN the Theme is set to light, THE App SHALL apply light-mode CSS custom properties by removing or setting `data-theme` to a non-dark value on the root `<html>` element.
4. WHEN the Theme changes, THE App SHALL update the Chart legend text color to remain readable against the new background.
5. WHEN the App is first loaded with no saved Theme preference, THE App SHALL apply the Theme that matches the user's OS-level `prefers-color-scheme` media query.
6. WHEN the App is first loaded with a saved Theme preference, THE App SHALL restore that saved Theme, overriding the OS preference.
7. THE toggle button SHALL update its icon to reflect the current Theme (moon icon for light mode, sun icon for dark mode).

---

### Requirement 10: Accessibility and Responsive Layout

**User Story:** As a user, I want the app to be easy to read and use on both desktop and mobile devices so that I can record expenses wherever I am.

#### Acceptance Criteria

1. THE App SHALL use a single-column, centered layout with a maximum width that keeps content readable on small screens.
2. THE App SHALL be usable on mobile viewports (320px and above) without horizontal scrolling.
3. THE App SHALL declare `<meta name="viewport" content="width=device-width, initial-scale=1.0">` to enable correct scaling on mobile devices.
4. WHEN the viewport width is 600px or greater, THE App SHALL apply additional padding and larger heading sizes via a responsive CSS breakpoint.
5. THE App SHALL provide `aria-label` or equivalent accessible names on interactive controls that do not have visible text labels (e.g., the theme toggle button, the chart canvas, delete buttons).
6. THE App SHALL mark live regions that update dynamically (e.g., the balance display) with `aria-live="polite"` so screen readers announce changes.
