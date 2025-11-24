# Decidifi - Decision-Making Platform

## Overview

Decidifi is a professional SaaS application that helps users make structured decisions using scorecards. The platform enables users to evaluate options across multiple criteria, collaborate with contributors, and build confidence in personal, professional, and life decisions. It follows a clean, data-focused design system inspired by Linear and Notion, emphasizing clarity and trustworthiness.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build Tools**
- **React 18** with TypeScript for type-safe component development
- **Vite** as the build tool and dev server for fast HMR and optimized production builds
- **Wouter** for lightweight client-side routing
- **TanStack Query v5** for server state management, caching, and data synchronization

**UI Component System**
- **shadcn/ui** component library using Radix UI primitives for accessible, unstyled components
- **Tailwind CSS** for utility-first styling with custom design tokens
- **Class Variance Authority (CVA)** for managing component variants
- Custom design system following the "new-york" style with neutral base colors

**Design Philosophy**
- Professional SaaS aesthetic with data clarity as the primary focus
- Inter font family for clean, readable typography
- Consistent spacing primitives (2, 4, 6, 8, 12, 16px units)
- Custom CSS variables for theme-aware colors and elevations
- Responsive grid layouts optimized for dashboard cards, scorecard libraries, and data tables

### Backend Architecture

**Runtime & Framework**
- **Node.js** with ES modules
- **Express.js** for HTTP server and API routes
- Separate entry points for development (`index-dev.ts`) and production (`index-prod.ts`)

**API Design**
- RESTful API architecture with route handlers in `server/routes.ts`
- Authentication middleware protecting all user-specific endpoints
- Organized by resource: scorecards, scorecard-library, subscriptions, admin routes
- JSON request/response format with standard HTTP status codes

**Development vs Production**
- Development mode integrates Vite middleware for HMR and SSR
- Production mode serves pre-built static files from `dist/public`
- Environment-aware configuration through `NODE_ENV`

### Data Layer

**ORM & Database**
- **Drizzle ORM** for type-safe database operations
- **PostgreSQL** via Neon serverless driver with WebSocket support
- Schema-first approach with TypeScript types generated from Drizzle schemas
- Connection pooling for efficient database access

**Schema Organization**
Located in `shared/schema.ts` for use by both client and server:

- **users**: User profiles with admin flags
- **sessions**: Session storage for Replit Auth
- **subscriptions**: Trial, single-scorecard, and unlimited subscription tiers
- **scorecardLibrary**: Pre-built scorecard templates organized by category/subcategory
- **scorecards**: User-created scorecards with status tracking (draft, in-progress, completed)
- **contributors**: Multi-user collaboration support
- **criteria**: Evaluation dimensions for scorecards
- **options**: Choices being compared in a scorecard
- **ratings**: Individual ratings linking contributors, criteria, and options

**Database Migrations**
- Drizzle Kit manages schema migrations in the `migrations` folder
- Push-based workflow: `npm run db:push` syncs schema changes

### Authentication & Authorization

**Authentication Provider**
- **Replit Auth** using OpenID Connect (OIDC) protocol
- OAuth 2.0 flow with discovery endpoint at `replit.com/oidc`
- Passport.js strategy for Express integration

**Session Management**
- Express session middleware with PostgreSQL session store (`connect-pg-simple`)
- 7-day session TTL with secure, HTTP-only cookies
- Session data stored in the `sessions` table

**Authorization Patterns**
- `isAuthenticated` middleware guards protected routes
- Admin-only routes check `user.isAdmin` flag
- User isolation: queries filtered by `userId` from authenticated session

**User Storage**
- `storage.ts` provides abstraction layer for user operations
- Auto-creation of 48-hour trial subscriptions for new users
- Upsert pattern for handling user profile updates

### Subscription System

**Subscription Tiers**
- **Trial**: 48-hour free access for new users
- **Single**: Pay-per-scorecard access to specific templates
- **Unlimited**: Full access to all scorecard templates

**Payment Integration**
- Stripe integration for subscription checkout (references in subscription page)
- Subscription status tracking: active, expired, cancelled
- Template-specific subscriptions link to `scorecardLibraryId`

## External Dependencies

### Third-Party Services

**Authentication**
- **Replit Auth**: OpenID Connect provider for user authentication and identity management

**Database**
- **Neon**: Serverless PostgreSQL database with WebSocket support for edge deployments
- Connection string provided via `DATABASE_URL` environment variable

**Payment Processing**
- **Stripe**: Payment gateway for subscription management (checkout flow referenced in code)
- Stores `stripeSubscriptionId` for subscription tracking

### UI Component Libraries

**Radix UI Primitives**
Comprehensive set of unstyled, accessible components:
- Dialogs, Dropdowns, Popovers, Tooltips
- Form controls: Checkbox, Radio, Select, Slider, Switch
- Navigation: Accordion, Tabs, Menubar, Navigation Menu
- Layout: Collapsible, Separator, Scroll Area
- Feedback: Toast, Progress, Alert Dialog

**Other UI Dependencies**
- **cmdk**: Command palette component for keyboard-driven navigation
- **lucide-react**: Icon library for consistent iconography
- **react-day-picker**: Calendar component for date selection
- **recharts**: Charting library for data visualization
- **vaul**: Drawer component for mobile interfaces
- **embla-carousel-react**: Carousel/slider functionality

### Development Tools

**Build & Development**
- **Vite plugins**: Runtime error overlay, cartographer (Replit-specific), dev banner
- **TypeScript**: Strict mode enabled with path aliases for clean imports
- **PostCSS**: CSS processing with Tailwind and Autoprefixer
- **esbuild**: Production bundling for server code

**Code Quality**
- Path aliases: `@/` for client, `@shared/` for shared schemas
- Centralized type definitions from Drizzle schemas
- React Hook Form with Zod resolvers for form validation

### Asset Management

**Fonts**
- **Google Fonts**: Inter font family (weights 400, 500, 600, 700)

**Static Assets**
- Images stored in `attached_assets/stock_images/`
- Vite alias `@assets` for importing assets in components