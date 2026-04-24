const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { protect } = require('../middleware/authMiddleware');
const { parseFile } = require('../services/fileParser');
const extractConcepts = require('../services/conceptExtractor');
const buildGraph = require('../services/graphBuilder');

// Configure Multer
const storage = multer.diskStorage({
    destination: function(req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function(req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname);
    }
});
const upload = multer({ storage: storage });

// @route POST /api/upload
router.post('/', protect, upload.array('files', 10), async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ message: 'No files uploaded' });
        }

        let totalConceptsExtracted = 0;

        for (const file of req.files) {
            // 1. Parse text from file
            const text = await parseFile(file.path, file.mimetype);
            
            if (text && text.trim().length > 0) {
                // 2. Concept Agent
                const nodes = extractConcepts(text);
                totalConceptsExtracted += nodes.length;
                
                // 3. Relationship Agent & Save
                if (nodes.length > 0) {
                    await buildGraph(req.user._id, nodes, file.originalname);
                }
            }
            
            // Clean up uploaded file optionally
            // fs.unlinkSync(file.path);
        }

        res.json({ 
            message: 'Upload processed successfully',
            conceptsFound: totalConceptsExtracted
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ message: 'Server error during upload processing' });
    }
});

module.exports = router;
