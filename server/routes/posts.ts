import express from "express";
import { storage } from "../storage";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const posts = await storage.getAllPosts();
    res.json(posts);
  } catch (err) {
    console.error("Error getting posts:", err);
    res.status(500).json({ error: "Server error getting posts" });
  }
});

// GET post by ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const postId = parseInt(id, 10);
    
    if (isNaN(postId)) {
      return res.status(400).json({ error: "Invalid post ID" });
    }
    
    const post = await storage.getPostById(postId);
    
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }
    
    res.json(post);
  } catch (err) {
    console.error("Error getting post:", err);
    res.status(500).json({ error: "Server error getting post" });
  }
});

// GET posts by user ID
router.get("/user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const userIdNum = parseInt(userId, 10);
    
    if (isNaN(userIdNum)) {
      return res.status(400).json({ error: "Invalid user ID" });
    }
    
    const posts = await storage.getPostsByUserId(userIdNum);
    res.json(posts);
  } catch (err) {
    console.error("Error getting user posts:", err);
    res.status(500).json({ error: "Server error getting user posts" });
  }
});

// POST create post
router.post("/", async (req, res) => {
  try {
    // Validate request body
    const validatedData = insertPostSchema.parse(req.body);
    
    // Check if user exists
    const user = await storage.getUserById(validatedData.userId);
    
    if (!user) {
      return res.status(400).json({ error: "User does not exist" });
    }
    
    // Create post
    const post = await storage.createPost(validatedData);
    
    res.status(201).json(post);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ 
        error: "Validation error", 
        details: err.errors 
      });
    }
    
    console.error("Error creating post:", err);
    res.status(500).json({ error: "Server error creating post" });
  }
});

// PUT update post
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const postId = parseInt(id, 10);
    
    if (isNaN(postId)) {
      return res.status(400).json({ error: "Invalid post ID" });
    }
    
    // Validate request body
    const validatedData = insertPostSchema.parse(req.body);
    
    // Check if post exists
    const existingPost = await storage.getPostById(postId);
    
    if (!existingPost) {
      return res.status(404).json({ error: "Post not found" });
    }
    
    // Check if user exists
    const user = await storage.getUserById(validatedData.userId);
    
    if (!user) {
      return res.status(400).json({ error: "User does not exist" });
    }
    
    // Update post
    const updatedPost = await storage.updatePost(postId, {
      title: validatedData.title,
      content: validatedData.content
    });
    
    res.json(updatedPost);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ 
        error: "Validation error", 
        details: err.errors 
      });
    }
    
    console.error("Error updating post:", err);
    res.status(500).json({ error: "Server error updating post" });
  }
});

// DELETE post
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const postId = parseInt(id, 10);
    
    if (isNaN(postId)) {
      return res.status(400).json({ error: "Invalid post ID" });
    }
    
    // Check if post exists
    const existingPost = await storage.getPostById(postId);
    
    if (!existingPost) {
      return res.status(404).json({ error: "Post not found" });
    }
    
    // Delete post
    await storage.deletePost(postId);
    
    res.status(204).send();
  } catch (err) {
    console.error("Error deleting post:", err);
    res.status(500).json({ error: "Server error deleting post" });
  }
});

export default router;