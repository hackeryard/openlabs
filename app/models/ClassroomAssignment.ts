import mongoose, { Schema, Document, Model } from "mongoose";

export interface AssignmentSubmissionItem {
  studentUserId: mongoose.Types.ObjectId;
  studentName: string;
  studentUsername: string;
  studentEmail: string;
  rollNumber: string;
  quizScore: number | null;
  quizTotal: number | null;
  observations: string;
  conclusion: string;
  telemetrySummary: string;
  status: "submitted" | "reviewed";
  teacherFeedback: string;
  submittedAt: Date;
  updatedAt: Date;
}

export interface IClassroomAssignment extends Document {
  code: string;
  teacherUserId: mongoose.Types.ObjectId;
  teacherName: string;
  teacherEmail: string;
  title: string;
  dueNote: string;
  classNumber: number;
  subject: string;
  labId: string;
  labTitle: string;
  submissions: AssignmentSubmissionItem[];
  createdAt: Date;
  updatedAt: Date;
}

const AssignmentSubmissionSchema = new Schema<AssignmentSubmissionItem>(
  {
    studentUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    studentName: { type: String, default: "" },
    studentUsername: { type: String, default: "" },
    studentEmail: { type: String, default: "" },
    rollNumber: { type: String, default: "" },
    quizScore: { type: Number, default: null },
    quizTotal: { type: Number, default: null },
    observations: { type: String, default: "" },
    conclusion: { type: String, default: "" },
    telemetrySummary: { type: String, default: "" },
    status: {
      type: String,
      enum: ["submitted", "reviewed"],
      default: "submitted",
    },
    teacherFeedback: { type: String, default: "" },
    submittedAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const ClassroomAssignmentSchema = new Schema<IClassroomAssignment>(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    teacherUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    teacherName: { type: String, default: "" },
    teacherEmail: { type: String, default: "" },
    title: { type: String, required: true, trim: true },
    dueNote: { type: String, default: "", trim: true },
    classNumber: { type: Number, required: true, min: 6, max: 12 },
    subject: { type: String, required: true, trim: true },
    labId: { type: String, required: true, trim: true },
    labTitle: { type: String, required: true, trim: true },
    submissions: {
      type: [AssignmentSubmissionSchema],
      default: [],
    },
  },
  { timestamps: true }
);

ClassroomAssignmentSchema.index({ teacherUserId: 1, createdAt: -1 });
ClassroomAssignmentSchema.index({ code: 1, "submissions.studentUserId": 1 });

const ClassroomAssignment: Model<IClassroomAssignment> =
  mongoose.models.ClassroomAssignment ||
  mongoose.model<IClassroomAssignment>(
    "ClassroomAssignment",
    ClassroomAssignmentSchema
  );

export default ClassroomAssignment;
