
import express from "express";
import { storage } from "../storage";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const comments = await storage.getAllComments();
    res.json(comments);
  } catch (err) {
    console.error("Error getting comments:", err);
    res.status(500).json({ error: "Server error getting comments" });
  }
});

export default router;
