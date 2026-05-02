const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Teacher name is required'],
    trim: true
  },
  school: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'School',
    required: [true, 'School reference is required'],
    index: true
  },
  employeeId: {
    type: String,
    trim: true,
    unique: true,
    sparse: true
  },
  designation: {
    type: String,
    enum: ['Principal', 'Vice Principal', 'PGT', 'TGT', 'PRT', 'Lecturer', 'Assistant Teacher', 'Guest Teacher'],
    default: 'Assistant Teacher'
  },
  subject: {
    type: String,
    trim: true
  },
  qualification: {
    type: String,
    enum: ['PhD', 'M.Ed', 'B.Ed', 'D.El.Ed', 'M.A', 'B.A', 'M.Sc', 'B.Sc', 'Other'],
    default: 'B.Ed'
  },
  dateOfJoining: {
    type: Date
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
    required: true
  },
  contactNumber: {
    type: String,
    trim: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

teacherSchema.index({ school: 1, designation: 1 });

module.exports = mongoose.model('Teacher', teacherSchema);
