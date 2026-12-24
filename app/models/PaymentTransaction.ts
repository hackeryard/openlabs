import mongoose from "mongoose";

const PaymentEventSchema = new mongoose.Schema(
  {
    type: { type: String, required: true },
    message: { type: String, default: "" },
    source: { type: String, default: "server" },
    code: { type: String, default: null },
    metadata: { type: mongoose.Schema.Types.Mixed, default: null },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const PaymentTransactionSchema = new mongoose.Schema(
  {
    razorpayOrderId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    razorpayPaymentId: {
      type: String,
      default: null,
      index: true,
      sparse: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    userEmail: {
      type: String,
      default: "",
      index: true,
    },
    userName: {
      type: String,
      default: "",
    },
    planId: {
      type: String,
      required: true,
      index: true,
    },
    planName: {
      type: String,
      default: "",
    },
    amountPaise: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: "INR",
    },
    receipt: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["created", "attempted", "paid", "failed", "cancelled", "refunded"],
      default: "created",
      index: true,
    },
    verifiedVia: {
      type: String,
      enum: ["checkout_verify", "reconcile", "webhook", "admin_override", null],
      default: null,
    },
    signatureVerified: {
      type: Boolean,
      default: false,
    },
    paymentMethod: {
      type: String,
      default: null,
    },
    failureCode: {
      type: String,
      default: null,
    },
    failureReason: {
      type: String,
      default: null,
    },
    failureDescription: {
      type: String,
      default: null,
    },
    failureStep: {
      type: String,
      default: null,
    },
    failureSource: {
      type: String,
      default: null,
    },
    subscriptionStartedAt: {
      type: Date,
      default: null,
    },
    subscriptionExpiresAt: {
      type: Date,
      default: null,
    },
    events: {
      type: [PaymentEventSchema],
      default: [],
    },
    lastCheckedAt: {
      type: Date,
      default: null,
    },
    paidAt: {
      type: Date,
      default: null,
    },
    refundedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

PaymentTransactionSchema.index({ userId: 1, createdAt: -1 });
PaymentTransactionSchema.index({ status: 1, createdAt: -1 });

export default mongoose.models.PaymentTransaction ||
  mongoose.model("PaymentTransaction", PaymentTransactionSchema);
