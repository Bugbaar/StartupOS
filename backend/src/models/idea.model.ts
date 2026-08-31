import { Schema, model, Document } from 'mongoose';

export type IdeaStatus = 'RAW' | 'VALIDATING' | 'VALIDATED' | 'REJECTED';
export type IdeaPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface IIdea extends Document {
  startupId: Schema.Types.ObjectId;
  title: string;
  description: string;
  problem?: string;
  targetCustomer?: string;
  solution?: string;
  status: IdeaStatus;
  priority: IdeaPriority;
  validationScore: number; // 0 - 100
  validationNotes?: string;
  createdBy: Schema.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const IdeaSchema = new Schema<IIdea>(
  {
    startupId: {
      type: Schema.Types.ObjectId,
      ref: 'Startup',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    problem: {
      type: String,
      trim: true,
    },
    targetCustomer: {
      type: String,
      trim: true,
    },
    solution: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['RAW', 'VALIDATING', 'VALIDATED', 'REJECTED'],
      default: 'RAW',
      required: true,
    },
    priority: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH'],
      default: 'MEDIUM',
      required: true,
    },
    validationScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    validationNotes: {
      type: String,
      trim: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Idea = model<IIdea>('Idea', IdeaSchema);
