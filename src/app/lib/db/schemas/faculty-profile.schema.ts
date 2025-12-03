import { z } from 'zod';

// Section 1: Basic Profile
export const section1Schema = z.object({
  fullName: z.string().min(3, 'Name must be at least 3 characters').max(100),
  gender: z.enum(['Male', 'Female', 'Other']),
  dateOfBirth: z.date().max(new Date(), 'Date cannot be in future'),
  contactMobile: z.string().regex(/^[0-9]{10}$/, 'Must be exactly 10 digits'),
  contactEmail: z.string().email('Invalid email format'),
  address: z.string().min(10, 'Address must be at least 10 characters'),
  photographUrl: z.string().url().optional()
});

// Section 2: Employment
export const section2Schema = z.object({
  designation: z.enum(['Professor', 'Associate Professor', 'Assistant Professor', 'Visiting Faculty']),
  department: z.enum(['IT', 'CSE', 'ECE', 'EEE', 'MECH', 'CIVIL']),
  dateOfJoining: z.date(),
  dateOfJoiningDesignation: z.date(),
  experienceYears: z.object({
    teaching: z.number().min(0).max(50),
    research: z.number().min(0).max(50),
    industry: z.number().min(0).max(50)
  }),
  employmentType: z.enum(['Permanent', 'Contract', 'Visiting'])
});

// Section 3: Qualifications
export const section3Schema = z.object({
  ug: z.object({
    degree: z.string().min(2, 'Degree name required'),
    specialization: z.string().min(2),
    institution: z.string().min(3),
    year: z.number().min(1950).max(new Date().getFullYear())
  }),
  pg: z.object({
    degree: z.string().min(2),
    specialization: z.string().min(2),
    institution: z.string().min(3),
    year: z.number().min(1950).max(new Date().getFullYear())
  }),
  phd: z.object({
    thesisTitle: z.string().min(10),
    university: z.string().min(3),
    yearOfAward: z.number().min(1950).max(new Date().getFullYear()).optional(),
    status: z.enum(['Awarded', 'Pursuing', 'Submitted'])
  }).optional(),
  certifications: z.array(z.object({
    courseName: z.string(),
    platform: z.string(),
    year: z.number().min(2000).max(new Date().getFullYear()),
    certificateUrl: z.string().url().optional()
  }))
});

// Section 4: Teaching
export const section4Schema = z.object({
  coursesTaught: z.array(z.object({
    academicYear: z.string().regex(/^\d{4}-\d{2}$/, 'Format: 2023-24'),
    semester: z.enum(['Odd', 'Even']),
    subjectName: z.string().min(3),
    courseCode: z.string().min(2),
    hoursPerWeek: z.number().min(1).max(20),
    type: z.enum(['Theory', 'Lab', 'Project'])
  })),
  studentFeedbackScore: z.number().min(0).max(5).optional()
});

// Section 5: Research
export const section5Schema = z.object({
  publications: z.array(z.object({
    type: z.enum(['Journal', 'Conference', 'Book Chapter']),
    title: z.string().min(10),
    authors: z.string().min(3),
    journalConference: z.string(),
    indexing: z.enum(['UGC', 'Scopus', 'SCI', 'SCIE', 'WoS', 'Non-Indexed']),
    year: z.number().min(1950).max(new Date().getFullYear() + 1),
    doi: z.string().optional(),
    url: z.string().url().optional()
  })),
  books: z.array(z.object({
    title: z.string(),
    authors: z.string(),
    publisher: z.string(),
    isbn: z.string(),
    year: z.number()
  })),
  patents: z.array(z.object({
    title: z.string(),
    inventors: z.string(),
    patentNumber: z.string().optional(),
    status: z.enum(['Filed', 'Published', 'Granted']),
    filingDate: z.date()
  })),
  researchGuidance: z.object({
    phdSupervised: z.number().min(0).default(0),
    pgSupervised: z.number().min(0).default(0),
    ugSupervised: z.number().min(0).default(0)
  }),
  citationMetrics: z.object({
    hIndex: z.number().optional(),
    i10Index: z.number().optional(),
    totalCitations: z.number().optional(),
    googleScholarUrl: z.string().url().optional()
  })
});

