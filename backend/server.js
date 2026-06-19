const express = require('express');
const cors = require('cors');
const { GoogleGenAI } = require('@google/genai');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

app.post('/api/generate-plan', async (req, res) => {
    try {
        const { currentKnowledge, pastExperience, goal, isTech } = req.body;
        
        const prompt = `You are an expert learning guide. Create a detailed, actionable learning plan for a user trying to learn: ${goal}.
        User background:
        - Tech or Non-Tech: ${isTech ? 'Tech' : 'Non-Tech'}
        - Current Knowledge: ${currentKnowledge}
        - Past Experience: ${pastExperience}
        
        Provide the response in a structured JSON format with the following schema:
        {
          "summary": "A brief motivational summary",
          "milestones": [
            {
              "title": "Milestone title",
              "description": "Milestone description",
              "duration": "e.g., Week 1"
            }
          ],
          "resources": [
            {
              "name": "Resource name",
              "type": "Course/Article/Video/etc",
              "url": "https://..."
            }
          ],
          "quiz": [
            {
              "question": "Question text",
              "options": ["Option A", "Option B", "Option C", "Option D"],
              "answer": "Option A"
            }
          ]
        }`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
            }
        });
        
        const plan = JSON.parse(response.text);
        res.json(plan);
    } catch (error) {
        console.error("Error generating plan:", error);
        res.status(500).json({ error: "Failed to generate learning plan" });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
