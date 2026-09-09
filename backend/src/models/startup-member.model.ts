import { Schema, model, Document } from 'mongoose';

export type MemberRole = 'OWNER' | 'ADMIN' | 'MEMBER' | 'VIEWER';

export interface IStartupMember extends Document {
  startupId: Schema.Types.ObjectId;
  userId: Schema.Types.ObjectId;
  role: MemberRole;
  createdAt: Date;
  updatedAt: Date;
}

const StartupMemberSchema = new Schema<IStartupMember>(
  {
    startupId: {
      type: Schema.Types.ObjectId,
      ref: 'Startup',
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    role: {
      type: String,
      enum: ['OWNER', 'ADMIN', 'MEMBER', 'VIEWER'],
      default: 'MEMBER',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Create compound index for faster queries and uniqueness
StartupMemberSchema.index({ startupId: 1, userId: 1 }, { unique: true });

export const StartupMember = model<IStartupMember>('StartupMember', StartupMemberSchema);
