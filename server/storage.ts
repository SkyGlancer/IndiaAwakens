import { 
  type User, 
  type InsertUser, 
  type Issue, 
  type InsertIssue, 
  type Vote, 
  type InsertVote, 
  type Comment, 
  type InsertComment, 
  type AdministrativeLevel,
  type UpsertUser,
  UserModel,
  IssueModel,
  VoteModel,
  CommentModel,
  AdministrativeLevelModel,
  connectDB
} from "@shared/schema";
import mongoose from "mongoose";

export interface IStorage {
  // Users (for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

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

export class MongoStorage implements IStorage {
  private initialized = false;
  private memoryData = {
    users: new Map<string, User>(),
    issues: new Map<string, Issue>(),
    votes: new Map<string, Vote>(),
    comments: new Map<string, Comment[]>(),
    adminLevels: new Map<string, AdministrativeLevel>()
  };

  constructor() {
    this.initializeData();
  }

  private async ensureConnection() {
    if (!this.initialized) {
      try {
        await connectDB();
        this.initialized = true;
        console.log('MongoDB connected successfully');
      } catch (error) {
        console.error('Failed to connect to MongoDB, using memory fallback:', error);
        // Don't throw error, just log it - we'll use memory storage
        this.initialized = false;
      }
    }
  }

