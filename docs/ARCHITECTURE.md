# System Architecture

## Overview

Hidaya 360 follows a modern, serverless-first architecture leveraging Next.js for the frontend and API layer, and Supabase for the backend infrastructure (Database, Auth, Realtime).

## C4 Context Diagram

```mermaid
C4Context
    title System Context Diagram for Hidaya 360

    Person(user, "Investor", "A user seeking Shariah-compliant investment advice")
    Person(admin, "Relationship Manager", "Bank staff managing client portfolios")

    System_Boundary(hidaya, "Hidaya 360 Platform") {
        System(webapp, "Web Application", "Next.js 14 App Router")
        SystemDb(database, "Database", "Supabase PostgreSQL")
        System(auth, "Authentication", "Supabase Auth")
    }

    System_Ext(market_data, "Market Data API", "Alpha Vantage / Yahoo Finance")
    System_Ext(email, "Email Service", "Supabase / SMTP")

    Rel(user, webapp, "Uses", "HTTPS")
    Rel(admin, webapp, "Manages", "HTTPS")
    Rel(webapp, database, "Reads/Writes", "PostgREST / SQL")
    Rel(webapp, auth, "Authenticates", "JWT")
    Rel(webapp, market_data, "Fetches Prices", "REST API")
    Rel(auth, email, "Sends Emails", "SMTP")
```

## Container Diagram

```mermaid
C4Container
    title Container Diagram

    Person(user, "User", "Browser")

    Container_Boundary(app, "Next.js Application") {
        Container(client, "Client Components", "React", "Interactive UI (Forms, Charts)")
        Container(server, "Server Components", "React", "Data Fetching, SEO")
        Container(api, "API Routes", "Next.js API", "Backend Logic, Proxy")
    }

    Container_Boundary(supabase, "Supabase PaaS") {
        ContainerDb(db, "PostgreSQL", "Relational DB", "Stores Users, Products, Portfolios")
        Container(auth, "GoTrue", "Auth Service", "Handles Signups, Logins")
        Container(realtime, "Realtime", "WebSockets", "Live Updates")
    }

    Rel(user, client, "Interacts", "HTTPS")
    Rel(client, api, "Calls", "JSON/HTTPS")
    Rel(server, db, "Queries", "Supabase JS Client")
    Rel(api, db, "Queries", "Supabase JS Client")
    Rel(client, auth, "Authenticates", "Supabase JS Client")
```

## Key Components

### 1. Frontend (Next.js)
- **App Router**: Uses the latest Next.js 14 routing for better performance and layout management.
- **Server Actions**: Handles form submissions and data mutations securely on the server.
- **Tailwind CSS**: Utility-first styling for rapid UI development.

### 2. Backend (Supabase)
- **PostgreSQL**: The core relational database.
- **Row Level Security (RLS)**: Ensures users can only access their own data.
- **Edge Functions**: (Optional) For complex logic that needs to run closer to the user.

### 3. External Services
- **Alpha Vantage**: Used for fetching real-time stock market data for the dashboard.
