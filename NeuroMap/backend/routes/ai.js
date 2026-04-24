const express = require("express");
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const Node = require('../models/Node');

// @route POST /api/ai
router.post("/", protect, async (req, res) => {
  try {
    const msg = req.body.message.toLowerCase();
    
    // Fetch user's nodes
    const nodes = await Node.find({ user: req.user._id });
    const totalConcepts = nodes.length;

    let reply = "I'm still learning! Try asking me 'what is [concept]', 'what should I learn next', or 'explain connections'.";

    if (totalConcepts === 0) {
      return res.json({ reply: "Your knowledge graph is empty! Please upload some documents first." });
    }

    if (msg.includes("what is") || msg.includes("explain")) {
      const conceptWords = msg.replace("what is", "").replace("explain", "").trim().split(" ");
      
      // Find the most relevant node
      let foundNode = null;
      for (const word of conceptWords) {
        if (word.length > 2) {
          foundNode = nodes.find(n => n.label.toLowerCase().includes(word));
          if (foundNode) break;
        }
      }

      if (foundNode) {
        let typeStr = foundNode.type === 'main' ? "core" : foundNode.type === 'sub' ? "supporting" : "related";
        reply = `**${foundNode.label}** is a ${typeStr} concept in your knowledge graph. It's an important part of your learning materials.`;
      } else {
        reply = "I couldn't find that concept in your graph. Are you sure it was in the uploaded documents?";
      }
    }
    else if (msg.includes("next") || msg.includes("learn")) {
      const subNodes = nodes.filter(n => n.type === 'sub').map(n => n.label);
      if (subNodes.length > 0) {
        const randomSub = subNodes[Math.floor(Math.random() * subNodes.length)];
        reply = `Based on your graph, I recommend learning more about **${randomSub}** next.`;
      } else {
        reply = "Follow the first step in your learning path!";
      }
    }
    else if (msg.includes("connection") || msg.includes("graph")) {
      const mainNodes = nodes.filter(n => n.type === 'main').length;
      const subNodes = nodes.filter(n => n.type === 'sub').length;
      reply = `Your knowledge graph currently has **${totalConcepts}** connected topics, including ${mainNodes} core themes and ${subNodes} supporting concepts. Keep uploading to grow your graph!`;
    }

    res.json({ reply });
  } catch (error) {
    console.error("AI Route Error:", error);
    res.status(500).json({ reply: "Sorry, my brain is having trouble right now." });
  }
});

module.exports = router;