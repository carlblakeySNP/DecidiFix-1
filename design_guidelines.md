# Decidifi Design Guidelines

## Design Approach: Professional SaaS Decision Platform

**Selected Framework:** Clean, data-focused design system inspired by Linear + Notion
**Rationale:** Decidifi is a structured decision-making tool requiring clarity, trustworthiness, and efficient data presentation. The design must support complex scorecard workflows while maintaining visual simplicity.

---

## Core Design Principles

1. **Data Clarity First** - Scorecards, criteria, and ratings must be immediately scannable
2. **Professional Trustworthiness** - Users are making important life decisions; design must inspire confidence
3. **Workflow Efficiency** - Multi-step scorecard creation should feel smooth and guided
4. **Visual Hierarchy** - Clear distinction between navigation, content, and actions

---

## Typography System

**Font Families:**
- Primary: Inter (via Google Fonts) - Clean, professional, excellent readability
- Headings: Inter SemiBold/Bold (600/700)
- Body: Inter Regular/Medium (400/500)
- Data/Numbers: Inter Medium (500) - for scores and metrics

**Type Scale:**
- Hero Headlines: text-4xl to text-5xl, font-bold
- Section Headers: text-2xl to text-3xl, font-semibold
- Card Titles: text-lg, font-semibold
- Body Text: text-base, font-normal
- Labels/Metadata: text-sm, font-medium
- Scorecard Criteria: text-base, font-medium
- Score Values: text-xl to text-2xl, font-semibold (for visual prominence)

---

## Layout System

**Spacing Primitives:** Use Tailwind units of **2, 4, 6, 8, 12, 16** consistently
- Component padding: p-4 to p-8
- Section spacing: py-12 to py-16
- Card gaps: gap-4 to gap-6
- Element margins: m-2 to m-4

**Grid System:**
- Dashboard cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Scorecard library: grid-cols-1 md:grid-cols-2 lg:grid-cols-4 (compact cards)
- Criteria lists: Single column with clear dividers
- Admin tables: Full-width responsive tables with horizontal scroll on mobile

**Container Strategy:**
- Full-width app: No max-width on main container
- Content areas: max-w-7xl for reading comfort
- Scorecard builder: max-w-5xl centered
- Forms: max-w-md centered

---

## Component Library

### Navigation
- **Top Navigation Bar:** Sticky header with logo left, main nav center, user profile/CTA right
- **Sidebar (Dashboard):** Collapsible left sidebar (280px expanded) with icon + label navigation
- **Breadcrumbs:** Show user's location in multi-step scorecard flows

### Cards & Containers
- **Scorecard Library Cards:** Compact cards with icon, title, category tag, brief description
- **Dashboard Stats Cards:** Large numbers with labels, subtle background treatment
- **Scorecard Builder Panels:** Clean white cards with subtle borders, clear section headers
- **Criteria Rows:** Alternating subtle background for scannability, clear dividers

### Forms & Inputs
- **Text Inputs:** Clean borders, focus states with subtle shadow, generous padding (p-3)
- **Rating Inputs:** Custom 0-10 scale slider or button group for scorecard ratings
- **Contributor Weights:** Number input with percentage display, visual weight indicator
- **Dropdowns:** Native-styled selects with custom arrow icon

### Data Display
- **Score Tables:** Clean bordered tables with alternating row backgrounds
- **Progress Indicators:** Simple progress bars for completion status
- **Comparison Views:** Side-by-side option cards with highlighted winner
- **Results Summary:** Large score displays with supporting breakdown

### Buttons & Actions
- **Primary CTA:** Solid background, medium size (px-6 py-3), font-semibold
- **Secondary:** Outlined style with hover fill
- **Tertiary:** Text-only with subtle hover background
- **Icon Buttons:** Square or circular, consistent sizing (h-10 w-10)

### Overlays
- **Modals:** Centered with backdrop blur, max-w-lg to max-w-2xl depending on content
- **Payment Checkout:** Full-screen modal for Stripe integration
- **Confirmation Dialogs:** Compact modals with clear action buttons

---

## Page-Specific Layouts

### Marketing Landing Page
- **Hero Section:** Large headline (text-5xl), subheadline, dual CTA buttons (Start Free Trial + View Demo), hero image/illustration showing scorecard interface
- **Features Section:** 3-column grid highlighting key benefits (Clarity, Structure, Confidence)
- **Process Section:** Step-by-step visual walkthrough with numbered steps
- **Decision Categories:** Visual grid of Personal/Professional/Life with icons
- **Pricing Section:** 2-column comparison (Single vs Unlimited)
- **FAQ:** Accordion-style expandable questions
- **Footer:** Rich footer with quick links, contact info, charity information

### Dashboard Pages
- **Stats Overview:** 4-column stats grid (Active Scorecards, Subscription Status, Decisions Made, etc.)
- **Quick Actions:** Prominent "Create New Scorecard" card
- **Recent Scorecards:** Table/list view with edit/continue actions
- **Sidebar Navigation:** My Scorecards, Scorecard Library, Subscription, Settings

### Scorecard Library
- **Category Filters:** Top row with Personal/Professional/Life tabs or dropdown
- **Search Bar:** Prominent search with live filtering
- **Scorecard Grid:** 4-column responsive grid of compact cards
- **Card Design:** Icon/illustration, title, category badge, "Use Scorecard" button

### Scorecard Builder (Multi-Step)
- **Progress Indicator:** Top stepper showing current step in flow
- **Step 1 - Setup:** Decision title, Quick-View vs In-Depth selection
- **Step 2 - Contributors:** Add decision-makers with weight sliders
- **Step 3 - Criteria:** Select/weight criteria (checkboxes + weight inputs)
- **Step 4 - Options:** Add candidates/options to evaluate
- **Step 5 - Rating:** Grid/table of criteria vs options with rating inputs
- **Step 6 - Results:** Calculated scores, comparison charts, export button

### Admin Dashboard
- **Sidebar Navigation:** Users, Scorecards, Subscriptions, Settings
- **Data Tables:** Sortable columns, search/filter, pagination, row actions
- **User Management:** Table with email, status, subscription type, actions
- **Scorecard Management:** CRUD interface for library scorecards

---

## Images

**Hero Image:** Large, professional illustration or high-quality photo showing someone confidently making a decision (person at crossroads, or abstract scorecard visualization). Place in hero section taking 50% width on desktop, full-width on mobile.

**Feature Section Icons:** Simple, modern line icons for each benefit (clarity = checklist icon, structure = grid icon, confidence = star/badge icon)

**Process Section Graphics:** Clean step-by-step illustrations showing scorecard creation flow

**Category Icons:** Custom icons for Personal (heart/home), Professional (briefcase), Life (compass/map)

---

## Animations

**Minimal approach - use only for:**
- Smooth page transitions (fade in content on load)
- Loading states (subtle spinner for async actions)
- Hover states on cards (slight lift with shadow)
- Modal open/close (scale + fade)
- No scroll-triggered animations or complex effects