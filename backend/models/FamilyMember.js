import mongoose from 'mongoose';

const familyMemberSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: [true, 'Patient reference is required.'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Family member name is required.'],
      trim: true,
      minlength: [1, 'Name is required.'],
      maxlength: [100, 'Name cannot exceed 100 characters.'],
    },
    relationship: {
      type: String,
      required: [true, 'Relationship is required.'],
      trim: true,
      minlength: [1, 'Relationship is required.'],
      maxlength: [60, 'Relationship cannot exceed 60 characters.'],
    },
    profileImage: {
      type: String,
      trim: true,
      maxlength: [500, 'Profile image URL cannot exceed 500 characters.'],
      default: '',
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters.'],
      default: '',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

familyMemberSchema.index({ patientId: 1, createdAt: -1 });

const FamilyMember =
  mongoose.models.FamilyMember || mongoose.model('FamilyMember', familyMemberSchema);

export default FamilyMember;
