import mongoose from 'mongoose';

const memorySchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: [true, 'Patient reference is required.'],
      index: true,
    },
    caregiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Caregiver',
      required: [true, 'Caregiver reference is required.'],
      index: true,
    },
    familyMemberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FamilyMember',
      default: null,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Memory title is required.'],
      trim: true,
      minlength: [2, 'Memory title must be at least 2 characters.'],
      maxlength: [120, 'Memory title cannot exceed 120 characters.'],
    },
    caption: {
      type: String,
      trim: true,
      maxlength: [1500, 'Memory caption cannot exceed 1500 characters.'],
      default: '',
    },
    memoryDate: {
      type: Date,
      required: [true, 'Memory date is required.'],
    },
    storageKey: {
      type: String,
      required: [true, 'Storage reference key is required.'],
      trim: true,
      maxlength: [320, 'Storage key cannot exceed 320 characters.'],
      unique: true,
    },
    mimeType: {
      type: String,
      required: [true, 'Image MIME type is required.'],
      enum: ['image/jpeg', 'image/png', 'image/webp'],
    },
    fileSize: {
      type: Number,
      required: [true, 'File size is required.'],
      min: [1, 'File size must be positive.'],
      max: [5 * 1024 * 1024, 'File size cannot exceed 5 MB.'],
    },
    width: {
      type: Number,
      min: [1, 'Image width must be positive.'],
      max: [10000, 'Image width exceeds limit.'],
    },
    height: {
      type: Number,
      min: [1, 'Image height must be positive.'],
      max: [10000, 'Image height exceeds limit.'],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Caregiver',
      required: [true, 'Creator reference is required.'],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.storageKey;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      transform(_doc, ret) {
        delete ret.storageKey;
        delete ret.__v;
        return ret;
      },
    },
  }
);

memorySchema.index({ caregiverId: 1, patientId: 1, memoryDate: -1 });
memorySchema.index({ patientId: 1, createdAt: -1 });

const Memory = mongoose.models.Memory || mongoose.model('Memory', memorySchema);

export default Memory;
