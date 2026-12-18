import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  company: { type: String, required: true, trim: true, maxlength: 100 },
  role: { type: String, required: true, trim: true, maxlength: 100 },
  location: { type: String, trim: true, maxlength: 100, default: "" },
  jobType: { type: String, enum: ["Full-time", "Internship", "Part-time", "Contract", "Other"], default: "Internship" },
  status: { type: String, enum: ["Applied", "Shortlisted", "Interview", "Selected", "Rejected"], default: "Applied" },
  appliedDate: { type: Date, default: Date.now },
  jobUrl: { type: String, trim: true, maxlength: 500, default: "" },
  notes: { type: String, trim: true, maxlength: 1000, default: "" }
}, { timestamps: true });

applicationSchema.index({ user: 1, appliedDate: -1 });
export default mongoose.model("Application", applicationSchema);
