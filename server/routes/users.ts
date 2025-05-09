import express from "express";
import { storage } from "../database-storage";
import { insertUserSchema } from "@shared/schema";
import { z } from "zod";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const users = await storage.getAllUsers();
    res.json(users);
  } catch (err) {
    console.error("Error getting users:", err);
    res.status(500).json({ error: "Server error getting users" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    
    // Try to find by public_id first
    let user = await storage.getUserByPublicId(id);
    
    // If not found, try as numeric ID
    if (!user) {
      const userId = parseInt(id, 10);
      if (!isNaN(userId)) {
        user = await storage.getUserById(userId);
      }
    }

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(user);
  } catch (err) {
    console.error("Error getting user:", err);
    res.status(500).json({ error: "Server error getting user" });
  }
});

// POST create user
router.post("/", async (req, res) => {
  try {
    // Validate request body
    const validatedData = insertUserSchema.parse(req.body);
    
    // Check if username is already taken
    const existingUser = await storage.getUserByUsername(validatedData.username);
    
    if (existingUser) {
      return res.status(400).json({ error: "Username already exists" });
    }
    
    // Create user
    const user = await storage.createUser(validatedData);
    
    res.status(201).json(user);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ 
        error: "Validation error", 
        details: err.errors 
      });
    }
    
    console.error("Error creating user:", err);
    res.status(500).json({ error: "Server error creating user" });
  }
});

// PUT update user
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const userId = parseInt(id, 10);
    
    if (isNaN(userId)) {
      return res.status(400).json({ error: "Invalid user ID" });
    }
    
    // Validate request body
    const validatedData = insertUserSchema.parse(req.body);
    
    // Check if user exists
    const existingUser = await storage.getUserById(userId);
    
    if (!existingUser) {
      return res.status(404).json({ error: "User not found" });
    }
    
    // Check if username is already taken by another user
    if (validatedData.username !== existingUser.username) {
      const userWithSameUsername = await storage.getUserByUsername(validatedData.username);
      
      if (userWithSameUsername && userWithSameUsername.id !== userId) {
        return res.status(400).json({ error: "Username already exists" });
      }
    }
    
    // Update user
    const updatedUser = await storage.updateUser(userId, validatedData);
    
    res.json(updatedUser);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ 
        error: "Validation error", 
        details: err.errors 
      });
    }
    
    console.error("Error updating user:", err);
    res.status(500).json({ error: "Server error updating user" });
  }
});

// DELETE user
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const userId = parseInt(id, 10);
    
    if (isNaN(userId)) {
      return res.status(400).json({ error: "Invalid user ID" });
    }
    
    // Check if user exists
    const existingUser = await storage.getUserById(userId);
    
    if (!existingUser) {
      return res.status(404).json({ error: "User not found" });
    }
    
    // Delete user
    await storage.deleteUser(userId);
    
    res.status(204).send();
  } catch (err) {
    console.error("Error deleting user:", err);
    res.status(500).json({ error: "Server error deleting user" });
  }
});

export default router;