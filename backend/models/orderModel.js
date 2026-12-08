import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    products: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        quantity: { type: Number, required: true },
      },
    ],
    amount: { type: Number, required: true },
    tax: { type: Number, required: true },
    shipping: { type: Number, required: true },
    currency: { type: String, default: "INR" },

    //paymentStatus
    status: {
      type: String,
      enum: ["Pending", "Paid", "Failed","Refunded"],
      default: "Pending",
    },

    // Razorpay fields
    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },
    razorpaySignature: { type: String },

    //order status
    orderStatus: {
      type: String,
      enum: [
        "Pending",
        "Confirmed",
        "Processing",
        "Shipped",
        "Out for delivery",
        "Delivered",
        "Cancelled",
      ],
      default: "Pending",
    },

    //order status history
    statusHistory: [
      {
        status: {
          type: String,
        },
        updatedAt: {
          type: Date,
          default: Date.now,
        },
        message: {
          type: String,
        },
      },
    ],

    //cancellation information
    cancelledAt: {
      type: Date,
    },
    cancellationReason: {
      type: String,
      default:null
    },
  },
  { timestamps: true },
);

export const Order = mongoose.model("Order", orderSchema);