  private async initializeData() {
    try {
      await this.ensureConnection();
      
      if (this.initialized) {
        // Check if data already exists
        const existingCount = await AdministrativeLevelModel.countDocuments();
        if (existingCount > 0) {
          console.log('Database already initialized');
          return;
        }
      } else {
        // Use memory storage - initialize sample data
        this.initializeMemoryData();
        return;
      }

      // Initialize administrative hierarchy
      const country = new AdministrativeLevelModel({
        id: "india",
        name: "India",
        level: "country",
        parentId: undefined,
        coordinates: { lat: 20.5937, lng: 78.9629 },
        issueCount: 0
      });
      await country.save();

      const maharashtra = new AdministrativeLevelModel({
        id: "maharashtra",
        name: "Maharashtra",
        level: "state",
        parentId: "india",
        coordinates: { lat: 19.7515, lng: 75.7139 },
        issueCount: 0
      });
      await maharashtra.save();

      const mumbai = new AdministrativeLevelModel({
        id: "mumbai",
        name: "Mumbai",
        level: "district",
        parentId: "maharashtra",
        coordinates: { lat: 19.0760, lng: 72.8777 },
        issueCount: 0
      });
      await mumbai.save();

      const ward12 = new AdministrativeLevelModel({
        id: "ward12",
        name: "Ward 12",
        level: "ward",
        parentId: "mumbai",
        coordinates: { lat: 19.0596, lng: 72.8295 },
        issueCount: 0
      });
      await ward12.save();

      const bandraEast = new AdministrativeLevelModel({
        id: "bandra_east",
        name: "Bandra East",
        level: "panchayat",
        parentId: "ward12",
        coordinates: { lat: 19.0596, lng: 72.8295 },
        issueCount: 0
      });
      await bandraEast.save();

      // Add more states
      const gujarat = new AdministrativeLevelModel({
        id: "gujarat",
        name: "Gujarat",
        level: "state",
        parentId: "india",
        coordinates: { lat: 22.2587, lng: 71.1924 },
        issueCount: 0
      });
      await gujarat.save();

      const ahmedabad = new AdministrativeLevelModel({
        id: "ahmedabad",
        name: "Ahmedabad",
        level: "district",
        parentId: "gujarat",
        coordinates: { lat: 23.0225, lng: 72.5714 },
        issueCount: 0
      });
      await ahmedabad.save();

      const rajasthan = new AdministrativeLevelModel({
        id: "rajasthan",
        name: "Rajasthan",
        level: "state",
        parentId: "india",
        coordinates: { lat: 27.0238, lng: 74.2179 },
        issueCount: 0
      });
      await rajasthan.save();

      const jaipur = new AdministrativeLevelModel({
        id: "jaipur",
        name: "Jaipur",
        level: "district",
        parentId: "rajasthan",
        coordinates: { lat: 26.9124, lng: 75.7873 },
        issueCount: 0
      });
      await jaipur.save();

      const karnataka = new AdministrativeLevelModel({
        id: "karnataka",
        name: "Karnataka",
        level: "state",
        parentId: "india",
        coordinates: { lat: 15.3173, lng: 75.7139 },
        issueCount: 0
      });
      await karnataka.save();

      const bangalore = new AdministrativeLevelModel({
        id: "bangalore",
        name: "Bangalore",
        level: "district",
        parentId: "karnataka",
        coordinates: { lat: 12.9716, lng: 77.5946 },
        issueCount: 0
      });
      await bangalore.save();

      const tamilnadu = new AdministrativeLevelModel({
        id: "tamilnadu",
        name: "Tamil Nadu",
        level: "state",
        parentId: "india",
        coordinates: { lat: 11.1271, lng: 78.6569 },
        issueCount: 0
      });
      await tamilnadu.save();

      const chennai = new AdministrativeLevelModel({
        id: "chennai",
        name: "Chennai",
        level: "district",
        parentId: "tamilnadu",
        coordinates: { lat: 13.0827, lng: 80.2707 },
        issueCount: 0
      });
      await chennai.save();

      const delhi = new AdministrativeLevelModel({
        id: "delhi",
        name: "Delhi",
        level: "state",
        parentId: "india",
        coordinates: { lat: 28.7041, lng: 77.1025 },
        issueCount: 0
      });
      await delhi.save();

      const newdelhi = new AdministrativeLevelModel({
        id: "newdelhi",
        name: "New Delhi",
        level: "district",
        parentId: "delhi",
        coordinates: { lat: 28.6139, lng: 77.2090 },
        issueCount: 0
      });
      await newdelhi.save();

      const westbengal = new AdministrativeLevelModel({
        id: "westbengal",
        name: "West Bengal",
        level: "state",
        parentId: "india",
        coordinates: { lat: 22.9868, lng: 87.8550 },
        issueCount: 0
      });
      await westbengal.save();

      const kolkata = new AdministrativeLevelModel({
        id: "kolkata",
        name: "Kolkata",
        level: "district",
        parentId: "westbengal",
        coordinates: { lat: 22.5726, lng: 88.3639 },
        issueCount: 0
      });
      await kolkata.save();

      // Create sample user for demo purposes
      const demoUser = new UserModel({
        id: "demo",
        email: "demo@indiaawakens.org",
        firstName: "Demo",
        lastName: "User",
        profileImageUrl: null
      });
      await demoUser.save();

      // Sample issues
      const issue1 = new IssueModel({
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
        submittedBy: "demo"
      });
      issue1.createdAt = new Date(Date.now() - 2 * 60 * 60 * 1000);
      await issue1.save();
      const issue2 = new IssueModel({
        title: "Water Pipeline Burst",
        description: "Major water pipeline has burst near the Hill Road junction causing waterlogging and affecting water supply to nearby residential buildings. Urgent repair needed.",
        category: "water",
        subcategory: "pipeline-leak",
        location: {
          state: "Maharashtra",
          district: "Mumbai",
          ward: "Ward 12",
          panchayat: "Bandra East",
          exactAddress: "Hill Road Junction, Bandra East"
        },
        attachments: [],
        upvotes: 12,
        downvotes: 1,
        status: "open",
        priority: "medium",
        submittedBy: "demo"
      });
      issue2.createdAt = new Date(Date.now() - 4 * 60 * 60 * 1000);
      await issue2.save();
      const issue3 = new IssueModel({
        title: "Street Lights Not Working",
        description: "Multiple street lights on Linking Road have been non-functional for the past week, causing safety concerns for pedestrians during night hours.",
        category: "power",
        subcategory: "street-lights",
        location: {
          state: "Maharashtra",
          district: "Mumbai",
          ward: "Ward 12",
          panchayat: "Bandra East",
          exactAddress: "Linking Road, Near Shoppers Stop, Bandra East"
        },
        attachments: [],
        upvotes: 9,
        downvotes: 0,
        status: "open",
        priority: "medium",
        submittedBy: "demo"
      });
      issue3.createdAt = new Date(Date.now() - 24 * 60 * 60 * 1000);
      await issue3.save();

      console.log('IndiaAwakens.org platform initialized with MongoDB and demo data');
    } catch (error) {
      console.error('Error initializing data, falling back to memory storage:', error);
      this.initializeMemoryData();
    }
  }

