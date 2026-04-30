const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// 🔌 Connect to MySQL
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

db.connect(err => {
    if (err) {
        console.log(err);
    } else {
        console.log("✅ MySQL Connected");
    }
});
app.get("/", (req, res) => {
    res.send("Backend working!");
});

// GET /api/cities - Fetch all cities
app.get("/api/cities", (req, res) => {
    const query = "SELECT city_id, city_name FROM City";
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// POST /api/cities - Add new city
app.post("/api/cities", (req, res) => {
    const { city_name } = req.body;
    if (!city_name) return res.status(400).json({ error: "City name required" });
    db.query("INSERT INTO City (city_name) VALUES (?)", [city_name], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "City added", id: results.insertId });
    });
});

// PUT /api/cities/:id - Update city
app.put("/api/cities/:id", (req, res) => {
    const { city_name } = req.body;
    db.query("UPDATE City SET city_name = ? WHERE city_id = ?", [city_name, req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "City updated" });
    });
});

// DELETE /api/cities/:id - Delete city
app.delete("/api/cities/:id", (req, res) => {
    db.query("DELETE FROM City WHERE city_id = ?", [req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: "Cannot delete city, it may be in use." });
        res.json({ message: "City deleted" });
    });
});

// --- CRIME CODE ROUTES ---
app.get("/api/crime-codes", (req, res) => {
    db.query("SELECT * FROM Crime", (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post("/api/crime-codes", (req, res) => {
    const { crime_description, crime_domain } = req.body;
    if (!crime_description) return res.status(400).json({ error: "Description required" });
    db.query("INSERT INTO Crime (crime_description, crime_domain) VALUES (?, ?)", [crime_description, crime_domain || ''], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Crime code added", id: results.insertId });
    });
});

app.put("/api/crime-codes/:id", (req, res) => {
    const { crime_description, crime_domain } = req.body;
    db.query("UPDATE Crime SET crime_description = ?, crime_domain = ? WHERE crime_code = ?", [crime_description, crime_domain || '', req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Crime code updated" });
    });
});

app.delete("/api/crime-codes/:id", (req, res) => {
    db.query("DELETE FROM Crime WHERE crime_code = ?", [req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: "Cannot delete crime code, it may be in use." });
        res.json({ message: "Crime code deleted" });
    });
});

// --- WEAPON ROUTES ---
app.get("/api/weapons", (req, res) => {
    db.query("SELECT * FROM Weapon", (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post("/api/weapons", (req, res) => {
    const { weapon_name } = req.body;
    if (!weapon_name) return res.status(400).json({ error: "Weapon name required" });
    db.query("INSERT INTO Weapon (weapon_name) VALUES (?)", [weapon_name], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Weapon added", id: results.insertId });
    });
});

app.put("/api/weapons/:id", (req, res) => {
    const { weapon_name } = req.body;
    db.query("UPDATE Weapon SET weapon_name = ? WHERE weapon_id = ?", [weapon_name, req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Weapon updated" });
    });
});

app.delete("/api/weapons/:id", (req, res) => {
    db.query("DELETE FROM Weapon WHERE weapon_id = ?", [req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: "Cannot delete weapon, it may be in use." });
        res.json({ message: "Weapon deleted" });
    });
});

// POST /api/crimes - Add new crime record
app.post("/api/crimes", (req, res) => {
    const { report_number, date_reported, date_of_occurrence, time_of_occurrence, victim_age, victim_gender, city_id, crime_code, weapon_id, deployment_id } = req.body;
    
    // Ensure all fields are present (basic validation)
    if (!report_number || !city_id || !crime_code) {
        return res.status(400).json({ error: "Missing required fields" });
    }

    const query = `
        INSERT INTO crime_report 
        (report_number, date_reported, date_of_occurrence, time_of_occurrence, victim_age, victim_gender, city_id, crime_code, weapon_id, deployment_id) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    db.query(query, [report_number, date_reported, date_of_occurrence, time_of_occurrence, victim_age, victim_gender, city_id, crime_code, weapon_id, deployment_id], (err, results) => {
        if (err) {
            console.error("Insert Error:", err);
            // Send the actual error code or message to the frontend so it's not misleading
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ error: "Report Number already exists. Please use a unique ID." });
            } else if (err.code === 'ER_NO_REFERENCED_ROW_2') {
                 return res.status(400).json({ error: "Foreign Key Error: The City, Crime Code, Weapon, or Deployment ID does not exist in the database." });
            }
            return res.status(500).json({ error: "Database error: " + err.message });
        }
        res.json({ message: "Crime record added successfully", id: report_number });
    });
});

// POST /api/predict - AI/Rule-based Prediction Hybrid Mock
app.post("/api/predict", async (req, res) => {
    const { city_id, hour, minute, ampm } = req.body;
    
    const timeString = `${hour}:${minute} ${ampm}`;
    
    const prompt = `You are an expert crime analytics AI. 
The user is requesting a crime prediction for City ID: ${city_id} at Time: ${timeString}.
Based on typical urban crime trends, provide a structured JSON response predicting the most likely crimes, likely weapons used, recommended police allocation, and vigilance level.

Respond EXACTLY in this JSON format (pure JSON, no markdown \`\`\` wrappers):
{
  "crimes": [
    { "type": "Crime Name", "likelihood": "High/Medium/Low" }
  ],
  "weapons": ["Weapon 1", "Weapon 2"],
  "policeAllocation": "Description of units to deploy",
  "vigilanceLevel": "Low/Medium/High/Critical",
  "vigilanceDesc": "Short description of action required"
}`;

    try {
        const response = await fetch("http://localhost:8080/v1/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer local"
            },
            body: JSON.stringify({
                model: "mistral",
                messages: [{ role: "user", content: prompt }],
                temperature: 0.3,
                response_format: { type: "json_object" }
            })
        });

        if (!response.ok) {
            throw new Error(`Local LLM Error: ${response.statusText}`);
        }

        const data = await response.json();
        let llmContent = data.choices[0].message.content.trim();
        
        // Ensure any markdown block strings are removed if the model included them
        llmContent = llmContent.replace(/```json/gi, "").replace(/```/g, "").trim();
        
        const prediction = JSON.parse(llmContent);
        
        res.json({
            city_id,
            ...prediction
        });
        
    } catch (error) {
        console.error("Prediction Error:", error);
        res.status(500).json({ error: "Failed to connect to local model. Ensure your llama.cpp server is running on localhost:8080." });
    }
});

app.listen(5000, () => {
    console.log("🚀 Server running on port 5000");
});