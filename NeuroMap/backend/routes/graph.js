const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const Node = require('../models/Node');
const Edge = require('../models/Edge');
const generateLearningPath = require('../services/learningPath');

// @route GET /api/graph
router.get('/', protect, async (req, res) => {
    try {
        const nodes = await Node.find({ user: req.user._id });
        const edges = await Edge.find({ user: req.user._id });
        
        // Format for vis.js
        const visNodes = nodes.map(n => ({
            id: n._id.toString(),
            label: n.label,
            title: n.description || n.label,
            group: n.type
        }));
        
        const visEdges = edges.map(e => ({
            id: e._id.toString(),
            from: e.from.toString(),
            to: e.to.toString(),
            label: e.label,
            arrows: 'to'
        }));

        // Generate learning path logically
        const mainNodes = nodes.filter(n => n.type === 'main').map(n => n.label);
        const subNodes = nodes.filter(n => n.type === 'sub').map(n => n.label);
        const relatedNodes = nodes.filter(n => n.type === 'related').map(n => n.label);

        const learningPath = generateLearningPath({ main: mainNodes, sub: subNodes, related: relatedNodes });
        
        res.json({ nodes: visNodes, edges: visEdges, learningPath });
    } catch (error) {
        console.error("Graph Route Error:", error);
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
