'use client';

import { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import {
    LucideUser,
    LucideGraduationCap,
    LucideSchool,
    LucideBookOpen,
    LucideDownload,
    LucideLoader2,
    LucideArrowLeft,
    LucidePrinter,
    LucideCheckCircle2,
    LucideChevronDown,
    LucideSettings,
    LucideAward,
    LucideBriefcase,
    LucideBuilding,
    LucideMail,
    LucidePhone,
    LucideCalendar,
    LucideTrophy,
    LucideFileText,
    LucideCheck,
    LucideEye,
    LucideX,
    LucideFile,
    LucideExternalLink,
    LucideCopy,
    LucideShare2,
    LucideMoreVertical
} from 'lucide-react';
import { toast } from 'sonner';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import html2canvas from 'html2canvas';

declare module 'jspdf' {
    interface jsPDF {
        lastAutoTable: {
            finalY: number;
        };
        getNumberOfPages: () => number;
        setPage: (page: number) => void;
    }
}

interface TeacherProfile {
    _id: string;
    userId: string;
    facultyId: string;
    section1_basicProfile: {
        fullName: string;
        gender: string;
        dateOfBirth: string;
        contactMobile: string;
        contactEmail: string;
        address: string;
        photographUrl?: string;
    };
    section2_employment: {
        designation: string;
        department: string;
        dateOfJoining: string;
        experienceYears: {
            teaching: number;
            research: number;
            industry: number;
        };
        employmentType: string;
    };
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
            status: string;
            yearOfAward?: number;
        };
        certifications?: Array<{
            courseName: string;
            platform: string;
            year: number;
            certificateUrl: string;
        }>;
    };
    section4_teaching: {
        coursesTaught: Array<{
            academicYear: string;
            semester: string;
            subjectName: string;
            courseCode: string;
            hoursPerWeek: number;
            type: string;
        }>;
        studentFeedbackScore?: number;
    };
    section5_research: {
        publications: Array<{
            type: string;
            title: string;
            authors: string;
            journalConference: string;
            indexing?: string;
            year: number;
            doi?: string;
            url?: string;
        }>;
        books?: Array<{
            title: string;
            authors: string;
            publisher: string;
            isbn: string;
            year: number;
        }>;
        patents?: Array<{
            title: string;
            inventors: string;
            patentNumber: string;
            status: string;
            filingDate: string;
        }>;
        researchGuidance?: {
            phdSupervised: number;
            pgSupervised: number;
            ugSupervised: number;
        };
        citationMetrics?: {
            hIndex: number;
            i10Index: number;
            totalCitations: number;
            googleScholarUrl?: string;
        };
    };
    section6_projects?: {
        sponsoredProjects?: Array<{
            title: string;
            fundingAgency: string;
            amountInLakhs: number;
            duration: string;
            role: string;
            status: string;
        }>;
        consultancyWork?: Array<{
            title: string;
            client: string;
            amountInLakhs: number;
            duration: string;
            completionDate?: string;
        }>;
    };
    section7_fdps?: {
        attended?: Array<{
            programName: string;
            type: string;
            organizingBody: string;
            durationDays: number;
            fromDate: string;
            toDate: string;
        }>;
        conducted?: Array<{
            programName: string;
            type: string;
            role: string;
            organizingBody: string;
            date: string;
            participantsCount: number;
        }>;
    };
    section8_responsibilities?: {
        roles?: Array<{
            roleName: string;
            fromDate: string;
            toDate?: string;
        }>;
        committees?: Array<{
            committeeName: string;
            position: string;
            fromDate: string;
            toDate?: string;
        }>;
    };
    section9_awards: Array<{
        awardName: string;
        awardingBody: string;
        category: string;
        year: number;
        description: string;
    }>;
    section10_memberships?: Array<{
        organizationName: string;
        membershipId: string;
        membershipType: string;
        yearJoined: number;
        validTill?: number;
    }>;
    status: 'Draft' | 'Submitted' | 'Approved' | 'Deactivated';
    updatedAt: string;
}

const AVAILABLE_SECTIONS = [
    { id: 'cover', label: 'Cover Page', icon: LucideFile, default: true },
    { id: 'basic-info', label: 'Basic Information', icon: LucideUser, default: true },
    { id: 'qualifications', label: 'Qualifications', icon: LucideGraduationCap, default: true },
    { id: 'teaching', label: 'Teaching', icon: LucideSchool, default: true },
    { id: 'research', label: 'Research', icon: LucideBookOpen, default: true },
    { id: 'projects', label: 'Projects', icon: LucideBriefcase, default: false },
    { id: 'fdps', label: 'FDPs/Workshops', icon: LucideSettings, default: false },
    { id: 'responsibilities', label: 'Responsibilities', icon: LucideBuilding, default: false },
    { id: 'awards', label: 'Awards & Honors', icon: LucideAward, default: true },
    { id: 'memberships', label: 'Memberships', icon: LucideCopy, default: false },
    { id: 'verification', label: 'Verification', icon: LucideCheckCircle2, default: true },
];

