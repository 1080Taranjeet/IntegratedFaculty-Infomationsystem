import mongoose, { Schema, Document, Model } from 'mongoose';
import {
  Gender,
  Designation,
  Department,
  EmploymentType,
  PublicationType,
  IndexingType,
  PatentStatus,
  PhDStatus,
  SemesterType,
  CourseType,
  FDPType,
  FDPRole,
  AwardCategory,
  MembershipType,
  ProfileStatus,
  ProjectStatus,
  AuditLogEntry
} from '@/app/types';

export interface IFacultyProfile extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  facultyId: string;
  
  // Section 1: Basic Profile
  section1_basicProfile: {
    fullName: string;
    gender: Gender;
    dateOfBirth: Date;
    contactMobile: string;
    contactEmail: string;
    address: string;
    photographUrl?: string;
  };
  
  // Section 2: Employment
  section2_employment: {
    designation: Designation;
    department: Department;
    dateOfJoining: Date;
    dateOfJoiningDesignation: Date;
    experienceYears: {
      teaching: number;
      research: number;
      industry: number;
    };
    employmentType: EmploymentType;
  };
  
  // Section 3: Qualifications
  section3_qualifications: {
    ug: {
      degree: string;
      specialization: string;
      institution: string;
      year: number;
    };
    pg: {
      degree: string;
      specialization: string;
      institution: string;
      year: number;
    };
    phd?: {
      thesisTitle: string;
      university: string;
      yearOfAward?: number;
      status: PhDStatus;
    };
    certifications: Array<{
      courseName: string;
      platform: string;
      year: number;
      certificateUrl?: string;
    }>;
  };
  
  // Section 4: Teaching
  section4_teaching: {
    coursesTaught: Array<{
      academicYear: string;
      semester: SemesterType;
      subjectName: string;
      courseCode: string;
      hoursPerWeek: number;
      type: CourseType;
    }>;
    studentFeedbackScore?: number;
  };
  
  // Section 5: Research
  section5_research: {
    publications: Array<{
      type: PublicationType;
      title: string;
      authors: string;
      journalConference: string;
      indexing: IndexingType;
      year: number;
      doi?: string;
      url?: string;
    }>;
    books: Array<{
      title: string;
      authors: string;
      publisher: string;
      isbn: string;
      year: number;
    }>;
    patents: Array<{
      title: string;
      inventors: string;
      patentNumber?: string;
      status: PatentStatus;
      filingDate?: Date;
    }>;
    researchGuidance: {
      phdSupervised: number;
      pgSupervised: number;
      ugSupervised: number;
    };
    citationMetrics: {
      hIndex?: number;
      i10Index?: number;
      totalCitations?: number;
      googleScholarUrl?: string;
    };
  };
  
  // Section 6: Projects
  section6_projects: {
    sponsoredProjects: Array<{
      title: string;
      fundingAgency: string;
      amountInLakhs: number;
      duration: string;
      role: 'Principal Investigator' | 'Co-Investigator';
      status: ProjectStatus;
    }>;
    consultancyWork: Array<{
      title: string;
      client: string;
      amountInLakhs: number;
      duration: string;
      completionDate?: Date;
    }>;
  };
  
  // Section 7: FDPs
  section7_fdps: {
    attended: Array<{
      programName: string;
      type: FDPType;
      organizingBody: string;
      durationDays: number;
      fromDate: Date;
      toDate: Date;
    }>;
    conducted: Array<{
      programName: string;
      type: Exclude<FDPType, 'STTP'>;
      role: FDPRole;
      organizingBody: string;
      date: Date;
      participantsCount?: number;
    }>;
  };
  
  // Section 8: Responsibilities
  section8_responsibilities: {
    roles: Array<{
      roleName: string;
      fromDate: Date;
      toDate?: Date;
    }>;
    committees: Array<{
      committeeName: string;
      position: string;
      fromDate: Date;
      toDate?: Date;
    }>;
  };
  
  // Section 9: Awards
  section9_awards: Array<{
    awardName: string;
    awardingBody: string;
    category: AwardCategory;
    year: number;
    description?: string;
  }>;
  
  // Section 10: Memberships
  section10_memberships: Array<{
    organizationName: string;
    membershipId?: string;
    membershipType: MembershipType;
    yearJoined: number;
    validTill?: number;
  }>;
  
  // Section 11: Reports
  section11_reports: {
    includeInFacultyList: boolean;
    includeInQualificationMatrix: boolean;
    includeInExperienceMatrix: boolean;
  };
  
  // Meta fields
  status: ProfileStatus;
  auditLog: AuditLogEntry[];
  createdAt: Date;
  updatedAt: Date;
  firstLoginAt?: Date;
  photographUploadedAt?: Date;
}

