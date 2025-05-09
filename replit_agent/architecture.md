# Architecture Overview

## 1. Overview

ProTradeOption is a web-based trading platform that offers users the ability to trade various financial assets including cryptocurrencies. The application provides real-time market data, account management, social trading features, and financial operations including deposits and withdrawals.

The system is built as a full-stack JavaScript/TypeScript application with a clear separation between client and server components. It uses a modern React frontend with a Node.js Express backend and PostgreSQL database for data persistence.

## 2. System Architecture

The application follows a client-server architecture with the following high-level components:

```
ProTradeOption
├── Client (React)
├── Server (Express)
├── Shared (Common types/schemas)
└── Database (PostgreSQL via Drizzle ORM)
```

### 2.1 Frontend Architecture

The frontend is built with React and uses a modern stack including:

- **React** for UI components
- **Zustand** for state management
- **TailwindCSS** for styling
- **React Query** for data fetching
- **Shadcn UI** components for consistent design
- **React Hook Form** with Zod for form validation
- **Wouter** for client-side routing
- **Lucide React** for icons
- **Framer Motion** for animations

The frontend follows a component-based architecture with reusable UI components and custom hooks for business logic. State management is centralized using Zustand stores.

### 2.2 Backend Architecture

The backend is built with Express.js and Node.js using:

- **Express** for the HTTP server and API routes
- **Drizzle ORM** for database interactions
- **JWT** for authentication
- **WebSocket** for real-time data updates
- **Zod** for validation

The backend follows a service-oriented architecture with clear separation between route handlers and business logic implemented in service classes.

### 2.3 Database Architecture

The application uses PostgreSQL for data persistence with:

- **Drizzle ORM** for type-safe database operations
- **Drizzle Schema** for defining the database schema
- **Neon Serverless Postgres** for database connectivity

## 3. Key Components

### 3.1 Client Components

#### 3.1.1 State Management

Multiple Zustand stores manage application state:

- **`auth-store.ts`**: Handles user authentication state and session management
- **`trade-store.ts`**: Manages trading state, market data, and active trades
- **`settings-store.ts`**: Manages user preferences and application settings
- **`admin-store.ts`**: Handles admin panel state

#### 3.1.2 Key Pages

- **Landing Page**: Marketing page for non-authenticated users
- **Trade Page**: Main trading interface with chart and trading controls
- **Finances Page**: Deposit and withdrawal management
- **Cabinet Page**: User profile and settings
- **Active Trades**: Monitor and manage open positions
- **Trade History**: View past trading activity

#### 3.1.3 Internationalization

The application supports multiple languages through a custom i18n implementation, as evidenced by language-specific page components (`ru.tsx`, `en.tsx`, etc.).

### 3.2 Server Components

#### 3.2.1 API Routes

The server exposes several API endpoints organized by domain:

- **Authentication routes**: User login/registration
- **Trading routes**: Asset management, trade execution
- **Payment routes**: Deposit and withdrawal operations
- **Referral routes**: Referral program management
- **Admin routes**: Administrative functions

#### 3.2.2 Service Layer

Business logic is encapsulated in service classes:

- **`AuthService`**: Authentication and session management
- **`UserService`**: User account operations
- **`TradeService`**: Trading operations
- **`StatisticsService`**: User statistics management
- **`CopyTradeService`**: Social trading functionality
- **`PayeerService`** and **`NOWPaymentsService`**: Payment processing

#### 3.2.3 WebSocket Server

A WebSocket server is implemented for real-time data updates including:
- Asset price updates
- Trade status notifications
- Account balance updates

### 3.3 Shared Components

The `shared` directory contains code used by both client and server:

- **Data schemas** using Drizzle and Zod for type validation
- **Type definitions** for entities like Users, Trades, and Assets
- **Constants** for application-wide reference values

## 4. Data Flow

### 4.1 Authentication Flow

1. User submits credentials via login/register form
2. Server validates credentials against the database
3. On success, JWT tokens (access + refresh) are generated and returned
4. Client stores tokens and includes them in subsequent requests
5. Token refresh occurs automatically when the access token expires

### 4.2 Trading Flow

1. Client receives real-time asset prices through WebSocket connection
2. User initiates a trade with parameters (asset, amount, direction, etc.)
3. Server validates the trade request and user's available balance
4. Trade is created and stored in the database
5. WebSocket notifications are sent to update client state
6. Trade is automatically resolved at expiry time
7. Balance is updated based on trade outcome

### 4.3 Payment Flow

Multiple payment providers are integrated:

1. **Crypto payments** via NOWPayments:
   - Generate payment address
   - Monitor transaction status
   - Credit user account on confirmation

2. **Card/Bank payments** via Payeer:
   - Redirect to payment processor
   - Process payment callback
   - Update user balance on successful payment

### 4.4 Referral System Flow

1. User generates a referral code
2. New users register using the referral code
3. System creates a referral relationship between users
4. Referrer earns rewards based on referral activity
5. Statistics and rewards are tracked and displayed

## 5. External Dependencies

### 5.1 Payment Processors

- **NOWPayments**: Cryptocurrency payment processing
- **Payeer**: Fiat currency payment processing

### 5.2 Financial Data

The system appears to use simulated financial data for development/testing, but is designed to potentially integrate with real market data providers.

### 5.3 Frontend Libraries

- **@devexperts/dxcharts-lite**: Advanced charting library
- **@stripe/react-stripe-js**: Stripe payment UI components
- **@tanstack/react-query**: Data fetching and caching
- **@radix-ui** components: UI primitives

### 5.4 Backend Dependencies

- **@neondatabase/serverless**: Serverless PostgreSQL client
- **jsonwebtoken**: JWT token generation and validation
- **drizzle-orm**: Type-safe ORM for database operations

## 6. Deployment Strategy

The application is configured for deployment on Replit, as evidenced by the `.replit` configuration file. The deployment process includes:

### 6.1 Build Process

1. Client-side code is built using Vite
2. Server-side code is bundled with esbuild
3. Static assets are served from the `dist/public` directory

### 6.2 Database Migrations

Database schema changes are managed through Drizzle migrations:
- `drizzle-kit push` for schema updates
- Custom migration scripts for data transformations

### 6.3 Environment Configuration

The application uses environment variables for configuration:
- `DATABASE_URL`: PostgreSQL connection string
- `SESSION_SECRET`: Secret for session management
- `JWT_SECRET` and `JWT_REFRESH_SECRET`: Secrets for JWT tokens
- `JWT_ACCESS_EXPIRATION` and `JWT_REFRESH_EXPIRATION`: Token lifetimes

### 6.4 Scalability Considerations

The application uses a deployment target of "autoscale" in the Replit configuration, suggesting it's designed to automatically scale based on load.

## 7. Security Considerations

### 7.1 Authentication Security

- JWT tokens with separate access and refresh tokens
- Configurable token expiration
- Secure password storage (hashing is implied but not explicitly visible in the code)

### 7.2 API Security

- Input validation using Zod schemas
- JWT-based authorization middleware for protected endpoints

### 7.3 Payment Security

- Reliance on third-party payment processors for secure handling of payment information
- Separation of real and demo balances to prevent accidental fund operations

## 8. Data Backup Strategy

The application includes a backup system for critical data:
- `BackupManager` service for creating data backups
- Automated backup intervals for user data
- Backup tables for users and trades

## 9. Performance Optimization

- Client-side data caching with React Query
- Optimistic UI updates for responsive user experience
- WebSocket for real-time updates to minimize HTTP requests
- Performance mode toggle in user settings