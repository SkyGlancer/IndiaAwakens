import type { Express, Request } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertIssueSchema, insertVoteSchema, insertCommentSchema, insertUserSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure multer for file uploads
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (req: any, file: any, cb: any) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
  }),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
  fileFilter: (req: any, file: any, cb: any) => {
    const allowedTypes = /jpeg|jpg|png|gif|mp4|mov|avi|pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return res.status(400).json({ message: "Username and password required" });
      }
      
      const user = await storage.getUserByUsername(username);
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      // In a real app, you'd generate a JWT token here
      const token = `session-${user.id}-${Date.now()}`;
      res.json({ 
        message: "Login successful", 
        user: { id: user.id, username: user.username, email: user.email },
        token 
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  app.post("/api/auth/register", async (req, res) => {
    try {
      const result = insertUserSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid user data", errors: result.error.issues });
      }
      
      const existingUser = await storage.getUserByUsername(result.data.username);
      if (existingUser) {
        return res.status(409).json({ message: "Username already exists" });
      }
      
      const newUser = await storage.createUser(result.data);
      const token = `session-${newUser.id}-${Date.now()}`;
      res.status(201).json({ 
        message: "Registration successful", 
        user: { id: newUser.id, username: newUser.username, email: newUser.email },
        token 
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  // Get all administrative levels
  app.get("/api/administrative-levels", async (req, res) => {
    try {
      const { level, parentId } = req.query;
      const levels = await storage.getAdministrativeLevels(
        level as string, 
        parentId as string
      );
      res.json(levels);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch administrative levels" });
    }
  });

  // Get specific administrative level
  app.get("/api/administrative-levels/:id", async (req, res) => {
    try {
      const level = await storage.getAdministrativeLevel(req.params.id);
      if (!level) {
        return res.status(404).json({ message: "Administrative level not found" });
      }
      res.json(level);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch administrative level" });
    }
  });

  // Get issues with optional filters
  app.get("/api/issues", async (req, res) => {
    try {
      const { category, status, state, district, ward, panchayat } = req.query;
      
      const location = state || district || ward || panchayat ? {
        state: state as string,
        district: district as string,
        ward: ward as string,
        panchayat: panchayat as string
      } : undefined;

      const issues = await storage.getIssues({
        category: category as string,
        status: status as string,
        location
      });
      
      res.json(issues);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch issues" });
    }
  });

  // Get specific issue
  app.get("/api/issues/:id", async (req, res) => {
    try {
      const issue = await storage.getIssue(req.params.id);
      if (!issue) {
        return res.status(404).json({ message: "Issue not found" });
      }
      res.json(issue);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch issue" });
    }
  });

  // Create new issue with file uploads
  app.post("/api/issues", upload.fields([
    { name: 'photos', maxCount: 5 },
    { name: 'videos', maxCount: 2 },
    { name: 'documents', maxCount: 3 }
  ]), async (req, res) => {
    try {
      const issueData = JSON.parse(req.body.issueData);
      const result = insertIssueSchema.safeParse(issueData);
      
      if (!result.success) {
        return res.status(400).json({ message: "Invalid issue data", errors: result.error.issues });
      }

      // Handle file uploads
      const files = req.files as { [fieldname: string]: any[] };
      const attachments: string[] = [];
      
      if (files) {
        Object.values(files).flat().forEach(file => {
          attachments.push(`/uploads/${file.filename}`);
        });
      }

      const issue = await storage.createIssue({
        ...result.data,
        attachments
      });
      
      res.status(201).json(issue);
    } catch (error) {
      res.status(500).json({ message: "Failed to create issue" });
    }
  });

  // Vote on an issue
  app.post("/api/issues/:id/vote", async (req, res) => {
    try {
      const { voteType, userId } = req.body;
      
      if (!['upvote', 'downvote'].includes(voteType)) {
        return res.status(400).json({ message: "Invalid vote type" });
      }

      // Check if user already voted
      const existingVote = await storage.getVote(req.params.id, userId || 'anonymous');
      
      if (existingVote) {
        if (existingVote.voteType === voteType) {
          // Remove vote if clicking same button
          await storage.deleteVote(existingVote.id);
          return res.json({ message: "Vote removed" });
        } else {
          // Update vote type
          const updatedVote = await storage.updateVote(existingVote.id, voteType);
          return res.json(updatedVote);
        }
      } else {
        // Create new vote
        const vote = await storage.createVote({
          issueId: req.params.id,
          userId: userId || 'anonymous',
          voteType
        });
        res.status(201).json(vote);
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to process vote" });
    }
  });

  // Get comments for an issue
  app.get("/api/issues/:id/comments", async (req, res) => {
    try {
      const comments = await storage.getComments(req.params.id);
      res.json(comments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });

  // Add comment to an issue
  app.post("/api/issues/:id/comments", async (req, res) => {
    try {
      const result = insertCommentSchema.safeParse(req.body);
      
      if (!result.success) {
        return res.status(400).json({ message: "Invalid comment data", errors: result.error.issues });
      }

      const comment = await storage.createComment({
        ...result.data,
        issueId: req.params.id
      });
      
      res.status(201).json(comment);
    } catch (error) {
      res.status(500).json({ message: "Failed to create comment" });
    }
  });

  // Update issue status (for closing issues)
  app.patch("/api/issues/:id", async (req, res) => {
    try {
      const { status } = req.body;
      
      if (!['open', 'in-progress', 'closed'].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }

      const updatedIssue = await storage.updateIssue(req.params.id, { status });
      
      if (!updatedIssue) {
        return res.status(404).json({ message: "Issue not found" });
      }
      
      res.json(updatedIssue);
    } catch (error) {
      res.status(500).json({ message: "Failed to update issue" });
    }
  });

  // Serve uploaded files
  app.use('/uploads', express.static(uploadDir));

  const httpServer = createServer(app);
  return httpServer;
}
