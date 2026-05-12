// ============================================================
// NexusAI — Conversation & Message Models (Mongoose)
// ============================================================

import mongoose, { Schema, Document } from 'mongoose';
import { IConversation, IMessage } from '../types';

export interface IConversationDocument extends Omit<IConversation, '_id'>, Document {}

const ToolCallSchema = new Schema({
  id: String,
  name: String,
  input: Schema.Types.Mixed,
});

const ToolResultSchema = new Schema({
  toolCallId: String,
  output: String,
  error: String,
});

const RAGSourceSchema = new Schema({
  content: String,
  source: String,
  score: Number,
});

const MessageMetadataSchema = new Schema({
  tokens: Number,
  model: String,
  latency: Number,
  sources: [RAGSourceSchema],
});

const MessageSchema = new Schema<IMessage>(
  {
    role: {
      type: String,
      enum: ['user', 'assistant', 'system', 'tool'],
      required: true,
    },
    content: { type: String, required: true },
    toolCalls: [ToolCallSchema],
    toolResults: [ToolResultSchema],
    metadata: { type: MessageMetadataSchema, default: () => ({}) },
  },
  { timestamps: true }
);

const ConversationMetadataSchema = new Schema({
  tokenCount: { type: Number, default: 0 },
  filesAttached: [String],
  agentSteps: { type: Number, default: 0 },
});

const ConversationSchema = new Schema<IConversationDocument>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      default: 'New Conversation',
      maxlength: 100,
    },
    model: {
      type: String,
      required: true,
      default: 'gpt-4o',
    },
    agentType: {
      type: String,
      enum: ['chat', 'research', 'code', 'document', 'automation', 'custom'],
      default: 'chat',
    },
    messages: [MessageSchema],
    metadata: { type: ConversationMetadataSchema, default: () => ({}) },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Index for fast user conversation lookups
ConversationSchema.index({ userId: 1, updatedAt: -1 });

// Update token count when messages are added
ConversationSchema.methods.addMessage = function (message: IMessage) {
  this.messages.push(message);
  this.metadata.tokenCount += message.metadata?.tokens || 0;
};

export const Conversation = mongoose.model<IConversationDocument>(
  'Conversation',
  ConversationSchema
);
