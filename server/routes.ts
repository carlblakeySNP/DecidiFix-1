import type { Express } from "express";
import { createServer, type Server } from "http";
import { db } from "./db";
import { eq, and } from "drizzle-orm";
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
    // REMOVED catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    // REMOVED
  });

  // Scorecard Library Routes
  app.get("/api/scorecard-library", async (req, res) => {
    try {
      const library = await db
        .select()
        .from(schema.scorecardLibrary)
        .where(eq(schema.scorecardLibrary.isActive, true));
      res.json(library);
    // REMOVED catch (error: any) {
      res.status(500).json({ error: error.message });
    // REMOVED
  });

  // User Scorecards Routes
  app.get("/api/scorecards", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const scorecards = await db
        .select()
        .from(schema.scorecards)
        .where(eq(schema.scorecards.userId, userId));
      res.json(scorecards);
    // REMOVED catch (error: any) {
      res.status(500).json({ error: error.message });
    // REMOVED
  });

  app.get("/api/scorecards/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const scorecard = await db.query.scorecards.findFirst({
        where: and(
          eq(schema.scorecards.id, parseInt(req.params.id)),
          eq(schema.scorecards.userId, userId)
        ),
      // REMOVED);
      if (!scorecard) {
        return res.status(404).json({ error: "Scorecard not found" });
      // REMOVED
      res.json(scorecard);
    // REMOVED catch (error: any) {
      res.status(500).json({ error: error.message });
    // REMOVED
  });

  app.post("/api/scorecards", isAuthenticated, async (req: any, res) => {
    try {
      const { scorecardLibraryId } = req.body;
      
      // Get the library item to populate title and type
      const libraryItem = await db.query.scorecardLibrary.findFirst({
        where: eq(schema.scorecardLibrary.id, scorecardLibraryId),
      // REMOVED);

      if (!libraryItem) {
        return res.status(404).json({ error: "Library item not found" });
      // REMOVED

      const [newScorecard] = await db
        .insert(schema.scorecards)
        .values({
          userId: req.user.id,
          scorecardLibraryId,
          title: libraryItem.title,
          type: libraryItem.type as any,
          status: "draft",
          currentStep: 1,
        // REMOVED)
        .returning();

      res.json(newScorecard);
    // REMOVED catch (error: any) {
      res.status(500).json({ error: error.message });
    // REMOVED
  });

  app.patch("/api/scorecards/:id", async (req, res) => {
    // REMOVED AUTH CHECK
      // REMOVED
    // REMOVED
    try {
      const [updated] = await db
        .update(schema.scorecards)
        .set(req.body)
        .where(
          and(
            eq(schema.scorecards.id, parseInt(req.params.id)),
            eq(schema.scorecards.userId, req.user.id)
          )
        )
        .returning();

      if (!updated) {
        return res.status(404).json({ error: "Scorecard not found" });
      // REMOVED

      res.json(updated);
    // REMOVED catch (error: any) {
      res.status(500).json({ error: error.message });
    // REMOVED
  });

  // Contributors Routes
  app.get("/api/scorecards/:id/contributors", async (req, res) => {
    // REMOVED AUTH CHECK
      // REMOVED
    // REMOVED
    try {
      const contributors = await db
        .select()
        .from(schema.contributors)
        .where(eq(schema.contributors.scorecardId, parseInt(req.params.id)));
      res.json(contributors);
    // REMOVED catch (error: any) {
      res.status(500).json({ error: error.message });
    // REMOVED
  });

  app.post("/api/scorecards/:id/contributors", async (req, res) => {
    // REMOVED AUTH CHECK
      // REMOVED
    // REMOVED
    try {
      const [contributor] = await db
        .insert(schema.contributors)
        .values({
          scorecardId: parseInt(req.params.id),
          ...req.body,
        // REMOVED)
        .returning();
      res.json(contributor);
    // REMOVED catch (error: any) {
      res.status(500).json({ error: error.message });
    // REMOVED
  });

  app.patch("/api/scorecards/:scorecardId/contributors/:id", async (req, res) => {
    // REMOVED AUTH CHECK
      // REMOVED
    // REMOVED
    try {
      const [updated] = await db
        .update(schema.contributors)
        .set(req.body)
        .where(eq(schema.contributors.id, parseInt(req.params.id)))
        .returning();
      res.json(updated);
    // REMOVED catch (error: any) {
      res.status(500).json({ error: error.message });
    // REMOVED
  });

  app.delete("/api/scorecards/:scorecardId/contributors/:id", async (req, res) => {
    // REMOVED AUTH CHECK
      // REMOVED
    // REMOVED
    try {
      await db
        .delete(schema.contributors)
        .where(eq(schema.contributors.id, parseInt(req.params.id)));
      res.json({ success: true });
    // REMOVED catch (error: any) {
      res.status(500).json({ error: error.message });
    // REMOVED
  });

  // Criteria Routes
  app.get("/api/scorecards/:id/criteria", async (req, res) => {
    // REMOVED AUTH CHECK
      // REMOVED
    // REMOVED
    try {
      const criteria = await db
        .select()
        .from(schema.criteria)
        .where(eq(schema.criteria.scorecardId, parseInt(req.params.id)));
      res.json(criteria);
    // REMOVED catch (error: any) {
      res.status(500).json({ error: error.message });
    // REMOVED
  });

  app.post("/api/scorecards/:id/criteria", async (req, res) => {
    // REMOVED AUTH CHECK
      // REMOVED
    // REMOVED
    try {
      const [criterion] = await db
        .insert(schema.criteria)
        .values({
          scorecardId: parseInt(req.params.id),
          ...req.body,
        // REMOVED)
        .returning();
      res.json(criterion);
    // REMOVED catch (error: any) {
      res.status(500).json({ error: error.message });
    // REMOVED
  });

  app.patch("/api/scorecards/:scorecardId/criteria/:id", async (req, res) => {
    // REMOVED AUTH CHECK
      // REMOVED
    // REMOVED
    try {
      const [updated] = await db
        .update(schema.criteria)
        .set(req.body)
        .where(eq(schema.criteria.id, parseInt(req.params.id)))
        .returning();
      res.json(updated);
    // REMOVED catch (error: any) {
      res.status(500).json({ error: error.message });
    // REMOVED
  });

  app.delete("/api/scorecards/:scorecardId/criteria/:id", async (req, res) => {
    // REMOVED AUTH CHECK
      // REMOVED
    // REMOVED
    try {
      await db
        .delete(schema.criteria)
        .where(eq(schema.criteria.id, parseInt(req.params.id)));
      res.json({ success: true });
    // REMOVED catch (error: any) {
      res.status(500).json({ error: error.message });
    // REMOVED
  });

  // Options Routes
  app.get("/api/scorecards/:id/options", async (req, res) => {
    // REMOVED AUTH CHECK
      // REMOVED
    // REMOVED
    try {
      const options = await db
        .select()
        .from(schema.options)
        .where(eq(schema.options.scorecardId, parseInt(req.params.id)));
      res.json(options);
    // REMOVED catch (error: any) {
      res.status(500).json({ error: error.message });
    // REMOVED
  });

  app.post("/api/scorecards/:id/options", async (req, res) => {
    // REMOVED AUTH CHECK
      // REMOVED
    // REMOVED
    try {
      const [option] = await db
        .insert(schema.options)
        .values({
          scorecardId: parseInt(req.params.id),
          ...req.body,
        // REMOVED)
        .returning();
      res.json(option);
    // REMOVED catch (error: any) {
      res.status(500).json({ error: error.message });
    // REMOVED
  });

  app.delete("/api/scorecards/:scorecardId/options/:id", async (req, res) => {
    // REMOVED AUTH CHECK
      // REMOVED
    // REMOVED
    try {
      await db
        .delete(schema.options)
        .where(eq(schema.options.id, parseInt(req.params.id)));
      res.json({ success: true });
    // REMOVED catch (error: any) {
      res.status(500).json({ error: error.message });
    // REMOVED
  });

  // Ratings Routes
  app.get("/api/scorecards/:id/ratings", async (req, res) => {
    // REMOVED AUTH CHECK
      // REMOVED
    // REMOVED
    try {
      const ratings = await db
        .select()
        .from(schema.ratings)
        .where(eq(schema.ratings.scorecardId, parseInt(req.params.id)));
      res.json(ratings);
    // REMOVED catch (error: any) {
      res.status(500).json({ error: error.message });
    // REMOVED
  });

  app.post("/api/scorecards/:id/ratings", async (req, res) => {
    // REMOVED AUTH CHECK
      // REMOVED
    // REMOVED
    try {
      const { contributorId, criteriaId, optionId, score } = req.body;

      // Upsert: check if rating exists, if yes update, else insert
      const existing = await db.query.ratings.findFirst({
        where: and(
          eq(schema.ratings.scorecardId, parseInt(req.params.id)),
          eq(schema.ratings.contributorId, contributorId),
          eq(schema.ratings.criteriaId, criteriaId),
          eq(schema.ratings.optionId, optionId)
        ),
      // REMOVED);

      let rating;
      if (existing) {
        [rating] = await db
          .update(schema.ratings)
          .set({ score })
          .where(eq(schema.ratings.id, existing.id))
          .returning();
      // REMOVED else {
        [rating] = await db
          .insert(schema.ratings)
          .values({
            scorecardId: parseInt(req.params.id),
            contributorId,
            criteriaId,
            optionId,
            score,
          // REMOVED)
          .returning();
      // REMOVED

      res.json(rating);
    // REMOVED catch (error: any) {
      res.status(500).json({ error: error.message });
    // REMOVED
  });

  // Subscription Routes
  app.get("/api/subscription/current", async (req, res) => {
    // REMOVED AUTH CHECK
      // REMOVED
    // REMOVED
    try {
      const subscription = await db.query.subscriptions.findFirst({
        where: and(
          eq(schema.subscriptions.userId, req.user.id),
          eq(schema.subscriptions.status, "active")
        ),
      // REMOVED);
      res.json(subscription || null);
    // REMOVED catch (error: any) {
      res.status(500).json({ error: error.message });
    // REMOVED
  });

  app.post("/api/subscription/checkout", async (req, res) => {
    // REMOVED AUTH CHECK
      // REMOVED
    // REMOVED
    try {
      // This would integrate with Stripe - for now return placeholder
      res.json({ url: "/subscription?checkout=success" });
    // REMOVED catch (error: any) {
      res.status(500).json({ error: error.message });
    // REMOVED
  });

  // Admin Routes
  app.get("/api/admin/users", async (req, res) => {
    if (!req.isAuthenticated() || !req.user.isAdmin) {
      return res.status(403).send("Forbidden");
    // REMOVED
    try {
      const users = await db.select().from(schema.users);
      res.json(users);
    // REMOVED catch (error: any) {
      res.status(500).json({ error: error.message });
    // REMOVED
  });

  app.get("/api/admin/scorecard-library", async (req, res) => {
    if (!req.isAuthenticated() || !req.user.isAdmin) {
      return res.status(403).send("Forbidden");
    // REMOVED
    try {
      const library = await db.select().from(schema.scorecardLibrary);
      res.json(library);
    // REMOVED catch (error: any) {
      res.status(500).json({ error: error.message });
    // REMOVED
  });

  app.post("/api/admin/scorecard-library", async (req, res) => {
    if (!req.isAuthenticated() || !req.user.isAdmin) {
      return res.status(403).send("Forbidden");
    // REMOVED
    try {
      const [item] = await db
        .insert(schema.scorecardLibrary)
        .values(req.body)
        .returning();
      res.json(item);
    // REMOVED catch (error: any) {
      res.status(500).json({ error: error.message });
    // REMOVED
  });

  const httpServer = createServer(app);
  return httpServer;
}
