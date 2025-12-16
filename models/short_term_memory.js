// models/SessionMemory.js

import mongoose from 'mongoose';

// --- Schema Definition ---
const SessionMemorySchema = new mongoose.Schema({
  // 1. The unique identifier, mapped directly from the cookie's Session ID (sid)
  userId: { 
    type: String,
    required: true,
    unique: true, // Crucial: Ensures only one memory document per user session
    index: true   // Allows for fast lookups based on the sid
  },
  
  // 2. The list of strings to hold the conversation history/context
  context: {
    type: [String], // An array of text strings
    default: []     // Initializes as an empty array
  },

  // 3. TTL Index Placeholder (Optional but Recommended)
  // This field will be used by MongoDB to automatically delete the document 
  // after a certain period (e.g., 24 hours), managing your short-term memory.
  expiresAt: {
    type: Date,
    default: Date.now,
    // Note: The actual TTL index configuration is done outside of Mongoose, 
    // usually in the DB management tool or driver code.
  }
}, 
{
  timestamps: true // Adds createdAt and updatedAt timestamps automatically
});

// --- Model Creation ---
const SessionMemory = mongoose.model('SessionMemory', SessionMemorySchema);
export { SessionMemory };