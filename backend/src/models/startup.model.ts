import { Schema, model, Document } from 'mongoose';

export type StartupStage = 'IDEA' | 'PRE_SEED' | 'SEED' | 'EARLY_STAGE' | 'GROWTH';

export interface IStartup extends Document {
  name: string;
  tagline?: string;
  description?: string;
  industry?: string;
  stage: StartupStage;
  website?: string;
  teamSize: number;
  ownerId: Schema.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const StartupSchema = new Schema<IStartup>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    tagline: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    industry: {
      type: String,
      trim: true,
    },
    stage: {
      type: String,
      enum: ['IDEA', 'PRE_SEED', 'SEED', 'EARLY_STAGE', 'GROWTH'],
      default: 'IDEA',
    },
    website: {
      type: String,
      trim: true,
    },
    teamSize: {
      type: Number,
      default: 1,
    },
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Startup = model<IStartup>('Startup', StartupSchema);
