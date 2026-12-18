import { Router } from "express";
import mongoose from "mongoose";
import Application from "../models/Application.js";
import protect from "../middleware/auth.js";

const router = Router();
router.use(protect);
const statuses = ["Applied", "Shortlisted", "Interview", "Selected", "Rejected"];
const types = ["Full-time", "Internship", "Part-time", "Contract", "Other"];

function validate(body) {
  const company = String(body.company || "").trim();
  const role = String(body.role || "").trim();
  if (!company || company.length > 100) return "Company is required and must be under 100 characters.";
  if (!role || role.length > 100) return "Job role is required and must be under 100 characters.";
  if (body.status && !statuses.includes(body.status)) return "Choose a valid application status.";
  if (body.jobType && !types.includes(body.jobType)) return "Choose a valid job type.";
  if (body.jobUrl && !/^https?:\/\/\S+$/i.test(body.jobUrl)) return "Job link must start with http:// or https://.";
  if (body.notes && String(body.notes).length > 1000) return "Notes cannot exceed 1000 characters.";
  return null;
}

router.get("/", async (req, res, next) => {
  try {
    const { q = "", status = "", sort = "newest" } = req.query;
    const filter = { user: req.userId };
    if (statuses.includes(status)) filter.status = status;
    if (q.trim()) {
      const safe = q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [{ company: new RegExp(safe, "i") }, { role: new RegExp(safe, "i") }];
    }
    const sortBy = sort === "oldest" ? { appliedDate: 1 } : { appliedDate: -1 };
    const applications = await Application.find(filter).sort(sortBy).lean();
    res.json({ applications });
  } catch (error) { next(error); }
});

router.post("/", async (req, res, next) => {
  try {
    const problem = validate(req.body);
    if (problem) return res.status(400).json({ message: problem });
    const application = await Application.create({ ...req.body, user: req.userId });
    res.status(201).json({ application });
  } catch (error) { next(error); }
});

router.put("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid application ID." });
    const problem = validate(req.body);
    if (problem) return res.status(400).json({ message: problem });
    const { company, role, location, jobType, status, appliedDate, jobUrl, notes } = req.body;
    const application = await Application.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { company, role, location, jobType, status, appliedDate, jobUrl, notes },
      { new: true, runValidators: true }
    );
    if (!application) return res.status(404).json({ message: "Application not found." });
    res.json({ application });
  } catch (error) { next(error); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid application ID." });
    const deleted = await Application.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!deleted) return res.status(404).json({ message: "Application not found." });
    res.json({ message: "Application deleted successfully." });
  } catch (error) { next(error); }
});

export default router;