// Section 6: Projects
export const section6Schema = z.object({
  sponsoredProjects: z.array(z.object({
    title: z.string(),
    fundingAgency: z.string(),
    amountInLakhs: z.number().min(0),
    duration: z.string(),
    role: z.enum(['Principal Investigator', 'Co-Investigator']),
    status: z.enum(['Ongoing', 'Completed', 'Sanctioned'])
  })),
  consultancyWork: z.array(z.object({
    title: z.string(),
    client: z.string(),
    amountInLakhs: z.number().min(0),
    duration: z.string(),
    completionDate: z.date().optional()
  }))
});

// Section 7: FDPs
export const section7Schema = z.object({
  attended: z.array(z.object({
    programName: z.string(),
    type: z.enum(['FDP', 'STTP', 'Workshop', 'Seminar', 'Conference']),
    organizingBody: z.string(),
    durationDays: z.number().min(1),
    fromDate: z.date(),
    toDate: z.date()
  })),
  conducted: z.array(z.object({
    programName: z.string(),
    type: z.enum(['FDP', 'Workshop', 'Seminar']),
    role: z.enum(['Coordinator', 'Resource Person', 'Organizer']),
    organizingBody: z.string(),
    date: z.date(),
    participantsCount: z.number().min(1).optional()
  }))
});

// Section 8: Responsibilities
export const section8Schema = z.object({
  roles: z.array(z.object({
    roleName: z.string(),
    fromDate: z.date(),
    toDate: z.date().optional()
  })),
  committees: z.array(z.object({
    committeeName: z.string(),
    position: z.string(),
    fromDate: z.date(),
    toDate: z.date().optional()
  }))
});

// Section 9: Awards
export const section9Schema = z.array(z.object({
  awardName: z.string(),
  awardingBody: z.string(),
  category: z.enum(['Teaching', 'Research', 'Service', 'Other']),
  year: z.number().min(1950).max(new Date().getFullYear()),
  description: z.string().optional()
}));

// Section 10: Memberships
export const section10Schema = z.array(z.object({
  organizationName: z.string(),
  membershipId: z.string(),
  membershipType: z.enum(['Lifetime', 'Annual']),
  yearJoined: z.number().min(1950).max(new Date().getFullYear()),
  validTill: z.number().optional().refine(value => value === undefined || value >= 2000, {
    message: 'Must be at least 2000'
  })
}));

// Section 11: Reports
export const section11Schema = z.object({
  includeInFacultyList: z.boolean().default(true),
  includeInQualificationMatrix: z.boolean().default(true),
  includeInExperienceMatrix: z.boolean().default(true)
});

// Complete Profile Schema
export const completeFacultyProfileSchema = z.object({
  userId: z.string(),
  facultyId: z.string().regex(/^[A-Z]+-FAC-\d{3,}$/, 'Format: DEPT-FAC-001'),
  section1_basicProfile: section1Schema,
  section2_employment: section2Schema,
  section3_qualifications: section3Schema,
  section4_teaching: section4Schema,
  section5_research: section5Schema,
  section6_projects: section6Schema,
  section7_fdps: section7Schema,
  section8_responsibilities: section8Schema,
  section9_awards: section9Schema,
  section10_memberships: section10Schema,
  section11_reports: section11Schema,
  status: z.enum(['Draft', 'Submitted', 'Approved', 'Deactivated']).default('Draft')
});

export type FacultyProfileInput = z.infer<typeof completeFacultyProfileSchema>;
export type Section1Input = z.infer<typeof section1Schema>;
export type Section2Input = z.infer<typeof section2Schema>;
export type Section3Input = z.infer<typeof section3Schema>;
export type Section4Input = z.infer<typeof section4Schema>;
export type Section5Input = z.infer<typeof section5Schema>;
export type Section6Input = z.infer<typeof section6Schema>;
export type Section7Input = z.infer<typeof section7Schema>;
export type Section8Input = z.infer<typeof section8Schema>;