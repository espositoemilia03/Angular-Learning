
# Tech & Goods Store - Mini E-Commerce App
    
    A feature-rich mini e-commerce catalog and shopping cart application built
  with **Angular 22** and **TypeScript**.  
    It provides real-time multi-criteria product filtering, responsive shopping
  cart drawer interactions, quantity controls, and live price calculations.
    
    
##  Features
    
    - **Product Catalog Grid**: Displays items with categories, prices, stock
  availability, and icons.
    - **Real-Time Search**: Filters products instantly as you type in the search
  bar.
    - **Category Filter Pills**: Filter items by category (*Tech*, *Books*,
  *Lifestyle*, or *All*).
    - **Interactive Shopping Cart**:
      - Slide-out side drawer modal.
      - Increment/decrement item quantities or remove them.
      - Live calculation of total items and total checkout price.
    - **Stock Management**: Out-of-stock items are visually disabled and cannot be
  added to the cart.
    - **Checkout Flow**: Simulates order placement with a confirmation alert.
    
    
##  Core Concepts & Architecture
    
    - **State Management**: Reactive cart and catalog state handled with
  TypeScript getters and array methods (`reduce`, `filter`, `find`).
    - **Complex Data Models**: Strongly-typed TypeScript interfaces (`Product`,
  `CartItem`).
    - **Template Control Flow**: Modern `@for`, `@empty`, and `@if` / `@else`
  syntax.
    - **Event Handling**: Modal backdrop click detection with event propagation
  prevention (`$event.stopPropagation()`).
    - **Modern CSS**: CSS Grid, Flexbox, backdrop blur/overlay, transitions, and
  hover animations.


##  Getting Started

    ### Prerequisites

    Ensure you have the following installed:
    - **Node.js**: `v20.x` or higher
    - **Angular CLI**: `npm install -g @angular/cli`

### Installation & Run

    1. Navigate to the project directory:
       ```bash
       cd store-app

  2. Install dependencies:
    npm install

  3. Launch the development server:
    ng serve --open

  4. Navigate to http://localhost:4200 in your web browser.
  ──────
  ##  Project Structure

    src/
    └── app/
        ├── app.ts       # Products catalog, cart state, getters, and checkout
  logic
        ├── app.html     # Storefront grid, search bar, category pills, and cart
  drawer
        └── app.css      # Modern UI styles, grid layouts, and sliding modal
  styles

