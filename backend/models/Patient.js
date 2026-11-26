import mongoose from 'mongoose';

const emergencyContactSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      maxlength: [100, 'Emergency contact name cannot exceed 100 characters.'],
      default: '',
    },
    phone: {
      type: String,
      trim: true,
      maxlength: [30, 'Emergency contact phone cannot exceed 30 characters.'],
      default: '',
    },
    relationship: {
      type: String,
      trim: true,
      maxlength: [60, 'Relationship cannot exceed 60 characters.'],
      default: '',
    },
  },
  { _id: false }
);

const patientSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Patient name is required.'],
      trim: true,
      minlength: [2, 'Patient name must be at least 2 characters.'],
      maxlength: [100, 'Patient name cannot exceed 100 characters.'],
    },
    dateOfBirth: {
      type: Date,
      required: [true, 'Date of birth is required.'],
    },
    gender: {
      type: String,
      enum: ['female', 'male', 'non-binary', 'prefer-not-to-say', ''],
      default: '',
    },
    profileImage: {
      type: String,
      trim: true,
      maxlength: [500, 'Profile image URL cannot exceed 500 characters.'],
      default: '',
    },
    medicalNotes: {
      type: String,
      trim: true,
      maxlength: [2000, 'Notes cannot exceed 2000 characters.'],
      default: '',
      select: false,
    },
    caregiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Caregiver',
      required: [true, 'Authorized caregiver reference is required.'],
      index: true,
    },
    emergencyContact: {
      type: emergencyContactSchema,
      default: () => ({}),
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

patientSchema.index({ caregiverId: 1, createdAt: -1 });

const Patient = mongoose.models.Patient || mongoose.model('Patient', patientSchema);

export default Patient;