const facultyProfileSchema = new Schema<IFacultyProfile>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  facultyId: {
    type: String,
    required: [true, 'Faculty ID is required'],
    unique: true,
    trim: true,
    match: [/^[A-Z]+-FAC-\d{3,}$/, 'Faculty ID must follow format: DEPT-FAC-001']
  },
  
  // Section 1
  section1_basicProfile: {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      minlength: [3, 'Name must be at least 3 characters'],
      maxlength: [100, 'Name must not exceed 100 characters']
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
      required: true
    },
    dateOfBirth: {
      type: Date,
      required: true,
      validate: {
        validator: (v: Date) => v < new Date(),
        message: 'Date of birth must be in the past'
      }
    },
    contactMobile: {
      type: String,
      required: true,
      match: [/^[0-9]{10}$/, 'Mobile must be exactly 10 digits']
    },
    contactEmail: {
      type: String,
      required: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email format']
    },
    address: {
      type: String,
      required: true,
      minlength: [10, 'Address must be at least 10 characters']
    },
    photographUrl: String
  },
  
  // Section 2
  section2_employment: {
    designation: {
      type: String,
      enum: ['Professor', 'Associate Professor', 'Assistant Professor', 'Visiting Faculty'],
      required: true
    },
    department: {
      type: String,
      enum: ['IT', 'CSE', 'ECE', 'EEE', 'MECH', 'CIVIL'],
      required: true
    },
    dateOfJoining: {
      type: Date,
      required: true
    },
    dateOfJoiningDesignation: {
      type: Date,
      required: true
    },
    experienceYears: {
      teaching: {
        type: Number,
        min: [0, 'Experience cannot be negative'],
        max: [50, 'Experience seems too high'],
        default: 0
      },
      research: {
        type: Number,
        min: [0, 'Experience cannot be negative'],
        max: [50, 'Experience seems too high'],
        default: 0
      },
      industry: {
        type: Number,
        min: [0, 'Experience cannot be negative'],
        max: [50, 'Experience seems too high'],
        default: 0
      }
    },
    employmentType: {
      type: String,
      enum: ['Permanent', 'Contract', 'Visiting'],
      required: true
    }
  },
  
  // Section 3
  section3_qualifications: {
    ug: {
      degree: { type: String, required: [true, 'UG degree is required'] },
      specialization: { type: String, required: true },
      institution: { type: String, required: true },
      year: {
        type: Number,
        required: true,
        min: [1950, 'Year must be 1950 or later'],
        max: [new Date().getFullYear(), 'Year cannot be in future']
      }
    },
    pg: {
      degree: { type: String, required: [true, 'PG degree is required'] },
      specialization: { type: String, required: true },
      institution: { type: String, required: true },
      year: {
        type: Number,
        required: true,
        min: [1950, 'Year must be 1950 or later'],
        max: [new Date().getFullYear(), 'Year cannot be in future']
      }
    },
    phd: {
      thesisTitle: String,
      university: String,
      yearOfAward: {
        type: Number,
        min: [1950, 'Year must be 1950 or later'],
        max: [new Date().getFullYear(), 'Year cannot be in future']
      },
      status: {
        type: String,
        enum: ['Awarded', 'Pursuing', 'Submitted']
      }
    },
    certifications: [new Schema({
      courseName: { type: String, required: true },
      platform: { type: String, required: true },
      year: {
        type: Number,
        required: true,
        min: [2000, 'Year must be 2000 or later'],
        max: [new Date().getFullYear(), 'Year cannot be in future']
      },
      certificateUrl: String
    })]
  },
  
  // Section 4
  section4_teaching: {
    coursesTaught: [new Schema({
      academicYear: {
        type: String,
        required: true,
        match: [/^\d{4}-\d{2}$/, 'Academic year must be in format YYYY-YY']
      },
      semester: {
        type: String,
        enum: ['Odd', 'Even'],
        required: true
      },
      subjectName: { type: String, required: true },
      courseCode: { type: String, required: true },
      hoursPerWeek: {
        type: Number,
        required: true,
        min: [1, 'At least 1 hour per week'],
        max: [20, 'Cannot exceed 20 hours per week']
      },
      type: {
        type: String,
        enum: ['Theory', 'Lab', 'Project'],
        required: true
      }
    })],
    studentFeedbackScore: {
      type: Number,
      min: [0, 'Score cannot be negative'],
      max: [5, 'Score cannot exceed 5']
    }
  },
  
  // Section 5
  section5_research: {
    publications: [new Schema({
      type: {
        type: String,
        enum: ['Journal', 'Conference', 'Book Chapter'],
        required: true
      },
      title: { type: String, required: true },
      authors: { type: String, required: true },
      journalConference: { type: String, required: true },
      indexing: {
        type: String,
        enum: ['UGC', 'Scopus', 'SCI', 'SCIE', 'WoS', 'Non-Indexed'],
        required: true
      },
      year: {
        type: Number,
        required: true,
        min: [1950, 'Year must be 1950 or later'],
        max: [new Date().getFullYear() + 1, 'Year cannot be too far in future']
      },
      doi: String,
      url: String
    })],
    books: [new Schema({
      title: { type: String, required: true },
      authors: { type: String, required: true },
      publisher: { type: String, required: true },
      isbn: { type: String, required: true },
      year: {
        type: Number,
        required: true,
        min: [1950, 'Year must be 1950 or later'],
        max: [new Date().getFullYear(), 'Year cannot be in future']
      }
    })],
    patents: [new Schema({
      title: { type: String, required: true },
      inventors: { type: String, required: true },
      patentNumber: String,
      status: {
        type: String,
        enum: ['Filed', 'Published', 'Granted'],
        required: true
      },
      filingDate: Date
    })],
    researchGuidance: {
      phdSupervised: {
        type: Number,
        min: 0,
        default: 0
      },
      pgSupervised: {
        type: Number,
        min: 0,
        default: 0
      },
      ugSupervised: {
        type: Number,
        min: 0,
        default: 0
      }
    },
    citationMetrics: {
      hIndex: { type: Number, min: 0 },
      i10Index: { type: Number, min: 0 },
      totalCitations: { type: Number, min: 0 },
      googleScholarUrl: String
    }
  },
  
  // Section 6
  section6_projects: {
    sponsoredProjects: [new Schema({
      title: { type: String, required: true },
      fundingAgency: { type: String, required: true },
      amountInLakhs: {
        type: Number,
        required: true,
        min: [0, 'Amount cannot be negative']
      },
      duration: { type: String, required: true },
      role: {
        type: String,
        enum: ['Principal Investigator', 'Co-Investigator'],
        required: true
      },
      status: {
        type: String,
        enum: ['Ongoing', 'Completed', 'Sanctioned'],
        required: true
      }
    })],
    consultancyWork: [new Schema({
      title: { type: String, required: true },
      client: { type: String, required: true },
      amountInLakhs: {
        type: Number,
        required: true,
        min: [0, 'Amount cannot be negative']
      },
      duration: { type: String, required: true },
      completionDate: Date
    })]
  },
  
  // Section 7
  section7_fdps: {
    attended: [new Schema({
      programName: { type: String, required: true },
      type: {
        type: String,
        enum: ['FDP', 'STTP', 'Workshop', 'Seminar', 'Conference'],
        required: true
      },
      organizingBody: { type: String, required: true },
      durationDays: {
        type: Number,
        required: true,
        min: [1, 'Duration must be at least 1 day']
      },
      fromDate: { type: Date, required: true },
      toDate: { type: Date, required: true }
    })],
    conducted: [new Schema({
      programName: { type: String, required: true },
      type: {
        type: String,
        enum: ['FDP', 'Workshop', 'Seminar'],
        required: true
      },
      role: {
        type: String,
        enum: ['Coordinator', 'Resource Person', 'Organizer'],
        required: true
      },
      organizingBody: { type: String, required: true },
      date: { type: Date, required: true },
      participantsCount: {
        type: Number,
        min: [1, 'Must have at least 1 participant']
      }
    })]
  },
  
  // Section 8
  section8_responsibilities: {
    roles: [new Schema({
      roleName: { type: String, required: true },
      fromDate: { type: Date, required: true },
      toDate: Date
    })],
    committees: [new Schema({
      committeeName: { type: String, required: true },
      position: { type: String, required: true },
      fromDate: { type: Date, required: true },
      toDate: Date
    })]
  },
  
  // Section 9
  section9_awards: [new Schema({
    awardName: { type: String, required: true },
    awardingBody: { type: String, required: true },
    category: {
      type: String,
      enum: ['Teaching', 'Research', 'Service', 'Other'],
      required: true
    },
    year: {
      type: Number,
      required: true,
      min: [1950, 'Year must be 1950 or later'],
      max: [new Date().getFullYear(), 'Year cannot be in future']
    },
    description: String
  })],
  
  // Section 10
  section10_memberships: [new Schema({
    organizationName: { type: String, required: true },
    membershipId: String,
    membershipType: {
      type: String,
      enum: ['Lifetime', 'Annual'],
      required: true
    },
    yearJoined: {
      type: Number,
      required: true,
      min: [1950, 'Year must be 1950 or later'],
      max: [new Date().getFullYear(), 'Year cannot be in future']
    },
    validTill: Number
  })],
  
  // Section 11
  section11_reports: {
    includeInFacultyList: {
      type: Boolean,
      default: true
    },
    includeInQualificationMatrix: {
      type: Boolean,
      default: true
    },
    includeInExperienceMatrix: {
      type: Boolean,
      default: true
    }
  },
  
  // Meta fields
  status: {
    type: String,
    enum: ['Draft', 'Submitted', 'Approved', 'Deactivated'],
    default: 'Draft'
  },
  auditLog: [new Schema({
    action: { type: String, required: true },
    performedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    performedByName: { type: String, required: true },
    performedByRole: {
      type: String,
      enum: ['admin', 'teacher'],
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    changes: [new Schema({
      field: { type: String, required: true },
      oldValue: Schema.Types.Mixed,
      newValue: Schema.Types.Mixed
    })]
  })],
  firstLoginAt: Date,
  photographUploadedAt: Date
}, {
  timestamps: true
});

// Indexes
facultyProfileSchema.index({ 'section2_employment.department': 1 });
facultyProfileSchema.index({ status: 1 });
facultyProfileSchema.index({ 'section1_basicProfile.fullName': 'text' });

// Model singleton pattern
const FacultyProfile: Model<IFacultyProfile> = 
  mongoose.models.FacultyProfile || 
  mongoose.model<IFacultyProfile>('FacultyProfile', facultyProfileSchema);

export default FacultyProfile;