  private initializeMemoryData() {
    // Initialize administrative hierarchy
    this.memoryData.adminLevels.set("india", {
      id: "india", name: "India", level: "country", parentId: undefined,
      coordinates: { lat: 20.5937, lng: 78.9629 }, issueCount: 0
    } as AdministrativeLevel);
    this.memoryData.adminLevels.set("maharashtra", {
      id: "maharashtra", name: "Maharashtra", level: "state", parentId: "india",
      coordinates: { lat: 19.7515, lng: 75.7139 }, issueCount: 0
    } as AdministrativeLevel);
    this.memoryData.adminLevels.set("mumbai", {
      id: "mumbai", name: "Mumbai", level: "district", parentId: "maharashtra",
      coordinates: { lat: 19.0760, lng: 72.8777 }, issueCount: 0
    } as AdministrativeLevel);
    this.memoryData.adminLevels.set("ward12", {
      id: "ward12", name: "Ward 12", level: "ward", parentId: "mumbai",
      coordinates: { lat: 19.0596, lng: 72.8295 }, issueCount: 0
    } as AdministrativeLevel);
    this.memoryData.adminLevels.set("bandra_east", {
      id: "bandra_east", name: "Bandra East", level: "panchayat", parentId: "ward12",
      coordinates: { lat: 19.0596, lng: 72.8295 }, issueCount: 0
    } as AdministrativeLevel);
    
    // Demo user
    this.memoryData.users.set("demo", {
      id: "demo", email: "demo@indiaawakens.org", firstName: "Demo", lastName: "User",
      profileImageUrl: null, createdAt: new Date(), updatedAt: new Date()
    } as User);
    
    console.log('IndiaAwakens.org platform initialized with memory storage and demo data');
  }

  // Users (for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    await this.ensureConnection();
    if (this.initialized) {
      const user = await UserModel.findOne({ id }).exec();
      return user || undefined;
    } else {
      return this.memoryData.users.get(id);
    }
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    await this.ensureConnection();
    if (this.initialized) {
      const user = await UserModel.findOneAndUpdate(
        { id: userData.id },
        {
          ...userData,
          updatedAt: new Date(),
        },
        {
          upsert: true,
          new: true,
          setDefaultsOnInsert: true
        }
      ).exec();
      return user;
    } else {
      const user: User = {
        ...userData,
        createdAt: this.memoryData.users.get(userData.id)?.createdAt || new Date(),
        updatedAt: new Date()
      } as User;
      this.memoryData.users.set(userData.id, user);
      return user;
    }
  }

  // Issues
  async getIssues(filters?: { category?: string; location?: any; status?: string }): Promise<Issue[]> {
    await this.ensureConnection();
    
    const query: any = {};
    
    if (filters?.category) {
      query.category = filters.category;
    }
    
    if (filters?.status) {
      query.status = filters.status;
    }
    
    if (filters?.location) {
      if (filters.location.state) query['location.state'] = filters.location.state;
      if (filters.location.district) query['location.district'] = filters.location.district;
      if (filters.location.ward) query['location.ward'] = filters.location.ward;
      if (filters.location.panchayat) query['location.panchayat'] = filters.location.panchayat;
    }

    const issues = await IssueModel.find(query).sort({ createdAt: -1 }).exec();
    return issues;
  }

  async getIssue(id: string): Promise<Issue | undefined> {
    await this.ensureConnection();
    const issue = await IssueModel.findById(id).exec();
    return issue || undefined;
  }

  async createIssue(insertIssue: InsertIssue): Promise<Issue> {
    await this.ensureConnection();
    const issue = new IssueModel({
      ...insertIssue,
      upvotes: 0,
      downvotes: 0,
      status: insertIssue.status || "open",
      priority: insertIssue.priority || "medium",
      submittedBy: insertIssue.submittedBy || undefined
    });
    await issue.save();
    return issue;
  }

