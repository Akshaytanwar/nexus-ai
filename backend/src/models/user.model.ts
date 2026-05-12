// ============================================================
// NexusAI — User Model (Mongoose)
// ============================================================

import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';
import { IUser } from '../types';

export interface IUserDocument extends Omit<IUser, '_id'>, Document {
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const ApiKeySchema = new Schema({
  provider: { type: String, enum: ['openai', 'anthropic', 'gemini', 'serper'], required: true },
  key: { type: String, required: true },
  isActive: { type: Boolean, default: true },
});

const PreferencesSchema = new Schema({
  defaultModel: { type: String, default: 'gpt-4o' },
  theme: { type: String, enum: ['light', 'dark', 'system'], default: 'system' },
  streamingEnabled: { type: Boolean, default: true },
  maxTokens: { type: Number, default: 2000, min: 100, max: 32000 },
  temperature: { type: Number, default: 0.7, min: 0, max: 2 },
});

const UserSchema = new Schema<IUserDocument>(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email format'],
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: 2,
      maxlength: 50,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 8,
      select: false, // Never returned in queries by default
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    apiKeys: { type: [ApiKeySchema], default: [] },
    preferences: { type: PreferencesSchema, default: () => ({}) },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Hash password before saving
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
UserSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

// Mask API keys in output (show only last 4 chars)
UserSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.__v;
  obj.apiKeys = obj.apiKeys?.map((k: { provider: string; key: string; isActive: boolean }) => ({
    ...k,
    key: `...${k.key.slice(-4)}`,
  }));
  return obj;
};

export const User = mongoose.model<IUserDocument>('User', UserSchema);
