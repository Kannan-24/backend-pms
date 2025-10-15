const express = require("express");
const app = express();
const cors = require("cors");
const pool = require("./config/db"); 

// Middleware
app.use(cors());
app.use(express.json());

app.post("/pms", async (req, res) => {
  try {
    const { patientid, name, phone, address, gender, age, blood_type, diagnosis } = req.body;

    const newPatient = await pool.query(
      `INSERT INTO patients (patientid, name, phone, address, gender, age, blood_type, diagnosis)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       RETURNING *`,
      [patientid, name, phone, address, gender, age, blood_type, diagnosis]
    );

    res.json(newPatient.rows[0]);
  } catch (err) {
    console.error("POST /pms error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/pms", async (req, res) => {
  try {
    const allPatients = await pool.query("SELECT * FROM patients ORDER BY id ASC");
    res.json(allPatients.rows);
  } catch (err) {
    console.error("GET /pms error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/pms/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const patient = await pool.query("SELECT * FROM patients WHERE id = $1", [id]);

    if (patient.rows.length === 0) {
      return res.status(404).json({ message: "Patient not found" });
    }

    res.json(patient.rows[0]);
  } catch (err) {
    console.error("GET /pms/:id error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

app.put("/pms/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { patientid, name, phone, address, gender, age, blood_type, diagnosis } = req.body;

    const updatedPatient = await pool.query(
      `UPDATE patients
       SET patientid = $1,
           name = $2,
           phone = $3,
           address = $4,
           gender = $5,
           age = $6,
           blood_type = $7,
           diagnosis = $8
       WHERE id = $9
       RETURNING *`,
      [patientid, name, phone, address, gender, age, blood_type, diagnosis, id]
    );

    if (updatedPatient.rows.length === 0) {
      return res.status(404).json({ message: "Patient not found" });
    }

    res.json(updatedPatient.rows[0]);
  } catch (err) {
    console.error("PUT /pms/:id error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

app.delete("/pms/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const deletedPatient = await pool.query(
      "DELETE FROM patients WHERE id = $1 RETURNING *",
      [id]
    );

    if (deletedPatient.rows.length === 0) {
      return res.status(404).json({ message: "Patient not found" });
    }

    res.json({ message: "Patient deleted successfully", patient: deletedPatient.rows[0] });
  } catch (err) {
    console.error("DELETE /pms/:id error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