  async updateIssue(id: string, updates: Partial<Issue>): Promise<Issue | undefined> {
    await this.ensureConnection();
    const issue = await IssueModel.findByIdAndUpdate(id, updates, { new: true }).exec();
    return issue || undefined;
  }

  // Votes
  async getVote(issueId: string, userId: string): Promise<Vote | undefined> {
    await this.ensureConnection();
    const vote = await VoteModel.findOne({ issueId, userId }).exec();
    return vote || undefined;
  }

  async createVote(insertVote: InsertVote): Promise<Vote> {
    await this.ensureConnection();
    
    // Create vote
    const vote = new VoteModel(insertVote);
    await vote.save();
    
    // Update issue vote counts
    const updateField = insertVote.voteType === 'upvote' ? 'upvotes' : 'downvotes';
    await IssueModel.findByIdAndUpdate(insertVote.issueId, { $inc: { [updateField]: 1 } }).exec();
    
    return vote;
  }

  async updateVote(id: string, voteType: string): Promise<Vote | undefined> {
    await this.ensureConnection();
    
    const vote = await VoteModel.findById(id).exec();
    if (!vote) return undefined;
    
    const oldVoteType = vote.voteType;
    vote.voteType = voteType as 'upvote' | 'downvote';
    await vote.save();
    
    // Update issue vote counts
    const updateOps: any = {};
    if (oldVoteType === 'upvote') {
      updateOps.$inc = { upvotes: -1 };
    } else {
      updateOps.$inc = { downvotes: -1 };
    }
    
    const updateNewOps: any = {};
    if (voteType === 'upvote') {
      updateNewOps.$inc = { upvotes: 1 };
    } else {
      updateNewOps.$inc = { downvotes: 1 };
    }
    
    await IssueModel.findByIdAndUpdate(vote.issueId, updateOps).exec();
    await IssueModel.findByIdAndUpdate(vote.issueId, updateNewOps).exec();
    
    return vote;
  }

  async deleteVote(id: string): Promise<boolean> {
    await this.ensureConnection();
    
    const vote = await VoteModel.findById(id).exec();
    if (!vote) return false;
    
    // Update issue vote counts
    const updateField = vote.voteType === 'upvote' ? 'upvotes' : 'downvotes';
    await IssueModel.findByIdAndUpdate(vote.issueId, { $inc: { [updateField]: -1 } }).exec();
    
    await VoteModel.findByIdAndDelete(id).exec();
    return true;
  }

  // Comments
  async getComments(issueId: string): Promise<Comment[]> {
    await this.ensureConnection();
    const comments = await CommentModel.find({ issueId })
      .sort({ locationWeight: -1, createdAt: 1 })
      .exec();
    return comments;
  }

  async createComment(insertComment: InsertComment): Promise<Comment> {
    await this.ensureConnection();
    const comment = new CommentModel({
      ...insertComment,
      parentId: insertComment.parentId || undefined,
      locationWeight: insertComment.locationWeight || 1
    });
    await comment.save();
    return comment;
  }

  // Administrative Levels
  async getAdministrativeLevels(level?: string, parentId?: string): Promise<AdministrativeLevel[]> {
    await this.ensureConnection();
    
    if (this.initialized) {
      const query: any = {};
      if (level) query.level = level;
      if (parentId) query.parentId = parentId;
      
      const levels = await AdministrativeLevelModel.find(query).exec();
      return levels;
    } else {
      const levels = Array.from(this.memoryData.adminLevels.values());
      return levels.filter(l => {
        if (level && l.level !== level) return false;
        if (parentId && l.parentId !== parentId) return false;
        return true;
      });
    }
  }

  async getAdministrativeLevel(id: string): Promise<AdministrativeLevel | undefined> {
    await this.ensureConnection();
    const level = await AdministrativeLevelModel.findOne({ id }).exec();
    return level || undefined;
  }
}

export const storage = new MongoStorage();
