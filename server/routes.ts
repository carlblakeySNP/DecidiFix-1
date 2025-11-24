import type { Express } from "express";
import { createServer, type Server } from "http";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import * as schema from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication
  await setupAuth(app);

  // Auth Routes
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Scorecard Library Routes
  app.get("/api/scorecard-library", async (req, res) => {
    try {
      const library = await db
        .select()
        .from(schema.scorecardLibrary)
        .where(eq(schema.scorecardLibrary.isActive, true));
      res.json(library);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // User Scorecards Routes
  app.get("/api/scorecards", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const scorecards = await db
        .select()
        .from(schema.scorecards)
        .where(eq(schema.scorecards.userId, userId))
        .orderBy(desc(schema.scorecards.createdAt));
      res.json(scorecards);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/scorecards/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const scorecard = await db.query.scorecards.findFirst({
        where: and(
          eq(schema.scorecards.id, parseInt(req.params.id)),
          eq(schema.scorecards.userId, userId)
        ),
      });
      if (!scorecard) {
        return res.status(404).json({ error: "Scorecard not found" });
      }
      res.json(scorecard);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/scorecards", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { scorecardLibraryId } = req.body;
      
      // Get the library item to populate title and type
      const libraryItem = await db.query.scorecardLibrary.findFirst({
        where: eq(schema.scorecardLibrary.id, scorecardLibraryId),
      });

      if (!libraryItem) {
        return res.status(404).json({ error: "Library item not found" });
      }

      const [newScorecard] = await db
        .insert(schema.scorecards)
        .values({
          userId,
          scorecardLibraryId,
          title: libraryItem.title,
          type: libraryItem.type as any,
          status: "draft",
          currentStep: 1,
        })
        .returning();

      res.json(newScorecard);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/scorecards/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const [updated] = await db
        .update(schema.scorecards)
        .set(req.body)
        .where(
          and(
            eq(schema.scorecards.id, parseInt(req.params.id)),
            eq(schema.scorecards.userId, userId)
          )
        )
        .returning();

      if (!updated) {
        return res.status(404).json({ error: "Scorecard not found" });
      }

      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/scorecards/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Delete related data first
      await db.delete(schema.ratings).where(
        eq(schema.ratings.scorecardId, parseInt(req.params.id))
      );
      await db.delete(schema.criteria).where(
        eq(schema.criteria.scorecardId, parseInt(req.params.id))
      );
      await db.delete(schema.options).where(
        eq(schema.options.scorecardId, parseInt(req.params.id))
      );
      await db.delete(schema.contributors).where(
        eq(schema.contributors.scorecardId, parseInt(req.params.id))
      );
      
      const [deleted] = await db
        .delete(schema.scorecards)
        .where(
          and(
            eq(schema.scorecards.id, parseInt(req.params.id)),
            eq(schema.scorecards.userId, userId)
          )
        )
        .returning();

      if (!deleted) {
        return res.status(404).json({ error: "Scorecard not found" });
      }

      res.json({ message: "Scorecard deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Contributors Routes
  app.get("/api/scorecards/:id/contributors", isAuthenticated, async (req: any, res) => {
    try {
      const contributors = await db
        .select()
        .from(schema.contributors)
        .where(eq(schema.contributors.scorecardId, parseInt(req.params.id)));
      res.json(contributors);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/scorecards/:id/contributors", isAuthenticated, async (req: any, res) => {
    try {
      const [contributor] = await db
        .insert(schema.contributors)
        .values({
          scorecardId: parseInt(req.params.id),
          ...req.body,
        })
        .returning();
      res.json(contributor);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/scorecards/:scorecardId/contributors/:id", isAuthenticated, async (req: any, res) => {
    try {
      const [updated] = await db
        .update(schema.contributors)
        .set(req.body)
        .where(eq(schema.contributors.id, parseInt(req.params.id)))
        .returning();
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/scorecards/:scorecardId/contributors/:id", isAuthenticated, async (req: any, res) => {
    try {
      const [deleted] = await db
        .delete(schema.contributors)
        .where(eq(schema.contributors.id, parseInt(req.params.id)))
        .returning();
      res.json(deleted);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Criteria Routes
  app.get("/api/scorecards/:id/criteria", isAuthenticated, async (req: any, res) => {
    try {
      const criteria = await db
        .select()
        .from(schema.criteria)
        .where(eq(schema.criteria.scorecardId, parseInt(req.params.id)));
      res.json(criteria);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/scorecards/:id/criteria", isAuthenticated, async (req: any, res) => {
    try {
      const [criterion] = await db
        .insert(schema.criteria)
        .values({
          scorecardId: parseInt(req.params.id),
          ...req.body,
        })
        .returning();
      res.json(criterion);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/scorecards/:scorecardId/criteria/:id", isAuthenticated, async (req: any, res) => {
    try {
      const [updated] = await db
        .update(schema.criteria)
        .set(req.body)
        .where(eq(schema.criteria.id, parseInt(req.params.id)))
        .returning();
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/scorecards/:scorecardId/criteria/:id", isAuthenticated, async (req: any, res) => {
    try {
      // Delete related ratings first
      await db.delete(schema.ratings).where(
        eq(schema.ratings.criteriaId, parseInt(req.params.id))
      );
      
      const [deleted] = await db
        .delete(schema.criteria)
        .where(eq(schema.criteria.id, parseInt(req.params.id)))
        .returning();
      res.json(deleted);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Options Routes
  app.get("/api/scorecards/:id/options", isAuthenticated, async (req: any, res) => {
    try {
      const options = await db
        .select()
        .from(schema.options)
        .where(eq(schema.options.scorecardId, parseInt(req.params.id)));
      res.json(options);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/scorecards/:id/options", isAuthenticated, async (req: any, res) => {
    try {
      const [option] = await db
        .insert(schema.options)
        .values({
          scorecardId: parseInt(req.params.id),
          ...req.body,
        })
        .returning();
      res.json(option);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/scorecards/:scorecardId/options/:id", isAuthenticated, async (req: any, res) => {
    try {
      // Delete related ratings first
      await db.delete(schema.ratings).where(
        eq(schema.ratings.optionId, parseInt(req.params.id))
      );
      
      const [deleted] = await db
        .delete(schema.options)
        .where(eq(schema.options.id, parseInt(req.params.id)))
        .returning();
      res.json(deleted);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Ratings Routes
  app.get("/api/scorecards/:id/ratings", isAuthenticated, async (req: any, res) => {
    try {
      const ratings = await db
        .select()
        .from(schema.ratings)
        .where(eq(schema.ratings.scorecardId, parseInt(req.params.id)));
      res.json(ratings);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/scorecards/:id/ratings", isAuthenticated, async (req: any, res) => {
    try {
      const { contributorId, criteriaId, optionId, score } = req.body;
      
      // Check if rating already exists
      const existing = await db.query.ratings.findFirst({
        where: and(
          eq(schema.ratings.scorecardId, parseInt(req.params.id)),
          eq(schema.ratings.contributorId, contributorId),
          eq(schema.ratings.criteriaId, criteriaId),
          eq(schema.ratings.optionId, optionId)
        ),
      });

      let rating;
      if (existing) {
        // Update existing rating
        [rating] = await db
          .update(schema.ratings)
          .set({ score })
          .where(eq(schema.ratings.id, existing.id))
          .returning();
      } else {
        // Insert new rating
        [rating] = await db
          .insert(schema.ratings)
          .values({
            scorecardId: parseInt(req.params.id),
            contributorId,
            criteriaId,
            optionId,
            score,
          })
          .returning();
      }

      res.json(rating);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Subscription Routes
  app.get("/api/subscription/current", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const subscription = await db.query.subscriptions.findFirst({
        where: and(
          eq(schema.subscriptions.userId, userId),
          eq(schema.subscriptions.status, "active")
        ),
        orderBy: desc(schema.subscriptions.createdAt),
      });

      if (!subscription) {
        return res.status(404).json({ error: "No active subscription found" });
      }

      res.json(subscription);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/subscription/checkout", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { type, scorecardLibraryId } = req.body; // "single" or "unlimited"
      
      if (!process.env.STRIPE_SECRET_KEY) {
        return res.status(500).json({ error: "Stripe not configured" });
      }

      const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
      
      // Define pricing
      const prices: Record<string, { amount: number; name: string }> = {
        single: { amount: 999, name: "Single Scorecard" }, // $9.99
        unlimited: { amount: 4999, name: "Unlimited Scorecards" }, // $49.99
      };

      const priceInfo = prices[type];
      if (!priceInfo) {
        return res.status(400).json({ error: "Invalid subscription type" });
      }

      // Create checkout session
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: [
          {
            price_data: {
              currency: "usd",
              product_data: {
                name: `Decidifi - ${priceInfo.name}`,
                description: type === "single" 
                  ? "One-time access to a single decision scorecard"
                  : "Unlimited access to all decision scorecards for one year",
              },
              unit_amount: priceInfo.amount,
            },
            quantity: 1,
          },
        ],
        mode: "payment",
        success_url: `${req.protocol}://${req.hostname}/subscription?success=true`,
        cancel_url: `${req.protocol}://${req.hostname}/subscription?canceled=true`,
        client_reference_id: userId,
        metadata: {
          userId,
          subscriptionType: type,
          scorecardLibraryId: scorecardLibraryId || "",
        },
      });

      res.json({ url: session.url });
    } catch (error: any) {
      console.error("Stripe checkout error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Stripe webhook handler
  app.post("/api/webhooks/stripe", async (req, res) => {
    const sig = req.headers["stripe-signature"];
    
    if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) {
      return res.status(500).send("Stripe not configured");
    }

    const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
    let event;

    try {
      event = stripe.webhooks.constructEvent(
        req.rawBody,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET
      );
    } catch (err: any) {
      console.error("Webhook signature verification failed:", err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the checkout.session.completed event
    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      const userId = session.metadata.userId;
      const subscriptionType = session.metadata.subscriptionType;
      const scorecardLibraryId = session.metadata.scorecardLibraryId;

      try {
        // Set expiration based on type
        const expiresAt = new Date();
        if (subscriptionType === "single") {
          // Single scorecards don't expire but are limited to one scorecard
          expiresAt.setFullYear(expiresAt.getFullYear() + 100); // Effectively permanent
        } else {
          // Unlimited subscriptions last 1 year
          expiresAt.setFullYear(expiresAt.getFullYear() + 1);
        }

        // Create or update subscription
        await db.insert(schema.subscriptions).values({
          userId,
          type: subscriptionType as any,
          status: "active",
          expiresAt,
          stripeSubscriptionId: session.id,
        });

        console.log(`✅ Subscription activated for user ${userId}: ${subscriptionType}`);
      } catch (error) {
        console.error("Error activating subscription:", error);
      }
    }

    res.json({ received: true });
  });

  // PDF Export
  app.get("/api/scorecards/:id/export-pdf", isAuthenticated, async (req: any, res) => {
    try {
      const PDFDocument = require("pdfkit");
      const scorecardId = parseInt(req.params.id);
      const userId = req.user.claims.sub;

      // Fetch scorecard with all related data
      const scorecard = await db.query.scorecards.findFirst({
        where: eq(schema.scorecards.id, scorecardId),
        with: {
          contributors: true,
          criteria: true,
          options: true,
          ratings: true,
        },
      });

      if (!scorecard || scorecard.userId !== userId) {
        return res.status(404).json({ error: "Scorecard not found" });
      }

      // Calculate results
      const results = scorecard.options.map((option) => {
        let totalWeightedScore = 0;
        let totalWeight = 0;

        scorecard.contributors.forEach((contributor) => {
          let contributorScore = 0;

          scorecard.criteria.forEach((criterion) => {
            const rating = scorecard.ratings.find(
              (r) =>
                r.contributorId === contributor.id &&
                r.criteriaId === criterion.id &&
                r.optionId === option.id
            );

            if (rating) {
              const criterionWeight = parseFloat(criterion.weight);
              contributorScore += (rating.score / 10) * criterionWeight;
            }
          });

          const contributorWeight = parseFloat(contributor.weight);
          totalWeightedScore += contributorScore * (contributorWeight / 100);
          totalWeight += contributorWeight;
        });

        return {
          optionId: option.id,
          optionName: option.name,
          score: totalWeight > 0 ? totalWeightedScore : 0,
        };
      });

      // Sort by score descending
      results.sort((a, b) => b.score - a.score);

      // Create PDF
      const doc = new PDFDocument({ margin: 50 });
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="scorecard-${scorecardId}.pdf"`
      );
      doc.pipe(res);

      // Title
      doc.fontSize(24).text(scorecard.title, { align: "center" });
      doc.moveDown();

      // Metadata
      doc.fontSize(12).text(`Type: ${scorecard.type}`, { align: "left" });
      doc.text(`Created: ${new Date(scorecard.createdAt).toLocaleDateString()}`);
      doc.moveDown(2);

      // Results Section
      doc.fontSize(18).text("Results", { underline: true });
      doc.moveDown();

      results.forEach((result, index) => {
        const rank = index + 1;
        doc
          .fontSize(14)
          .text(`${rank}. ${result.optionName}`, { continued: true })
          .fontSize(12)
          .text(` - Score: ${result.score.toFixed(2)}`, { align: "right" });
        doc.moveDown(0.5);
      });

      doc.moveDown(2);

      // Contributors Section
      doc.fontSize(18).text("Contributors", { underline: true });
      doc.moveDown();
      scorecard.contributors.forEach((contributor) => {
        doc
          .fontSize(12)
          .text(
            `${contributor.name} (Weight: ${contributor.weight}%)`,
            { align: "left" }
          );
        doc.moveDown(0.3);
      });

      doc.moveDown(2);

      // Criteria Section
      doc.fontSize(18).text("Criteria", { underline: true });
      doc.moveDown();
      scorecard.criteria.forEach((criterion) => {
        doc
          .fontSize(12)
          .text(`${criterion.name} (Weight: ${criterion.weight}%)`, {
            align: "left",
          });
        doc.moveDown(0.3);
      });

      doc.end();
    } catch (error: any) {
      console.error("PDF export error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Admin Routes
  app.get("/api/admin/users", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user?.isAdmin) {
        return res.status(403).json({ error: "Admin access required" });
      }

      const users = await db.select().from(schema.users);
      res.json(users);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/admin/scorecards", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user?.isAdmin) {
        return res.status(403).json({ error: "Admin access required" });
      }

      const scorecards = await db
        .select()
        .from(schema.scorecards)
        .orderBy(desc(schema.scorecards.createdAt));
      res.json(scorecards);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/admin/scorecard-library", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user?.isAdmin) {
        return res.status(403).json({ error: "Admin access required" });
      }

      const library = await db.select().from(schema.scorecardLibrary);
      res.json(library);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/admin/scorecard-library", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user?.isAdmin) {
        return res.status(403).json({ error: "Admin access required" });
      }

      const [item] = await db
        .insert(schema.scorecardLibrary)
        .values(req.body)
        .returning();
      res.json(item);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