export default function GeneratePDFPage() {
    const { data: session, status: sessionStatus } = useSession();
    const router = useRouter();

    const [profile, setProfile] = useState<TeacherProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [generatingPDF, setGeneratingPDF] = useState(false);
    const [selectedSections, setSelectedSections] = useState<Set<string>>(
        new Set(AVAILABLE_SECTIONS.filter(s => s.default).map(s => s.id))
    );
    const [showSectionSelector, setShowSectionSelector] = useState(false);
    const [showPDFPreview, setShowPDFPreview] = useState(false);
    const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);
    const [pdfPages, setPdfPages] = useState<number>(1);
    const [autoPageBreaks, setAutoPageBreaks] = useState(true);
    const previewRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (sessionStatus === 'unauthenticated') {
            router.push('/auth/login');
        } else if (sessionStatus === 'authenticated') {
            fetchProfile();
        }
    }, [sessionStatus, router]);

    const fetchProfile = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/teacher/profile');
            if (response.status === 404 || !response.ok) {
                toast.error('Profile not found. Please create your profile first.');
                router.push('/teacher/dashboard');
                return;
            }
            const data = await response.json();
            setProfile(data.data);
        } catch (error) {
            console.error('Error fetching profile:', error);
            toast.error('Failed to load profile');
            router.push('/teacher/dashboard');
        } finally {
            setLoading(false);
        }
    };

    const toggleSection = (sectionId: string) => {
        const newSelected = new Set(selectedSections);
        if (newSelected.has(sectionId)) {
            newSelected.delete(sectionId);
        } else {
            newSelected.add(sectionId);
        }
        setSelectedSections(newSelected);
        setPdfPreviewUrl(null);
    };

    const selectAll = () => {
        setSelectedSections(new Set(AVAILABLE_SECTIONS.map(s => s.id)));
        setPdfPreviewUrl(null);
    };

    const clearAll = () => {
        setSelectedSections(new Set());
        setPdfPreviewUrl(null);
    };

    const calculateContentHeight = (content: string, fontSize: number, maxWidth: number, doc: jsPDF): number => {
        const lines = doc.splitTextToSize(content, maxWidth);
        const lineHeight = fontSize * 0.35; // mm per line
        return lines.length * lineHeight + 5; // Add padding
    };

    const addSectionWithAutoBreak = (
        doc: jsPDF,
        title: string,
        contentCallback: () => void,
        requiredSpace: number = 30
    ): number => {
        let currentY = doc.internal.pageSize.height - doc.internal.getCurrentPageInfo().pageNumber * doc.internal.pageSize.height;
        currentY = doc.internal.getCurrentPageInfo().pageNumber === 1 ? 280 - currentY : currentY;

        if (currentY + requiredSpace > 280) {
            doc.addPage();
            return 20;
        }
        return currentY;
    };

    const generatePDFPreview = async () => {
        if (!profile) return;

        try {
            setGeneratingPDF(true);
            const doc = await generatePDFInternal(false);

            // Generate preview URL
            const pdfBlob = doc.output('blob');
            const url = URL.createObjectURL(pdfBlob);
            setPdfPreviewUrl(url);
            setPdfPages(doc.getNumberOfPages());
            setShowPDFPreview(true);

            toast.success('PDF preview generated!');
        } catch (error) {
            console.error('Error generating preview:', error);
            toast.error('Failed to generate preview');
        } finally {
            setGeneratingPDF(false);
        }
    };

    const generatePDFInternal = async (forDownload: boolean = true): Promise<jsPDF> => {
        if (!profile) throw new Error('Profile not found');

        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4',
            compress: true
        });

        doc.setProperties({
            title: `Faculty Profile - ${profile.section1_basicProfile.fullName}`,
            subject: 'Faculty Profile Report',
            author: 'Institute of Engineering & Technology',
            keywords: 'faculty, profile, report, academic',
            creator: 'Faculty Profile System'
        });

        let currentY = 20;
        const pageWidth = doc.internal.pageSize.width;
        const margin = 20;
        const contentWidth = pageWidth - 2 * margin;
        const pageHeight = doc.internal.pageSize.height;

        const checkPageBreak = (requiredHeight: number): boolean => {
            if (autoPageBreaks && currentY + requiredHeight > pageHeight - 20) {
                doc.addPage();
                currentY = 20;
                return true;
            }
            return false;
        };

        const addSectionTitle = (title: string, fontSize: number = 14) => {
            checkPageBreak(15);
            doc.setFontSize(fontSize);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(0, 51, 102);
            doc.text(title, margin, currentY);
            currentY += 8;

            doc.setDrawColor(0, 51, 102);
            doc.setLineWidth(0.5);
            doc.line(margin, currentY - 2, pageWidth - margin, currentY - 2);
            currentY += 5;
        };

        const addContentLine = (label: string, value: string, labelWidth: number = 50): void => {
            checkPageBreak(8);
            doc.setFontSize(10);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(60, 60, 60);
            doc.text(`${label}:`, margin, currentY);

            doc.setFont('helvetica', 'normal');
            const lines = doc.splitTextToSize(value, contentWidth - labelWidth - 10);
            doc.text(lines, margin + labelWidth, currentY);

            currentY += Math.max(5, lines.length * 5);
        };

        const addBulletList = (items: string[], bulletChar: string = '•'): void => {
            items.forEach(item => {
                checkPageBreak(6);
                doc.setFontSize(9);
                doc.setFont('helvetica', 'normal');
                doc.setTextColor(0, 0, 0);

                const bulletWidth = doc.getStringUnitWidth(bulletChar) * doc.getFontSize() / doc.internal.scaleFactor;
                doc.text(bulletChar, margin, currentY);

                const lines = doc.splitTextToSize(` ${item}`, contentWidth - 10);
                doc.text(lines, margin + bulletWidth + 2, currentY);

                currentY += Math.max(5, lines.length * 4.5);
            });
        };

        // ==================== COVER PAGE ====================
        if (selectedSections.has('cover')) {
            // University Header
            doc.setFillColor(0, 51, 102);
            doc.rect(0, 0, pageWidth, 40, 'F');

            doc.setFontSize(20);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(255, 255, 255);
            doc.text('INSTITUTE OF ENGINEERING & TECHNOLOGY', pageWidth / 2, 20, { align: 'center' });

            doc.setFontSize(16);
            doc.text('FACULTY PROFILE REPORT', pageWidth / 2, 30, { align: 'center' });

            currentY = 60;

            // Faculty Name
            doc.setFontSize(24);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(0, 0, 0);
            doc.text(profile.section1_basicProfile.fullName.toUpperCase(), pageWidth / 2, currentY, { align: 'center' });

            // Designation and Department
            currentY += 15;
            doc.setFontSize(16);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(100, 100, 100);
            doc.text(profile.section2_employment.designation, pageWidth / 2, currentY, { align: 'center' });

            currentY += 10;
            doc.text(profile.section2_employment.department, pageWidth / 2, currentY, { align: 'center' });

            // Faculty ID and Joining Date
            currentY += 20;
            doc.setFontSize(12);
            doc.setTextColor(0, 51, 102);
            doc.text(`Faculty ID: ${profile.facultyId}`, pageWidth / 2, currentY, { align: 'center' });

            const joiningDate = new Date(profile.section2_employment.dateOfJoining).toLocaleDateString('en-GB');
            currentY += 8;
            doc.text(`Date of Joining: ${joiningDate}`, pageWidth / 2, currentY, { align: 'center' });

            // Total Experience
            const totalExp = profile.section2_employment.experienceYears.teaching +
                profile.section2_employment.experienceYears.research +
                profile.section2_employment.experienceYears.industry;
            currentY += 15;
            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(0, 100, 0);
            doc.text(`Total Experience: ${totalExp} years`, pageWidth / 2, currentY, { align: 'center' });

            // Generated Date
            currentY += 25;
            doc.setFontSize(10);
            doc.setTextColor(150, 150, 150);
            doc.text(`Generated on: ${new Date().toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'long',
                year: 'numeric'
            })}`, pageWidth / 2, currentY, { align: 'center' });

            doc.addPage();
            currentY = 20;
        }

        // ==================== BASIC INFORMATION ====================
        if (selectedSections.has('basic-info')) {
            addSectionTitle('PERSONAL & PROFESSIONAL INFORMATION');

            // Personal Info Table
            const personalInfo = [
                ['Full Name', profile.section1_basicProfile.fullName],
                ['Gender', profile.section1_basicProfile.gender],
                ['Date of Birth', new Date(profile.section1_basicProfile.dateOfBirth).toLocaleDateString('en-GB')],
                ['Contact', profile.section1_basicProfile.contactMobile],
                ['Email', profile.section1_basicProfile.contactEmail],
                ['Address', profile.section1_basicProfile.address],
                ['Designation', profile.section2_employment.designation],
                ['Department', profile.section2_employment.department],
                ['Employment Type', profile.section2_employment.employmentType],
                ['Date of Joining', new Date(profile.section2_employment.dateOfJoining).toLocaleDateString('en-GB')]
            ];

            autoTable(doc, {
                startY: currentY,
                body: personalInfo,
                theme: 'grid',
                styles: {
                    fontSize: 9,
                    cellPadding: 3,
                    lineColor: [200, 200, 200],
                    lineWidth: 0.1,
                    overflow: 'linebreak',
                    cellWidth: 'wrap'
                },
                columnStyles: {
                    0: { fontStyle: 'bold', cellWidth: 45, fillColor: [240, 240, 240] },
                    1: { cellWidth: 'auto' }
                },
                margin: { left: margin, right: margin }
            });

            currentY = (doc as any).lastAutoTable.finalY + 10;

            // Experience Summary
            addSectionTitle('EXPERIENCE SUMMARY', 12);

            const experienceData = [
                ['Teaching', `${profile.section2_employment.experienceYears.teaching} years`],
                ['Research', `${profile.section2_employment.experienceYears.research} years`],
                ['Industry', `${profile.section2_employment.experienceYears.industry} years`]
            ];

            autoTable(doc, {
                startY: currentY,
                head: [['Category', 'Experience']],
                body: experienceData,
                theme: 'striped',
                headStyles: {
                    fillColor: [0, 51, 102],
                    textColor: 255,
                    fontStyle: 'bold',
                    fontSize: 10
                },
                styles: {
                    fontSize: 9,
                    cellPadding: 4
                },
                columnStyles: {
                    0: { fontStyle: 'bold', cellWidth: 50 },
                    1: { cellWidth: 40 }
                },
                margin: { left: margin, right: margin }
            });

            currentY = (doc as any).lastAutoTable.finalY + 15;
        }

        // ==================== QUALIFICATIONS ====================
        if (selectedSections.has('qualifications')) {
            addSectionTitle('ACADEMIC QUALIFICATIONS');

            // UG
            doc.setFontSize(11);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(0, 51, 102);
            doc.text('UNDERGRADUATE', margin, currentY);
            currentY += 6;

            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(0, 0, 0);
            const ugText = `${profile.section3_qualifications.ug.degree} in ${profile.section3_qualifications.ug.specialization}`;
            const ugInst = `${profile.section3_qualifications.ug.institution}, ${profile.section3_qualifications.ug.year}`;

            doc.text(ugText, margin + 5, currentY);
            currentY += 5;
            doc.text(ugInst, margin + 5, currentY);
            currentY += 10;

            // PG
            doc.setFontSize(11);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(0, 51, 102);
            doc.text('POSTGRADUATE', margin, currentY);
            currentY += 6;

            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(0, 0, 0);
            const pgText = `${profile.section3_qualifications.pg.degree} in ${profile.section3_qualifications.pg.specialization}`;
            const pgInst = `${profile.section3_qualifications.pg.institution}, ${profile.section3_qualifications.pg.year}`;

            doc.text(pgText, margin + 5, currentY);
            currentY += 5;
            doc.text(pgInst, margin + 5, currentY);
            currentY += 10;

            // PhD if exists
            if (profile.section3_qualifications.phd) {
                doc.setFontSize(11);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(0, 51, 102);
                doc.text('DOCTOR OF PHILOSOPHY (Ph.D.)', margin, currentY);
                currentY += 6;

                doc.setFontSize(9);
                doc.setFont('helvetica', 'normal');
                const phd = profile.section3_qualifications.phd;

                doc.text(`Thesis: ${phd.thesisTitle}`, margin + 5, currentY);
                currentY += 5;
                doc.text(`University: ${phd.university}`, margin + 5, currentY);
                currentY += 5;
                doc.text(`Status: ${phd.status}`, margin + 5, currentY);
                if (phd.yearOfAward) {
                    currentY += 5;
                    doc.text(`Year Awarded: ${phd.yearOfAward}`, margin + 5, currentY);
                }
                currentY += 10;
            }

            // Certifications
            if (profile.section3_qualifications.certifications && profile.section3_qualifications.certifications.length > 0) {
                addSectionTitle('PROFESSIONAL CERTIFICATIONS', 12);

                profile.section3_qualifications.certifications.forEach((cert, index) => {
                    checkPageBreak(15);
                    doc.setFontSize(9);
                    doc.setFont('helvetica', 'bold');
                    doc.setTextColor(0, 0, 0);
                    doc.text(`${index + 1}. ${cert.courseName}`, margin, currentY);

                    currentY += 5;
                    doc.setFont('helvetica', 'normal');
                    doc.setTextColor(100, 100, 100);
                    doc.text(`${cert.platform} - ${cert.year}`, margin + 5, currentY);

                    currentY += 8;
                });
            }

            currentY += 5;
        }

        // ==================== TEACHING ====================
        if (selectedSections.has('teaching') && profile.section4_teaching.coursesTaught?.length > 0) {
            addSectionTitle('TEACHING EXPERIENCE');

            const teachingData = profile.section4_teaching.coursesTaught.map(course => [
                course.courseCode,
                course.subjectName,
                course.academicYear,
                course.semester,
                course.type,
                course.hoursPerWeek.toString()
            ]);

            autoTable(doc, {
                startY: currentY,
                head: [['Course Code', 'Subject', 'Year', 'Sem', 'Type', 'Hrs/Wk']],
                body: teachingData,
                theme: 'grid',
                headStyles: {
                    fillColor: [0, 51, 102],
                    textColor: 255,
                    fontStyle: 'bold',
                    fontSize: 9
                },
                styles: {
                    fontSize: 8,
                    cellPadding: 3,
                    overflow: 'linebreak',
                    cellWidth: 'wrap'
                },
                columnStyles: {
                    0: { cellWidth: 25 },
                    1: { cellWidth: 45 },
                    2: { cellWidth: 20 },
                    3: { cellWidth: 15 },
                    4: { cellWidth: 20 },
                    5: { cellWidth: 20 }
                },
                margin: { left: margin, right: margin }
            });

            currentY = (doc as any).lastAutoTable.finalY + 10;

            // Student Feedback
            if (profile.section4_teaching.studentFeedbackScore) {
                doc.setFontSize(10);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(0, 51, 102);
                doc.text('Student Feedback Score:', margin, currentY);

                doc.setFont('helvetica', 'normal');
                doc.setTextColor(0, 100, 0);
                doc.text(` ${profile.section4_teaching.studentFeedbackScore}/5.0`, margin + 60, currentY);

                currentY += 10;
            }
        }

        // ==================== RESEARCH ====================
        if (selectedSections.has('research')) {
            addSectionTitle('RESEARCH & PUBLICATIONS');

            // Publications
            if (profile.section5_research.publications?.length > 0) {
                doc.setFontSize(11);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(0, 51, 102);
                doc.text('JOURNAL & CONFERENCE PUBLICATIONS', margin, currentY);
                currentY += 8;

                profile.section5_research.publications.forEach((pub, index) => {
                    checkPageBreak(25);

                    doc.setFontSize(9);
                    doc.setFont('helvetica', 'bold');
                    doc.setTextColor(0, 0, 0);
                    doc.text(`${index + 1}. ${pub.title}`, margin, currentY);
                    currentY += 5;

                    doc.setFont('helvetica', 'italic');
                    doc.setTextColor(100, 100, 100);
                    doc.text(`Authors: ${pub.authors}`, margin + 5, currentY);
                    currentY += 5;

                    doc.setFont('helvetica', 'normal');
                    const details = [
                        `Type: ${pub.type}`,
                        `Journal/Conference: ${pub.journalConference}`,
                        `Year: ${pub.year}`,
                        pub.indexing ? `Indexing: ${pub.indexing}` : ''
                    ].filter(Boolean).join(' | ');

                    const lines = doc.splitTextToSize(details, contentWidth);
                    doc.text(lines, margin + 5, currentY);
                    currentY += lines.length * 4 + 8;
                });
            }

            // Books
            if (profile.section5_research.books?.length > 0) {
                checkPageBreak(15);
                doc.setFontSize(11);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(0, 51, 102);
                doc.text('BOOKS PUBLISHED', margin, currentY);
                currentY += 8;

                profile.section5_research.books.forEach((book, index) => {
                    checkPageBreak(20);
                    doc.setFontSize(9);
                    doc.setFont('helvetica', 'bold');
                    doc.setTextColor(0, 0, 0);
                    doc.text(`${index + 1}. ${book.title}`, margin, currentY);
                    currentY += 5;

                    doc.setFont('helvetica', 'normal');
                    doc.text(`Authors: ${book.authors}`, margin + 5, currentY);
                    currentY += 5;
                    doc.text(`Publisher: ${book.publisher}, ISBN: ${book.isbn}, Year: ${book.year}`, margin + 5, currentY);
                    currentY += 8;
                });
            }

            // Patents
            if (profile.section5_research.patents?.length > 0) {
                checkPageBreak(15);
                doc.setFontSize(11);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(0, 51, 102);
                doc.text('PATENTS', margin, currentY);
                currentY += 8;

                profile.section5_research.patents.forEach((patent, index) => {
                    checkPageBreak(20);
                    doc.setFontSize(9);
                    doc.setFont('helvetica', 'bold');
                    doc.setTextColor(0, 0, 0);
                    doc.text(`${index + 1}. ${patent.title}`, margin, currentY);
                    currentY += 5;

                    doc.setFont('helvetica', 'normal');
                    doc.text(`Inventors: ${patent.inventors}`, margin + 5, currentY);
                    currentY += 5;
                    doc.text(`Patent No: ${patent.patentNumber}, Status: ${patent.status}, Filed: ${new Date(patent.filingDate).toLocaleDateString('en-GB')}`, margin + 5, currentY);
                    currentY += 8;
                });
            }

            // Research Guidance
            if (profile.section5_research.researchGuidance) {
                checkPageBreak(20);
                addSectionTitle('RESEARCH GUIDANCE', 12);

                const guidance = profile.section5_research.researchGuidance;
                const guidanceData = [
                    ['PhD Supervised', guidance.phdSupervised.toString()],
                    ['PG Supervised', guidance.pgSupervised.toString()],
                    ['UG Supervised', guidance.ugSupervised.toString()]
                ];

                autoTable(doc, {
                    startY: currentY,
                    body: guidanceData,
                    theme: 'striped',
                    styles: {
                        fontSize: 9,
                        cellPadding: 4
                    },
                    columnStyles: {
                        0: { fontStyle: 'bold', cellWidth: 60, fillColor: [240, 240, 240] },
                        1: { cellWidth: 40 }
                    },
                    margin: { left: margin, right: margin }
                });

                currentY = (doc as any).lastAutoTable.finalY + 10;
            }

            // Citation Metrics
            if (profile.section5_research.citationMetrics) {
                checkPageBreak(20);
                doc.setFontSize(11);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(0, 51, 102);
                doc.text('CITATION METRICS', margin, currentY);
                currentY += 8;

                const metrics = profile.section5_research.citationMetrics;
                doc.setFontSize(9);
                doc.setFont('helvetica', 'normal');
                doc.text(`h-index: ${metrics.hIndex}`, margin, currentY);
                currentY += 5;
                doc.text(`i10-index: ${metrics.i10Index}`, margin, currentY);
                currentY += 5;
                doc.text(`Total Citations: ${metrics.totalCitations}`, margin, currentY);
                currentY += 10;
            }
        }

        // ==================== PROJECTS ====================
        if (selectedSections.has('projects') && profile.section6_projects) {
            addSectionTitle('RESEARCH PROJECTS & CONSULTANCY');

            // Sponsored Projects
            if (profile.section6_projects.sponsoredProjects?.length > 0) {
                doc.setFontSize(11);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(0, 51, 102);
                doc.text('SPONSORED RESEARCH PROJECTS', margin, currentY);
                currentY += 8;

                profile.section6_projects.sponsoredProjects.forEach((project, index) => {
                    checkPageBreak(25);

                    doc.setFontSize(9);
                    doc.setFont('helvetica', 'bold');
                    doc.setTextColor(0, 0, 0);
                    doc.text(`${index + 1}. ${project.title}`, margin, currentY);
                    currentY += 5;

                    doc.setFont('helvetica', 'normal');
                    doc.text(`Funding Agency: ${project.fundingAgency}`, margin + 5, currentY);
                    currentY += 5;
                    doc.text(`Amount: ₹${project.amountInLakhs} Lakhs, Duration: ${project.duration}`, margin + 5, currentY);
                    currentY += 5;
                    doc.text(`Role: ${project.role}, Status: ${project.status}`, margin + 5, currentY);
                    currentY += 8;
                });
            }

            // Consultancy Work
            if (profile.section6_projects.consultancyWork?.length > 0) {
                checkPageBreak(15);
                doc.setFontSize(11);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(0, 51, 102);
                doc.text('CONSULTANCY WORK', margin, currentY);
                currentY += 8;

                profile.section6_projects.consultancyWork.forEach((work, index) => {
                    checkPageBreak(20);
                    doc.setFontSize(9);
                    doc.setFont('helvetica', 'bold');
                    doc.setTextColor(0, 0, 0);
                    doc.text(`${index + 1}. ${work.title}`, margin, currentY);
                    currentY += 5;

                    doc.setFont('helvetica', 'normal');
                    doc.text(`Client: ${work.client}, Amount: ₹${work.amountInLakhs} Lakhs`, margin + 5, currentY);
                    currentY += 5;
                    doc.text(`Duration: ${work.duration}`, margin + 5, currentY);
                    currentY += 8;
                });
            }
        }

        // ==================== FDPs & WORKSHOPS ====================
        if (selectedSections.has('fdps') && profile.section7_fdps) {
            addSectionTitle('FACULTY DEVELOPMENT PROGRAMS & WORKSHOPS');

            // Attended
            if (profile.section7_fdps.attended?.length > 0) {
                doc.setFontSize(11);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(0, 51, 102);
                doc.text('PROGRAMS ATTENDED', margin, currentY);
                currentY += 8;

                profile.section7_fdps.attended.forEach((program, index) => {
                    checkPageBreak(15);
                    doc.setFontSize(9);
                    doc.setFont('helvetica', 'bold');
                    doc.setTextColor(0, 0, 0);
                    doc.text(`${index + 1}. ${program.programName}`, margin, currentY);
                    currentY += 5;

                    doc.setFont('helvetica', 'normal');
                    doc.text(`Type: ${program.type}, Organizer: ${program.organizingBody}`, margin + 5, currentY);
                    currentY += 5;
                    doc.text(`Duration: ${program.durationDays} days, Date: ${new Date(program.fromDate).toLocaleDateString('en-GB')} - ${new Date(program.toDate).toLocaleDateString('en-GB')}`, margin + 5, currentY);
                    currentY += 8;
                });
            }

            // Conducted
            if (profile.section7_fdps.conducted?.length > 0) {
                checkPageBreak(15);
                doc.setFontSize(11);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(0, 51, 102);
                doc.text('PROGRAMS CONDUCTED', margin, currentY);
                currentY += 8;

                profile.section7_fdps.conducted.forEach((program, index) => {
                    checkPageBreak(15);
                    doc.setFontSize(9);
                    doc.setFont('helvetica', 'bold');
                    doc.setTextColor(0, 0, 0);
                    doc.text(`${index + 1}. ${program.programName}`, margin, currentY);
                    currentY += 5;

                    doc.setFont('helvetica', 'normal');
                    doc.text(`Role: ${program.role}, Organizer: ${program.organizingBody}`, margin + 5, currentY);
                    currentY += 5;
                    doc.text(`Date: ${new Date(program.date).toLocaleDateString('en-GB')}, Participants: ${program.participantsCount}`, margin + 5, currentY);
                    currentY += 8;
                });
            }
        }

        // ==================== RESPONSIBILITIES ====================
        if (selectedSections.has('responsibilities') && profile.section8_responsibilities) {
            addSectionTitle('INSTITUTIONAL RESPONSIBILITIES');

            // Roles
            if (profile.section8_responsibilities.roles?.length > 0) {
                doc.setFontSize(11);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(0, 51, 102);
                doc.text('ADMINISTRATIVE ROLES', margin, currentY);
                currentY += 8;

                profile.section8_responsibilities.roles.forEach((role, index) => {
                    checkPageBreak(10);
                    doc.setFontSize(9);
                    doc.setFont('helvetica', 'bold');
                    doc.setTextColor(0, 0, 0);
                    doc.text(`${index + 1}. ${role.roleName}`, margin, currentY);
                    currentY += 5;

                    doc.setFont('helvetica', 'normal');
                    const fromDate = new Date(role.fromDate).toLocaleDateString('en-GB');
                    const toDate = role.toDate ? new Date(role.toDate).toLocaleDateString('en-GB') : 'Present';
                    doc.text(`Duration: ${fromDate} - ${toDate}`, margin + 5, currentY);
                    currentY += 8;
                });
            }

            // Committees
            if (profile.section8_responsibilities.committees?.length > 0) {
                checkPageBreak(15);
                doc.setFontSize(11);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(0, 51, 102);
                doc.text('COMMITTEE MEMBERSHIPS', margin, currentY);
                currentY += 8;

                profile.section8_responsibilities.committees.forEach((committee, index) => {
                    checkPageBreak(10);
                    doc.setFontSize(9);
                    doc.setFont('helvetica', 'bold');
                    doc.setTextColor(0, 0, 0);
                    doc.text(`${index + 1}. ${committee.committeeName}`, margin, currentY);
                    currentY += 5;

                    doc.setFont('helvetica', 'normal');
                    doc.text(`Position: ${committee.position}`, margin + 5, currentY);
                    currentY += 5;
                    const fromDate = new Date(committee.fromDate).toLocaleDateString('en-GB');
                    const toDate = committee.toDate ? new Date(committee.toDate).toLocaleDateString('en-GB') : 'Present';
                    doc.text(`Duration: ${fromDate} - ${toDate}`, margin + 5, currentY);
                    currentY += 8;
                });
            }
        }

        // ==================== AWARDS & HONORS ====================
        if (selectedSections.has('awards') && profile.section9_awards?.length > 0) {
            addSectionTitle('AWARDS & HONORS');

            profile.section9_awards.forEach((award, index) => {
                checkPageBreak(20);

                // Award card
                doc.setFillColor(255, 248, 225);
                doc.roundedRect(margin - 5, currentY - 3, contentWidth + 10, 25, 2, 2, 'F');

                doc.setFontSize(10);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(0, 0, 0);
                doc.text(`${index + 1}. ${award.awardName}`, margin, currentY + 5);

                doc.setFontSize(9);
                doc.setFont('helvetica', 'italic');
                doc.setTextColor(100, 100, 100);
                doc.text(`Awarded by: ${award.awardingBody}`, margin, currentY + 10);

                doc.setFont('helvetica', 'normal');
                doc.setTextColor(150, 75, 0);
                doc.text(`Year: ${award.year}`, margin + 100, currentY + 10);

                // Category badge
                if (award.category) {
                    doc.setFillColor(0, 102, 204);
                    const categoryWidth = doc.getStringUnitWidth(award.category) * 3 + 6;
                    doc.roundedRect(margin, currentY + 13, categoryWidth, 5, 1, 1, 'F');
                    doc.setTextColor(255, 255, 255);
                    doc.text(award.category, margin + 3, currentY + 16);
                }

                // Description
                if (award.description) {
                    doc.setTextColor(80, 80, 80);
                    const descLines = doc.splitTextToSize(award.description, contentWidth);
                    doc.text(descLines, margin, currentY + 23);
                    currentY += descLines.length * 4 + 15;
                } else {
                    currentY += 20;
                }
            });

            currentY += 5;
        }

        // ==================== MEMBERSHIPS ====================
        if (selectedSections.has('memberships') && profile.section10_memberships?.length > 0) {
            addSectionTitle('PROFESSIONAL MEMBERSHIPS');

            const membershipData = profile.section10_memberships.map(membership => [
                membership.organizationName,
                membership.membershipType,
                membership.yearJoined.toString(),
                membership.validTill ? membership.validTill.toString() : 'Lifetime'
            ]);

            autoTable(doc, {
                startY: currentY,
                head: [['Organization', 'Type', 'Year Joined', 'Valid Till']],
                body: membershipData,
                theme: 'grid',
                headStyles: {
                    fillColor: [0, 51, 102],
                    textColor: 255,
                    fontStyle: 'bold',
                    fontSize: 9
                },
                styles: {
                    fontSize: 8,
                    cellPadding: 3,
                    overflow: 'linebreak',
                    cellWidth: 'wrap'
                },
                columnStyles: {
                    0: { cellWidth: 60 },
                    1: { cellWidth: 40 },
                    2: { cellWidth: 30 },
                    3: { cellWidth: 30 }
                },
                margin: { left: margin, right: margin }
            });

            currentY = (doc as any).lastAutoTable.finalY + 10;
        }

        // ==================== VERIFICATION PAGE ====================
        if (selectedSections.has('verification')) {
            doc.addPage();
            currentY = 100;

            // Verification Seal
            doc.setFillColor(240, 249, 255);
            doc.circle(pageWidth / 2, currentY, 40, 'F');

            doc.setFontSize(36);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(0, 102, 204);
            doc.text('✓', pageWidth / 2, currentY + 10, { align: 'center' });

            doc.setFontSize(14);
            doc.setTextColor(0, 51, 102);
            doc.text('VERIFIED', pageWidth / 2, currentY + 25, { align: 'center' });

            currentY += 60;
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(0, 0, 0);
            doc.text('FACULTY PROFILE VERIFICATION', pageWidth / 2, currentY, { align: 'center' });

            currentY += 10;
            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(100, 100, 100);
            doc.text(`This document certifies that the faculty profile of ${profile.section1_basicProfile.fullName}`, pageWidth / 2, currentY, { align: 'center' });

            currentY += 6;
            doc.text(`(Faculty ID: ${profile.facultyId}) has been verified and approved for official use.`, pageWidth / 2, currentY, { align: 'center' });

            currentY += 20;
            doc.setDrawColor(0, 51, 102);
            doc.setLineWidth(0.5);
            doc.line(pageWidth / 2 - 45, currentY, pageWidth / 2 + 45, currentY);

            currentY += 15;
            doc.setFontSize(9);
            doc.setTextColor(150, 150, 150);
            doc.text('Authorized Signature', pageWidth / 2, currentY, { align: 'center' });

            currentY += 30;
            doc.text('Generated on:', margin, currentY);
            doc.text(new Date().toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'long',
                year: 'numeric'
            }), pageWidth - margin, currentY, { align: 'right' });

            currentY += 6;
            doc.text('Valid until:', margin, currentY);
            const nextYear = new Date();
            nextYear.setFullYear(nextYear.getFullYear() + 1);
            doc.text(nextYear.toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'long',
                year: 'numeric'
            }), pageWidth - margin, currentY, { align: 'right' });

            // Confidential Footer
            currentY = pageHeight - 20;
            doc.setFontSize(8);
            doc.setTextColor(100, 100, 100);
            doc.text('CONFIDENTIAL - For Official Use Only', pageWidth / 2, currentY, { align: 'center' });
            currentY += 5;
            doc.text('Institute of Engineering & Technology • Faculty Profile System', pageWidth / 2, currentY, { align: 'center' });
        }

        // Add page numbers to all pages except cover
        const pageCount = doc.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setFontSize(8);
            doc.setTextColor(150, 150, 150);
            doc.text(`Page ${i} of ${pageCount}`, pageWidth - margin, pageHeight - 10, { align: 'right' });
        }

        return doc;
    };

    const generatePDF = async () => {
        if (!profile) return;
        if (selectedSections.size === 0) {
            toast.error('Please select at least one section to include in the PDF');
            return;
        }

        try {
            setGeneratingPDF(true);
            const doc = await generatePDFInternal();

            // Save the PDF
            doc.save(`Faculty_Profile_${profile.facultyId}_${new Date().toISOString().split('T')[0]}.pdf`);
            toast.success(`PDF generated successfully with ${doc.getNumberOfPages()} pages!`);
        } catch (error) {
            console.error('Error generating PDF:', error);
            toast.error('Failed to generate PDF. Please try again.');
        } finally {
            setGeneratingPDF(false);
        }
    };

    const printPDF = () => {
        if (pdfPreviewUrl) {
            const printWindow = window.open(pdfPreviewUrl, '_blank');
            if (printWindow) {
                printWindow.onload = () => {
                    printWindow.print();
                };
            }
        } else {
            toast.info('Please generate a preview first');
        }
    };

    const calculateEstimatedPages = () => {
        if (!profile) return 0;

        let estimatedPages = 0;
        if (selectedSections.has('cover')) estimatedPages += 1;
        if (selectedSections.has('basic-info')) estimatedPages += 1;
        if (selectedSections.has('qualifications')) estimatedPages += Math.ceil(profile.section3_qualifications.certifications?.length || 0) > 0 ? 1.5 : 1;
        if (selectedSections.has('teaching') && profile.section4_teaching.coursesTaught?.length > 0)
            estimatedPages += Math.ceil(profile.section4_teaching.coursesTaught.length / 8);
        if (selectedSections.has('research')) estimatedPages += 2;
        if (selectedSections.has('projects') && profile.section6_projects) estimatedPages += 1;
        if (selectedSections.has('fdps') && profile.section7_fdps) estimatedPages += 1;
        if (selectedSections.has('responsibilities') && profile.section8_responsibilities) estimatedPages += 1;
        if (selectedSections.has('awards') && profile.section9_awards?.length > 0)
            estimatedPages += Math.ceil(profile.section9_awards.length / 5);
        if (selectedSections.has('memberships') && profile.section10_memberships?.length > 0) estimatedPages += 0.5;
        if (selectedSections.has('verification')) estimatedPages += 1;

        return Math.max(1, Math.ceil(estimatedPages));
    };

    const totalExperience = profile ?
        profile.section2_employment.experienceYears.teaching +
        profile.section2_employment.experienceYears.research +
        profile.section2_employment.experienceYears.industry : 0;

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 flex items-center justify-center p-4">
                <div className="text-center space-y-4 max-w-sm mx-auto">
                    <div className="animate-spin rounded-full h-16 w-16 border-[3px] border-blue-600 border-t-transparent mx-auto"></div>
                    <div className="space-y-2">
                        <p className="text-lg font-medium text-gray-900">Loading profile for PDF generation</p>
                        <p className="text-sm text-gray-600">Please wait...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 flex items-center justify-center p-4">
                <div className="text-center space-y-6 max-w-md mx-auto">
                    <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto">
                        <LucideFileText className="w-12 h-12 text-red-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">Profile Not Found</h2>
                    <p className="text-gray-600">Please create your profile first.</p>
                    <button
                        onClick={() => router.push('/teacher/dashboard')}
                        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors w-full sm:w-auto"
                    >
                        Go to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 p-3 sm:p-4 md:p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-6">
                    <div className="flex flex-col lg:flex-row justify-between items-start gap-4 mb-6">
                        <div className="w-full lg:w-auto">
                            <button
                                onClick={() => router.push('/teacher/dashboard')}
                                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 text-sm sm:text-base transition-colors"
                            >
                                <LucideArrowLeft className="w-4 h-4" />
                                Back to Dashboard
                            </button>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Generate Faculty Profile PDF</h1>
                            <p className="text-gray-600 mt-2 text-sm sm:text-base">
                                Create a professional multi-page PDF report with auto-adjusting content
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                            {/* Preview Button */}
                            <button
                                onClick={generatePDFPreview}
                                disabled={generatingPDF || selectedSections.size === 0}
                                className="px-3 sm:px-4 py-2 bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-medium transition-colors flex items-center gap-2 justify-center w-full sm:w-auto shadow-sm"
                            >
                                <LucideEye className="w-4 h-4" />
                                <span className="hidden sm:inline">Preview PDF</span>
                                <span className="sm:hidden">Preview</span>
                            </button>

                            {/* Section Selector Dropdown */}
                            <div className="relative">
                                <button
                                    onClick={() => setShowSectionSelector(!showSectionSelector)}
                                    className="px-3 sm:px-4 py-2 bg-white border border-gray-300 text-gray-900 hover:bg-gray-50 rounded-lg font-medium transition-colors flex items-center gap-2 w-full sm:w-auto justify-between shadow-sm"
                                >
                                    <div className="flex items-center gap-2">
                                        <LucideSettings className="w-4 h-4" />
                                        <span className="hidden sm:inline">Sections</span>
                                        <span className="px-2 py-0.5 bg-blue-100 text-blue-600 text-xs rounded-full font-medium">
                                            {selectedSections.size}
                                        </span>
                                    </div>
                                    <LucideChevronDown className={`w-4 h-4 transition-transform ${showSectionSelector ? 'rotate-180' : ''}`} />
                                </button>

                                {showSectionSelector && (
                                    <div className="absolute right-0 mt-2 w-full sm:w-80 bg-white border border-gray-200 rounded-xl shadow-lg z-50 p-4">
                                        <div className="flex justify-between items-center mb-3">
                                            <h3 className="font-semibold text-gray-900 text-sm sm:text-base">PDF Sections</h3>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={selectAll}
                                                    className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                                                >
                                                    Select All
                                                </button>
                                                <button
                                                    onClick={clearAll}
                                                    className="text-xs text-gray-600 hover:text-gray-900"
                                                >
                                                    Clear
                                                </button>
                                            </div>
                                        </div>
                                        <div className="space-y-2 max-h-60 overflow-y-auto">
                                            {AVAILABLE_SECTIONS.map(section => (
                                                <label
                                                    key={section.id}
                                                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedSections.has(section.id)}
                                                        onChange={() => toggleSection(section.id)}
                                                        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 border-gray-300"
                                                    />
                                                    <section.icon className="w-4 h-4 text-gray-600 flex-shrink-0" />
                                                    <span className="text-sm font-medium text-gray-900 truncate">{section.label}</span>
                                                    {section.default && (
                                                        <span className="ml-auto text-xs text-gray-500 flex-shrink-0">Default</span>
                                                    )}
                                                </label>
                                            ))}
                                        </div>
                                        <div className="mt-3 pt-3 border-t border-gray-200">
                                            <label className="flex items-center gap-2 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={autoPageBreaks}
                                                    onChange={() => setAutoPageBreaks(!autoPageBreaks)}
                                                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 border-gray-300"
                                                />
                                                <span className="text-xs text-gray-700">Auto page breaks</span>
                                            </label>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <button
                                onClick={printPDF}
                                disabled={!pdfPreviewUrl}
                                className="px-3 sm:px-4 py-2 bg-gray-600 text-white hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-medium transition-colors flex items-center gap-2 justify-center w-full sm:w-auto shadow-sm"
                            >
                                <LucidePrinter className="w-4 h-4" />
                                <span className="hidden sm:inline">Print</span>
                            </button>

                            <button
                                onClick={generatePDF}
                                disabled={generatingPDF || selectedSections.size === 0}
                                className="px-3 sm:px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-medium transition-colors flex items-center gap-2 justify-center w-full sm:w-auto shadow-sm"
                            >
                                {generatingPDF ? (
                                    <LucideLoader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <LucideDownload className="w-4 h-4" />
                                )}
                                <span className="hidden sm:inline">Download PDF</span>
                                <span className="sm:hidden">Download</span>
                            </button>
                        </div>
                    </div>

                    {/* Profile Summary Banner */}
                    <div className="bg-gradient-to-r from-blue-700 to-blue-800 text-white p-4 sm:p-6 rounded-xl shadow-md">
                        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                            <div className="w-full md:w-auto text-center md:text-left">
                                <h2 className="text-xl sm:text-2xl font-bold mb-2">{profile.section1_basicProfile.fullName}</h2>
                                <p className="text-blue-100 text-sm sm:text-base">{profile.section2_employment.designation}</p>
                                <p className="text-blue-100 text-sm sm:text-base">{profile.section2_employment.department}</p>
                            </div>
                            <div className="w-full md:w-auto text-center md:text-right">
                                <p className="text-sm opacity-90">Faculty ID: {profile.facultyId}</p>
                                <p className="text-sm opacity-90">Total Experience: {totalExperience} years</p>
                                <p className="text-sm opacity-90">Status: {profile.status}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* PDF Preview Modal */}
                {showPDFPreview && pdfPreviewUrl && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                        <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl flex flex-col" style={{ height: '90vh' }}>
                            <div className="flex items-center justify-between p-4 border-b border-gray-200">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900">PDF Preview</h3>
                                    <p className="text-sm text-gray-600">Preview of your faculty profile PDF</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                                        {pdfPages} pages
                                    </span>
                                    <button
                                        onClick={() => setShowPDFPreview(false)}
                                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                                    >
                                        <LucideX className="w-5 h-5 text-gray-500" />
                                    </button>
                                </div>
                            </div>

                            <div className="flex-1 overflow-hidden">
                                <iframe
                                    src={pdfPreviewUrl}
                                    className="w-full h-full border-0"
                                    title="PDF Preview"
                                />
                            </div>

                            <div className="p-4 border-t border-gray-200 flex justify-between items-center">
                                <p className="text-sm text-gray-600">
                                    Estimated {calculateEstimatedPages()} pages • Auto-adjusted content
                                </p>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setShowPDFPreview(false)}
                                        className="px-4 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg font-medium transition-colors text-sm"
                                    >
                                        Close
                                    </button>
                                    <button
                                        onClick={generatePDF}
                                        className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg font-medium transition-colors text-sm flex items-center gap-2"
                                    >
                                        <LucideDownload className="w-4 h-4" />
                                        Download PDF
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Content Preview */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8" style={{ minHeight: 'calc(100vh - 150px)' }}>
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-xl border border-gray-300 shadow-sm overflow-hidden">
                            <div className="p-6">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-lg font-semibold text-gray-900">Content Overview</h3>
                                    <div className="flex items-center gap-2">
                                        <span className="px-3 py-1 bg-blue-100 text-blue-600 text-sm font-medium rounded-full">
                                            {selectedSections.size} sections
                                        </span>
                                        <span className="px-3 py-1 bg-emerald-100 text-emerald-600 text-sm font-medium rounded-full">
                                            ~{calculateEstimatedPages()} pages
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    {selectedSections.has('cover') && (
                                        <div className="border-l-4 border-blue-500 bg-blue-50 p-4 rounded-r-lg">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                                    <LucideFile className="w-5 h-5 text-blue-600" />
                                                </div>
                                                <div>
                                                    <h4 className="font-medium text-gray-900">Cover Page</h4>
                                                    <p className="text-sm text-gray-600">Professional title page with faculty details</p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {selectedSections.has('basic-info') && (
                                        <div className="border-l-4 border-purple-500 bg-purple-50 p-4 rounded-r-lg">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                                                    <LucideUser className="w-5 h-5 text-purple-600" />
                                                </div>
                                                <div>
                                                    <h4 className="font-medium text-gray-900">Basic Information</h4>
                                                    <p className="text-sm text-gray-600">Personal details, contact info, experience summary</p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {selectedSections.has('qualifications') && (
                                        <div className="border-l-4 border-amber-500 bg-amber-50 p-4 rounded-r-lg">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                                                    <LucideGraduationCap className="w-5 h-5 text-amber-600" />
                                                </div>
                                                <div>
                                                    <h4 className="font-medium text-gray-900">Qualifications</h4>
                                                    <p className="text-sm text-gray-600">
                                                        UG, PG, PhD details {profile.section3_qualifications.certifications?.length ? `+ ${profile.section3_qualifications.certifications.length} certifications` : ''}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {selectedSections.has('teaching') && (
                                        <div className="border-l-4 border-red-500 bg-red-50 p-4 rounded-r-lg">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                                                    <LucideSchool className="w-5 h-5 text-red-600" />
                                                </div>
                                                <div>
                                                    <h4 className="font-medium text-gray-900">Teaching Experience</h4>
                                                    <p className="text-sm text-gray-600">
                                                        {profile.section4_teaching.coursesTaught?.length || 0} courses taught
                                                        {profile.section4_teaching.studentFeedbackScore ? ` • Feedback: ${profile.section4_teaching.studentFeedbackScore}/5` : ''}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {selectedSections.has('research') && (
                                        <div className="border-l-4 border-indigo-500 bg-indigo-50 p-4 rounded-r-lg">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                                                    <LucideBookOpen className="w-5 h-5 text-indigo-600" />
                                                </div>
                                                <div>
                                                    <h4 className="font-medium text-gray-900">Research & Publications</h4>
                                                    <p className="text-sm text-gray-600">
                                                        {profile.section5_research.publications?.length || 0} publications
                                                        {profile.section5_research.books?.length ? ` • ${profile.section5_research.books.length} books` : ''}
                                                        {profile.section5_research.researchGuidance ? ` • ${profile.section5_research.researchGuidance.phdSupervised} PhDs supervised` : ''}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {selectedSections.has('awards') && profile.section9_awards?.length > 0 && (
                                        <div className="border-l-4 border-orange-500 bg-orange-50 p-4 rounded-r-lg">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                                                    <LucideAward className="w-5 h-5 text-orange-600" />
                                                </div>
                                                <div>
                                                    <h4 className="font-medium text-gray-900">Awards & Honors</h4>
                                                    <p className="text-sm text-gray-600">{profile.section9_awards.length} awards received</p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {selectedSections.has('verification') && (
                                        <div className="border-l-4 border-emerald-500 bg-emerald-50 p-4 rounded-r-lg">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                                                    <LucideCheckCircle2 className="w-5 h-5 text-emerald-600" />
                                                </div>
                                                <div>
                                                    <h4 className="font-medium text-gray-900">Verification Page</h4>
                                                    <p className="text-sm text-gray-600">Official verification seal and signature</p>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        {/* Statistics Card */}
                        <div className="bg-white rounded-xl border border-gray-300 shadow-sm p-6">
                            <h3 className="font-semibold text-gray-900 mb-4">PDF Statistics</h3>
                            <div className="space-y-4">
                                <div>
                                    <p className="text-sm text-gray-600 mb-1">Selected Sections</p>
                                    <p className="text-2xl font-bold text-gray-900">{selectedSections.size}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600 mb-1">Estimated Pages</p>
                                    <p className="text-2xl font-bold text-gray-900">~{calculateEstimatedPages()}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600 mb-1">Data Points</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {[
                                            profile.section4_teaching.coursesTaught?.length || 0,
                                            profile.section5_research.publications?.length || 0,
                                            profile.section9_awards?.length || 0,
                                            profile.section3_qualifications.certifications?.length || 0
                                        ].reduce((a, b) => a + b, 0) + 15}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="bg-white rounded-xl border border-gray-300 shadow-sm p-6">
                            <h3 className="font-semibold text-gray-900 mb-4">Quick Actions</h3>
                            <div className="space-y-3">
                                <button
                                    onClick={generatePDFPreview}
                                    disabled={selectedSections.size === 0}
                                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-medium transition-colors"
                                >
                                    <LucideEye className="w-4 h-4" />
                                    Generate Preview
                                </button>
                                <button
                                    onClick={generatePDF}
                                    disabled={selectedSections.size === 0}
                                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-50 text-blue-700 hover:bg-blue-100 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-medium transition-colors"
                                >
                                    <LucideDownload className="w-4 h-4" />
                                    Download PDF
                                </button>
                                <button
                                    onClick={() => router.push('/teacher/dashboard')}
                                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gray-50 text-gray-700 hover:bg-gray-100 rounded-lg font-medium transition-colors"
                                >
                                    <LucideArrowLeft className="w-4 h-4" />
                                    Back to Dashboard
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="sticky bottom-4 z-10">
                    <div className="bg-white rounded-xl border border-gray-300 shadow-lg p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div>
                            <p className="font-medium text-gray-900 text-sm sm:text-base">
                                Ready to generate your professional profile?
                            </p>
                            <p className="text-xs sm:text-sm text-gray-600">
                                {selectedSections.size} sections selected • Auto-adjusted content • ~{calculateEstimatedPages()} pages
                            </p>
                        </div>
                        <div className="flex gap-3 w-full sm:w-auto">
                            <button
                                onClick={generatePDFPreview}
                                disabled={selectedSections.size === 0}
                                className="px-4 py-2 border border-emerald-300 text-emerald-700 hover:bg-emerald-50 rounded-lg font-medium transition-colors text-sm flex items-center gap-2 justify-center flex-1 sm:flex-none"
                            >
                                <LucideEye className="w-4 h-4" />
                                Preview First
                            </button>
                            <button
                                onClick={generatePDF}
                                disabled={generatingPDF || selectedSections.size === 0}
                                className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-medium transition-colors text-sm flex items-center gap-2 justify-center flex-1 sm:flex-none"
                            >
                                {generatingPDF ? (
                                    <>
                                        <LucideLoader2 className="w-4 h-4 animate-spin" />
                                        Generating...
                                    </>
                                ) : (
                                    <>
                                        <LucideDownload className="w-4 h-4" />
                                        Download PDF
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}