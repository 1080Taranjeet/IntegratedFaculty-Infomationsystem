import { ObjectId } from 'mongoose';

// User Types
export type UserRole = 'admin' | 'teacher';

export type Gender = 'Male' | 'Female' | 'Other';
export type Designation = 'Professor' | 'Associate Professor' | 'Assistant Professor' | 'Visiting Faculty';
export type Department = 'IT' | 'CSE' | 'ECE' | 'EEE' | 'MECH' | 'CIVIL';
export type EmploymentType = 'Permanent' | 'Contract' | 'Visiting';
export type SemesterType = 'Odd' | 'Even';
export type CourseType = 'Theory' | 'Lab' | 'Project';
export type PublicationType = 'Journal' | 'Conference' | 'Book Chapter';
export type IndexingType = 'UGC' | 'Scopus' | 'SCI' | 'SCIE' | 'WoS' | 'Non-Indexed';
export type PatentStatus = 'Filed' | 'Published' | 'Granted';
export type PhDStatus = 'Awarded' | 'Pursuing' | 'Submitted';
export type FDPType = 'FDP' | 'STTP' | 'Workshop' | 'Seminar' | 'Conference';
export type FDPRole = 'Coordinator' | 'Resource Person' | 'Organizer';
export type AwardCategory = 'Teaching' | 'Research' | 'Service' | 'Other';
export type MembershipType = 'Lifetime' | 'Annual';
export type ProfileStatus = 'Draft' | 'Submitted' | 'Approved' | 'Deactivated';
export type ProjectStatus = 'Ongoing' | 'Completed' | 'Sanctioned';

// Report Types
export type ReportType = 
  | 'FacultyList' 
  | 'QualificationMatrix' 
  | 'ExperienceMatrix' 
  | 'ContributionsReport' 
  | 'TeachingAssignments' 
  | 'AchievementsReport';
export type ReportFormat = 'pdf' | 'xlsx';

// Email Types
export type EmailTemplateType = 
  | 'teacher-registration' 
  | 'account-approved' 
  | 'account-rejected' 
  | 'report-ready';
export type EmailStatus = 'queued' | 'sent' | 'failed';

// Audit Log
export interface AuditLogEntry {
  action: string;
  performedBy: any; // MongoDB ObjectId
  performedByName: string;
  performedByRole: UserRole;
  timestamp: Date;
  changes: {
    field: string;
    oldValue: any;
    newValue: any;
  }[];
}