require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const multer = require("multer");
const path = require("path");

const app = express();
const router = express.Router();

// Middleware
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

// Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log("MongoDB connection error:", err));

// Define Schema & Model
const jobApplicationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  resume: String,
  resumeUrl: String,
  coverLetter: String,
  jobTitle: String,
  jobTag: String,
  jobLocation: String,
  sourceWebsite: String,
  appliedAt: { type: Date, default: Date.now },
});

const JobApplication = mongoose.model("JobApplication", jobApplicationSchema);

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      return cb(new Error("Only PDF files are allowed"), false);
    }
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

// const upload = multer({ storage });
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      return cb(new Error("Only PDF files are allowed"), false);
    }
    cb(null, true);
  },
});

const handleResumeUpload = (req, res, next) => {
  upload.single("resume")(req, res, (error) => {
    if (error) {
      return res.status(400).json({ error: error.message });
    }
    next();
  });
};

const getResumeUrl = (resumePath) =>
  `/${resumePath.replace(/\\/g, "/").replace(/^\/+/, "")}`;

// API Route to Handle Form Submission
const submitApplication = async (req, res) => {
  try {
    const {
      name,
      email,
      appliedAt,
      coverLetter,
      jobTitle,
      jobTag,
      jobLocation,
      sourceWebsite,
    } = req.body;

    if (!name || !email || !req.file) {
      return res.status(400).json({ error: "All fields are required!" });
    }

    // Check if the user has already applied (Only checking email)
    const existingApplication = await JobApplication.findOne({ email });
    if (existingApplication) {
      return res
        .status(400)
        .json({ error: "You have already applied using this email." });
    }

    const newApplication = new JobApplication({
      name,
      email,
      appliedAt: appliedAt || Date.now(),
      resume: req.file.path, // Store file path
      coverLetter,
      jobTitle,
      jobTag,
      jobLocation,
      sourceWebsite,
    });

    await newApplication.save();
    res.status(201).json({ message: "Application submitted successfully!" });
  } catch (error) {
    console.error("Error submitting application:", error);
    res.status(500).json({ error: "Server error, please try again later." });
  }
};

app.post("/apply", handleResumeUpload, submitApplication);
router.post(
  "/applications/apply",
  handleResumeUpload,
  submitApplication,
);

// API Route to Check if Email Already Exists
const checkApplicationEmail = async (req, res) => {
  try {
    const { email } = req.query;

    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const existingUser = await JobApplication.findOne({ email });

    if (existingUser) {
      return res.status(200).json({ exists: true });
    }

    return res.status(200).json({ exists: false });
  } catch (error) {
    console.error("Error checking email:", error);
    res.status(500).json({ error: "Server error, please try again later." });
  }
};

app.get("/check-email", checkApplicationEmail);
router.get("/applications/check-email", checkApplicationEmail);

// **************************************************************************************************************************************************************************

const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const Admin = require("./models/Admin");

// Secret key for JWT
const SECRET_KEY = process.env.JWT_SECRET || "your-secret-key";

// Admin Login Route
router.post("/admin/login", async (req, res) => {
  const { username, email, password } = req.body;
  try {
    const admin = await Admin.findOne({ username: username || email });
    if (!admin) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });
    }

    const token = jwt.sign({ adminId: admin._id }, SECRET_KEY, {
      expiresIn: "1h",
    });
    res.json({ success: true, token });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// Middleware to Protect Admin Routes
const verifyAdmin = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Unauthorized" });

  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    req.adminId = decoded.adminId;
    next();
  } catch (error) {
    return res.status(403).json({ error: "Invalid token" });
  }
};

// Get All Job Applications (Protected)
router.get("/admin/applications", verifyAdmin, async (req, res) => {
  try {
    const applications = await JobApplication.find();
    res.json(
      applications.map((application) => {
        const candidate = application.toObject();
        candidate.resumeUrl =
          candidate.resumeUrl ||
          (candidate.resume ? getResumeUrl(candidate.resume) : "");
        return candidate;
      }),
    );
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

router.post(
  "/admin/applications",
  verifyAdmin,
  handleResumeUpload,
  async (req, res) => {
    try {
      const {
        name,
        email,
        appliedAt,
        coverLetter,
        jobTitle,
        jobTag,
        jobLocation,
        sourceWebsite,
      } = req.body;

      if (
        !name?.trim() ||
        !email?.trim() ||
        !req.file ||
        !jobTitle?.trim() ||
        !jobTag?.trim() ||
        !jobLocation?.trim() ||
        !sourceWebsite?.trim()
      ) {
        return res
          .status(400)
          .json({ error: "All candidate details and a PDF CV are required." });
      }

      const candidate = await JobApplication.create({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        appliedAt: appliedAt || Date.now(),
        resume: req.file.path,
        resumeUrl: getResumeUrl(req.file.path),
        coverLetter: coverLetter?.trim() || "",
        jobTitle: jobTitle.trim(),
        jobTag: jobTag.trim(),
        jobLocation: jobLocation.trim(),
        sourceWebsite: sourceWebsite.trim(),
      });

      res.status(201).json(candidate);
    } catch (error) {
      if (error.code === 11000) {
        return res
          .status(409)
          .json({ error: "A candidate with this email already exists." });
      }
      if (error.name === "ValidationError" || error.name === "CastError") {
        return res.status(400).json({ error: "Candidate details are invalid." });
      }
      console.error("Error creating candidate:", error);
      res.status(500).json({ error: "Server error" });
    }
  },
);

router.delete("/admin/applications/:id", verifyAdmin, async (req, res) => {
  try {
    const application = await JobApplication.findByIdAndDelete(req.params.id);
    if (!application) {
      return res.status(404).json({ error: "Candidate not found." });
    }
    res.json({ message: "Candidate deleted successfully." });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ error: "Candidate ID is invalid." });
    }
    console.error("Error deleting candidate:", error);
    res.status(500).json({ error: "Server error" });
  }
});

app.use("/api", router);

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

module.exports = router;
