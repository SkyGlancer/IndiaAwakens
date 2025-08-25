import { type User, type InsertUser, type Issue, type InsertIssue, type Vote, type InsertVote, type Comment, type InsertComment, type AdministrativeLevel } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Issues
  getIssues(filters?: { category?: string; location?: any; status?: string }): Promise<Issue[]>;
  getIssue(id: string): Promise<Issue | undefined>;
  createIssue(issue: InsertIssue): Promise<Issue>;
  updateIssue(id: string, updates: Partial<Issue>): Promise<Issue | undefined>;

  // Votes
  getVote(issueId: string, userId: string): Promise<Vote | undefined>;
  createVote(vote: InsertVote): Promise<Vote>;
  updateVote(id: string, voteType: string): Promise<Vote | undefined>;
  deleteVote(id: string): Promise<boolean>;

  // Comments
  getComments(issueId: string): Promise<Comment[]>;
  createComment(comment: InsertComment): Promise<Comment>;

  // Administrative Levels
  getAdministrativeLevels(level?: string, parentId?: string): Promise<AdministrativeLevel[]>;
  getAdministrativeLevel(id: string): Promise<AdministrativeLevel | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private issues: Map<string, Issue>;
  private votes: Map<string, Vote>;
  private comments: Map<string, Comment>;
  private administrativeLevels: Map<string, AdministrativeLevel>;

  constructor() {
    this.users = new Map();
    this.issues = new Map();
    this.votes = new Map();
    this.comments = new Map();
    this.administrativeLevels = new Map();
    this.initializeData();
  }

  private initializeData() {
    // Initialize administrative hierarchy
    const country = {
      id: "india",
      name: "India",
      level: "country",
      parentId: null,
      coordinates: { lat: 20.5937, lng: 78.9629 },
      issueCount: 0
    } as AdministrativeLevel;
    this.administrativeLevels.set(country.id, country);

    const maharashtra = {
      id: "maharashtra",
      name: "Maharashtra",
      level: "state", 
      parentId: "india",
      coordinates: { lat: 19.7515, lng: 75.7139 },
      issueCount: 0
    } as AdministrativeLevel;
    this.administrativeLevels.set(maharashtra.id, maharashtra);

    const mumbai = {
      id: "mumbai",
      name: "Mumbai",
      level: "district",
      parentId: "maharashtra", 
      coordinates: { lat: 19.0760, lng: 72.8777 },
      issueCount: 0
    } as AdministrativeLevel;
    this.administrativeLevels.set(mumbai.id, mumbai);

    const ward12 = {
      id: "ward12",
      name: "Ward 12",
      level: "ward",
      parentId: "mumbai",
      coordinates: { lat: 19.0596, lng: 72.8295 },
      issueCount: 0
    } as AdministrativeLevel;
    this.administrativeLevels.set(ward12.id, ward12);

    const bandraEast = {
      id: "bandra_east",
      name: "Bandra East", 
      level: "panchayat",
      parentId: "ward12",
      coordinates: { lat: 19.0596, lng: 72.8295 },
      issueCount: 0
    } as AdministrativeLevel;
    this.administrativeLevels.set(bandraEast.id, bandraEast);

    // Sample issues
    const sampleIssues: Issue[] = [
      {
        id: "issue1",
        title: "Massive Potholes on SV Road",
        description: "Multiple large potholes have formed on SV Road near Bandra station causing traffic jams and vehicle damage. The road condition has deteriorated significantly after the monsoon season.",
        category: "infrastructure",
        subcategory: "road-damage",
        location: {
          state: "Maharashtra",
          district: "Mumbai", 
          ward: "Ward 12",
          panchayat: "Bandra East",
          exactAddress: "SV Road, Near Bandra Station, Bandra East",
          coordinates: {
            startLeft: "19.0596, 72.8295",
            startRight: "19.0596, 72.8298", 
            endLeft: "19.0598, 72.8295",
            endRight: "19.0598, 72.8298"
          }
        },
        attachments: [],
        upvotes: 15,
        downvotes: 2,
        status: "open",
        priority: "high",
        submittedBy: null,
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000)
      },
      {
        id: "issue2", 
        title: "Water Pipeline Burst",
        description: "Major water pipeline has burst near the Hill Road junction causing waterlogging and affecting water supply to nearby residential buildings. Urgent repair needed.",
        category: "water",
        subcategory: "pipeline-leak",
        location: {
          state: "Maharashtra",
          district: "Mumbai",
          ward: "Ward 12", 
          panchayat: "Bandra East",
          exactAddress: "Hill Road Junction, Bandra East",
        },
        attachments: [],
        upvotes: 12,
        downvotes: 1,
        status: "open",
        priority: "medium", 
        submittedBy: null,
        createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000)
      },
      {
        id: "issue3",
        title: "Street Lights Not Working",
        description: "Multiple street lights on Linking Road have been non-functional for the past week, causing safety concerns for pedestrians during night hours.",
        category: "power",
        subcategory: "street-lights",
        location: {
          state: "Maharashtra", 
          district: "Mumbai",
          ward: "Ward 12",
          panchayat: "Bandra East", 
          exactAddress: "Linking Road, Near Shoppers Stop, Bandra East",
        },
        attachments: [],
        upvotes: 9,
        downvotes: 0,
        status: "open",
        priority: "medium",
        submittedBy: null,
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000)
      }
    ];

    sampleIssues.forEach(issue => {
      this.issues.set(issue.id, issue);
    });
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      createdAt: new Date(),
      location: insertUser.location || null
    };
    this.users.set(id, user);
    return user;
  }

  // Issues
  async getIssues(filters?: { category?: string; location?: any; status?: string }): Promise<Issue[]> {
    let issues = Array.from(this.issues.values());
    
    if (filters?.category) {
      issues = issues.filter(issue => issue.category === filters.category);
    }
    
    if (filters?.status) {
      issues = issues.filter(issue => issue.status === filters.status);
    }
    
    if (filters?.location) {
      issues = issues.filter(issue => {
        const loc = issue.location;
        return (!filters.location.state || loc.state === filters.location.state) &&
               (!filters.location.district || loc.district === filters.location.district) &&
               (!filters.location.ward || loc.ward === filters.location.ward) &&
               (!filters.location.panchayat || loc.panchayat === filters.location.panchayat);
      });
    }

    return issues.sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async getIssue(id: string): Promise<Issue | undefined> {
    return this.issues.get(id);
  }

  async createIssue(insertIssue: InsertIssue): Promise<Issue> {
    const id = randomUUID();
    const issue: Issue = {
      ...insertIssue,
      id,
      upvotes: 0,
      downvotes: 0,
      status: insertIssue.status || "open",
      priority: insertIssue.priority || "medium",
      createdAt: new Date(),
      submittedBy: insertIssue.submittedBy || null
    };
    this.issues.set(id, issue);
    return issue;
  }

  async updateIssue(id: string, updates: Partial<Issue>): Promise<Issue | undefined> {
    const issue = this.issues.get(id);
    if (!issue) return undefined;
    
    const updatedIssue = { ...issue, ...updates };
    this.issues.set(id, updatedIssue);
    return updatedIssue;
  }

  // Votes
  async getVote(issueId: string, userId: string): Promise<Vote | undefined> {
    return Array.from(this.votes.values()).find(
      vote => vote.issueId === issueId && vote.userId === userId
    );
  }

  async createVote(insertVote: InsertVote): Promise<Vote> {
    const id = randomUUID();
    const vote: Vote = {
      ...insertVote,
      id,
      createdAt: new Date()
    };
    this.votes.set(id, vote);
    
    // Update issue vote counts
    const issue = await this.getIssue(insertVote.issueId);
    if (issue) {
      if (insertVote.voteType === 'upvote') {
        issue.upvotes = (issue.upvotes || 0) + 1;
      } else {
        issue.downvotes = (issue.downvotes || 0) + 1;
      }
      this.issues.set(issue.id, issue);
    }
    
    return vote;
  }

  async updateVote(id: string, voteType: string): Promise<Vote | undefined> {
    const vote = this.votes.get(id);
    if (!vote) return undefined;
    
    const oldVoteType = vote.voteType;
    vote.voteType = voteType;
    this.votes.set(id, vote);
    
    // Update issue vote counts
    const issue = await this.getIssue(vote.issueId);
    if (issue) {
      if (oldVoteType === 'upvote') {
        issue.upvotes = Math.max(0, (issue.upvotes || 0) - 1);
      } else {
        issue.downvotes = Math.max(0, (issue.downvotes || 0) - 1);
      }
      
      if (voteType === 'upvote') {
        issue.upvotes = (issue.upvotes || 0) + 1;
      } else {
        issue.downvotes = (issue.downvotes || 0) + 1;
      }
      
      this.issues.set(issue.id, issue);
    }
    
    return vote;
  }

  async deleteVote(id: string): Promise<boolean> {
    const vote = this.votes.get(id);
    if (!vote) return false;
    
    // Update issue vote counts
    const issue = await this.getIssue(vote.issueId);
    if (issue) {
      if (vote.voteType === 'upvote') {
        issue.upvotes = Math.max(0, (issue.upvotes || 0) - 1);
      } else {
        issue.downvotes = Math.max(0, (issue.downvotes || 0) - 1);
      }
      this.issues.set(issue.id, issue);
    }
    
    return this.votes.delete(id);
  }

  // Comments
  async getComments(issueId: string): Promise<Comment[]> {
    return Array.from(this.comments.values())
      .filter(comment => comment.issueId === issueId)
      .sort((a, b) => (b.locationWeight || 1) - (a.locationWeight || 1));
  }

  async createComment(insertComment: InsertComment): Promise<Comment> {
    const id = randomUUID();
    const comment: Comment = {
      ...insertComment,
      id,
      parentId: insertComment.parentId || null,
      locationWeight: insertComment.locationWeight || 1,
      createdAt: new Date()
    };
    this.comments.set(id, comment);
    return comment;
  }

  // Administrative Levels
  async getAdministrativeLevels(level?: string, parentId?: string): Promise<AdministrativeLevel[]> {
    let levels = Array.from(this.administrativeLevels.values());
    
    if (level) {
      levels = levels.filter(l => l.level === level);
    }
    
    if (parentId) {
      levels = levels.filter(l => l.parentId === parentId);
    }
    
    return levels;
  }

  async getAdministrativeLevel(id: string): Promise<AdministrativeLevel | undefined> {
    return this.administrativeLevels.get(id);
  }
}

export const storage = new MemStorage();
