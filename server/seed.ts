import { db } from "./db";
import { scorecardLibrary } from "@shared/schema";

const libraryTemplates = [
  // Personal - Family
  {
    title: "Which Family Member to Live With",
    description: "Evaluate living arrangements with different family members",
    category: "personal",
    subcategory: "family",
    type: "quick-view",
    defaultCriteria: [],
    isActive: true,
  },
  {
    title: "Should I Have a Child",
    description: "Make an informed decision about parenthood",
    category: "personal",
    subcategory: "family",
    type: "in-depth",
    defaultCriteria: [],
    isActive: true,
  },
  // Personal - Relationships
  {
    title: "Should I Date This Person",
    description: "Evaluate compatibility and relationship potential",
    category: "personal",
    subcategory: "relationships",
    type: "quick-view",
    defaultCriteria: [],
    isActive: true,
  },
  // Professional - Career
  {
    title: "Which Job Offer to Accept",
    description: "Compare job offers across salary, culture, growth, and more",
    category: "professional",
    subcategory: "career",
    type: "in-depth",
    defaultCriteria: [],
    isActive: true,
  },
  {
    title: "Should I Change Careers",
    description: "Evaluate the pros and cons of a career transition",
    category: "professional",
    subcategory: "career",
    type: "in-depth",
    defaultCriteria: [],
    isActive: true,
  },
  {
    title: "Should I Start My Own Business",
    description: "Assess readiness for entrepreneurship",
    category: "professional",
    subcategory: "career",
    type: "in-depth",
    defaultCriteria: [],
    isActive: true,
  },
  // Professional - Education
  {
    title: "Which College to Attend",
    description: "Compare colleges across academics, cost, location, and culture",
    category: "professional",
    subcategory: "education",
    type: "in-depth",
    defaultCriteria: [],
    isActive: true,
  },
  {
    title: "Should I Pursue Graduate School",
    description: "Evaluate the ROI and impact of advanced degrees",
    category: "professional",
    subcategory: "education",
    type: "in-depth",
    defaultCriteria: [],
    isActive: true,
  },
  // Life - Real Estate
  {
    title: "Which House to Buy",
    description: "Compare properties across price, location, condition, and more",
    category: "life",
    subcategory: "real-estate",
    type: "in-depth",
    defaultCriteria: [],
    isActive: true,
  },
  {
    title: "Should I Rent or Buy",
    description: "Evaluate renting vs buying for your situation",
    category: "life",
    subcategory: "real-estate",
    type: "quick-view",
    defaultCriteria: [],
    isActive: true,
  },
  {
    title: "Which Neighborhood to Live In",
    description: "Compare neighborhoods across safety, amenities, schools, and cost",
    category: "life",
    subcategory: "real-estate",
    type: "quick-view",
    defaultCriteria: [],
    isActive: true,
  },
  // Life - Purchasing
  {
    title: "Which Car to Buy",
    description: "Compare vehicles across price, features, reliability, and efficiency",
    category: "life",
    subcategory: "purchasing",
    type: "quick-view",
    defaultCriteria: [],
    isActive: true,
  },
  {
    title: "Which Technology Product to Purchase",
    description: "Evaluate tech products across features, price, and reviews",
    category: "life",
    subcategory: "purchasing",
    type: "quick-view",
    defaultCriteria: [],
    isActive: true,
  },
  // More templates to reach 15+ for good demo
  {
    title: "Should I Relocate to a New City",
    description: "Evaluate the impact of moving to a new location",
    category: "life",
    subcategory: "geography",
    type: "in-depth",
    defaultCriteria: [],
    isActive: true,
  },
  {
    title: "Should I Join This Organization",
    description: "Assess membership in clubs, boards, or community groups",
    category: "life",
    subcategory: "community",
    type: "quick-view",
    defaultCriteria: [],
    isActive: true,
  },
];

async function seed() {
  console.log("Seeding scorecard library...");
  
  for (const template of libraryTemplates) {
    await db.insert(scorecardLibrary).values(template).onConflictDoNothing();
  }
  
  console.log(`Seeded ${libraryTemplates.length} scorecard templates`);
  process.exit(0);
}

seed().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
