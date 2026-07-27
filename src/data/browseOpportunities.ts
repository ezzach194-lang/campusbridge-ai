import { OpportunityType } from '../types';

export interface BrowseItem {
  id: string;
  title: string;
  organization: string;
  type: OpportunityType | 'University' | 'Job' | 'Career';
  category: 'Scholarships' | 'Universities' | 'Courses' | 'Internships' | 'Jobs' | 'Fellowships' | 'Competitions' | 'Career Opportunities';
  location: string;
  deadline: string;
  description: string;
  tags: string[];
  eligibilitySnippet: string;
  fullText: string;
  relevantFields?: string[];
}

export const BROWSE_ITEMS: BrowseItem[] = [
  {
    id: 'b-1',
    title: 'Fulbright Foreign Student Program 2026',
    organization: 'U.S. Department of State / IIE',
    type: 'Scholarship',
    category: 'Scholarships',
    location: 'United States',
    deadline: 'October 15, 2026',
    description: 'Fully funded Master’s and PhD scholarships for international students from over 150 countries to study at top U.S. universities.',
    tags: ['Fully Funded', 'International', 'Master’s', 'PhD'],
    eligibilitySnippet: 'Open to international graduates with strong academic record, leadership potential, and English proficiency.',
    relevantFields: ['All'],
    fullText: `Fulbright Foreign Student Program 2026
Hosted by U.S. Department of State / IIE
Location: United States
Deadline: October 15, 2026

The Fulbright Foreign Student Program enables graduate students, young professionals, and artists from abroad to study and conduct research in the United States. Operates in more than 160 countries worldwide.

Eligibility:
- Open to international students with a completed Bachelor's degree.
- English language proficiency (TOEFL / IELTS).
- Demonstrated leadership qualities and commitment to public service.
- Covers tuition, living stipend, health insurance, and airfare.`,
  },
  {
    id: 'b-2',
    title: 'DAAD EPOS Postgraduate Scholarships',
    organization: 'DAAD Germany',
    type: 'Scholarship',
    category: 'Scholarships',
    location: 'Germany',
    deadline: 'September 30, 2026',
    description: 'Development-related postgraduate courses for professionals from developing and emerging nations at German universities.',
    tags: ['Germany', 'Postgraduate', 'Stipend', 'Development'],
    eligibilitySnippet: 'Open to professionals from eligible developing countries with at least 2 years of professional work experience.',
    relevantFields: ['Business & Finance', 'Economics', 'Engineering', 'Social Sciences', 'Law & Public Policy', 'Medicine & Healthcare', 'Education'],
    fullText: `DAAD EPOS Postgraduate Scholarships
Hosted by German Academic Exchange Service (DAAD)
Location: Germany
Deadline: September 30, 2026

DAAD EPOS supports development-related postgraduate courses at top German universities for young professionals from developing nations.

Eligibility:
- Bachelor's degree in a relevant field.
- Minimum 2 years of proven professional experience.
- Open to citizens of developing countries in Asia, Africa, Latin America, and Eastern Europe.`,
  },
  {
    id: 'b-3',
    title: 'CERN Openlab Summer Student Program 2026',
    organization: 'CERN - European Organization for Nuclear Research',
    type: 'Internship',
    category: 'Internships',
    location: 'Geneva, Switzerland',
    deadline: 'January 31, 2026',
    description: '9-week summer internship for Computer Science, Physics, and IT students to work on cutting-edge grid computing and AI projects.',
    tags: ['CERN', 'Switzerland', 'AI', 'Computing', 'Stipend'],
    eligibilitySnippet: 'Open to undergraduate and master’s students in CS, Engineering, Mathematics, or Physics.',
    relevantFields: ['Computer Science', 'Software Engineering', 'Data Science & AI', 'Engineering'],
    fullText: `CERN Openlab Summer Student Program 2026
Hosted by CERN
Location: Geneva, Switzerland
Deadline: January 31, 2026

An intensive 9-week IT research project at CERN. Students receive a daily stipend, travel allowance, and hands-on experience with high-performance computing, AI, and big data.

Eligibility:
- Bachelor's or Master's student with at least 3 years of university completed.
- Background in Computer Science, Data Science, AI, or Physics.
- Fluent in English.`,
  },
  {
    id: 'b-4',
    title: 'Techstars Global Startup Accelerator Fellowship',
    organization: 'Techstars',
    type: 'Fellowship',
    category: 'Fellowships',
    location: 'Remote / Global',
    deadline: 'Rolling Basis 2026',
    description: '3-month immersive mentorship program and funding for early-stage tech founders and student entrepreneurs.',
    tags: ['Entrepreneurship', 'Tech', 'Mentorship', 'Global'],
    eligibilitySnippet: 'Open to early-stage founders and tech innovators from any country building innovative software or hardware.',
    relevantFields: ['Business & Finance', 'Economics', 'Computer Science', 'Software Engineering', 'Data Science & AI'],
    fullText: `Techstars Global Startup Accelerator Fellowship
Hosted by Techstars
Location: Remote / Global
Deadline: Rolling Basis 2026

A premier 13-week accelerator program providing startup mentorship, pitch training, investor network access, and funding for global founders.

Eligibility:
- Early-stage tech startup or prototype.
- Open to students and recent graduates globally.`,
  },
  {
    id: 'b-5',
    title: 'Google Summer of Code (GSoC) 2026',
    organization: 'Google Open Source',
    type: 'Competition',
    category: 'Competitions',
    location: 'Remote / Online',
    deadline: 'April 2, 2026',
    description: 'Global online program introducing open-source software developers to mentor organizations with paid stipends.',
    tags: ['Google', 'Open Source', 'Coding', 'Remote', 'Stipend'],
    eligibilitySnippet: 'Open to students and open-source coding beginners aged 18+ worldwide.',
    relevantFields: ['Computer Science', 'Software Engineering', 'Data Science & AI'],
    fullText: `Google Summer of Code (GSoC) 2026
Hosted by Google
Location: Remote / Online
Deadline: April 2, 2026

Google Summer of Code is a global, online program focused on bringing new contributors into open source software development.

Eligibility:
- Must be 18 years or older.
- Open to students and beginners in open source software development.
- Requires proficiency in Git, Python, C++, Java, or JavaScript.`,
  },
  {
    id: 'b-6',
    title: 'Technical University of Munich (TUM) M.Sc. Data Engineering',
    organization: 'Technical University of Munich',
    type: 'University',
    category: 'Universities',
    location: 'Munich, Germany',
    deadline: 'May 31, 2026',
    description: 'Top-tier tuition-free German master’s degree focusing on distributed systems, machine learning pipelines, and cloud computing.',
    tags: ['TUM', 'Germany', 'Data Engineering', 'No Tuition'],
    eligibilitySnippet: 'Requires a recognized Bachelor’s degree in Computer Science or Mathematics.',
    relevantFields: ['Computer Science', 'Software Engineering', 'Data Science & AI', 'Engineering'],
    fullText: `Technical University of Munich (TUM) M.Sc. Data Engineering & Analytics
Hosted by Technical University of Munich
Location: Munich, Germany
Deadline: May 31, 2026

Study at one of Europe's premier technical universities. Focuses on processing massive datasets, machine learning, and cloud software architectures.

Eligibility:
- Bachelor's in CS or closely related discipline.
- Strong mathematical background.
- English proficiency proof (IELTS 6.5+ / TOEFL 88+).`,
  },
  {
    id: 'b-7',
    title: 'DeepMind AI & Machine Learning Research Fellowship',
    organization: 'Google DeepMind',
    type: 'Fellowship',
    category: 'Fellowships',
    location: 'London, UK / Remote',
    deadline: 'November 1, 2026',
    description: 'Pre-doctoral fellowship for underrepresented talent in artificial intelligence and deep learning research.',
    tags: ['DeepMind', 'AI Research', 'Fellowship', 'London'],
    eligibilitySnippet: 'Open to applicants with strong Python and linear algebra skills aiming for PhD research.',
    relevantFields: ['Computer Science', 'Software Engineering', 'Data Science & AI'],
    fullText: `DeepMind AI & Machine Learning Research Fellowship
Hosted by Google DeepMind
Location: London, UK / Remote
Deadline: November 1, 2026

A funded research opportunity working alongside world-leading AI researchers on frontier foundation models and reinforcement learning.

Eligibility:
- Bachelor's or Master's in STEM.
- Strong proficiency in Python, PyTorch/JAX, and AI fundamentals.`,
  },
  {
    id: 'b-8',
    title: 'Harvard University CS50x Computer Science Certificate',
    organization: 'Harvard University (edX)',
    type: 'Course',
    category: 'Courses',
    location: 'Online / Self-Paced',
    deadline: 'Open Year-Round',
    description: 'Harvard’s iconic introductory course to the intellectual enterprises of computer science and the art of programming.',
    tags: ['Harvard', 'Free Course', 'Certificate', 'CS Fundamentals'],
    eligibilitySnippet: 'Open to anyone worldwide with no prior programming experience required.',
    relevantFields: ['Computer Science', 'Software Engineering', 'Data Science & AI'],
    fullText: `Harvard University CS50x Computer Science Certificate
Hosted by Harvard University
Location: Online / Self-Paced
Deadline: Open Year-Round

Learn C, Python, SQL, HTML, CSS, and JavaScript. Includes algorithmic thinking, data structures, and web development project portfolio.

Eligibility:
- Open to all students globally.
- Self-paced online course with optional verified certificate.`,
  },
  {
    id: 'b-9',
    title: 'Microsoft Graduate Software Engineer Program 2026',
    organization: 'Microsoft',
    type: 'Job',
    category: 'Jobs',
    location: 'Redmond, USA / Dublin / Munich',
    deadline: 'Rolling Application',
    description: 'Full-time entry-level software engineering roles for graduating students and recent university alumni.',
    tags: ['Microsoft', 'Software Engineer', 'Entry Level', 'Full Time'],
    eligibilitySnippet: 'Open to graduating seniors in CS, Software Engineering, or related technical degrees.',
    relevantFields: ['Computer Science', 'Software Engineering', 'Data Science & AI', 'Engineering'],
    fullText: `Microsoft Graduate Software Engineer Program 2026
Hosted by Microsoft
Location: Redmond, USA / Dublin, Ireland / Munich, Germany
Deadline: Rolling Application

Build cloud scalable systems, AI infrastructure, and enterprise tools at Microsoft. Includes comprehensive mentorship and relocation assistance.

Eligibility:
- Graduating within 12 months with a degree in CS, CE, or Data Science.
- Coding experience in C#, Java, Python, or C++.`,
  },
  {
    id: 'b-10',
    title: 'UNICEF Youth Innovation & Climate Change Fellowship',
    organization: 'UNICEF Global',
    type: 'Career',
    category: 'Career Opportunities',
    location: 'Global / Regional Offices',
    deadline: 'August 15, 2026',
    description: 'Opportunity for young change-makers to design technology and community solutions for climate resilience in youth communities.',
    tags: ['UNICEF', 'United Nations', 'Youth', 'Social Impact'],
    eligibilitySnippet: 'Open to youth aged 18 to 29 with experience in advocacy, sustainability, or tech innovation.',
    relevantFields: ['Social Sciences', 'Law & Public Policy', 'Education', 'Biological Sciences', 'Other'],
    fullText: `UNICEF Youth Innovation & Climate Change Fellowship
Hosted by UNICEF
Location: Global / Regional Offices
Deadline: August 15, 2026

Empower youth leaders to work directly with UN innovation teams on sustainability initiatives, community projects, and youth policy.

Eligibility:
- Age 18–29 years.
- Demonstrated passion for social impact or climate solutions.`,
  },
  {
    id: 'b-11',
    title: 'WHO Global Health & Clinical Research Fellowship',
    organization: 'World Health Organization',
    type: 'Fellowship',
    category: 'Fellowships',
    location: 'Geneva, Switzerland / Regional Offices',
    deadline: 'September 1, 2026',
    description: 'Fully funded research fellowship for medical students, healthcare researchers, and bio-scientists.',
    tags: ['WHO', 'Medicine', 'Global Health', 'Clinical Research'],
    eligibilitySnippet: 'Open to students and graduates in Medicine, Biological Sciences, and Public Health.',
    relevantFields: ['Medicine & Healthcare', 'Biological Sciences'],
    fullText: `WHO Global Health & Clinical Research Fellowship
Hosted by World Health Organization
Location: Geneva, Switzerland
Deadline: September 1, 2026

Advance global healthcare policies, disease prevention frameworks, and clinical research at WHO offices.

Eligibility:
- Degree in Medicine, Healthcare, Biological Sciences, or Public Health.
- Strong interest in global healthcare systems and medical research.`,
  },
  {
    id: 'b-12',
    title: 'Royal College of Art Global Creative Grant',
    organization: 'Royal College of Art London',
    type: 'Scholarship',
    category: 'Scholarships',
    location: 'London, UK',
    deadline: 'June 30, 2026',
    description: 'Prestigious scholarship for talented international designers, fine artists, and visual creators.',
    tags: ['RCA', 'Arts', 'Design', 'Scholarship', 'UK'],
    eligibilitySnippet: 'Open to international portfolio applicants in fine art, graphic design, and media arts.',
    relevantFields: ['Arts & Design'],
    fullText: `Royal College of Art Global Creative Grant
Hosted by Royal College of Art
Location: London, UK
Deadline: June 30, 2026

Funding support for groundbreaking artists and designers pursuing advanced artistic practice and digital creative media.

Eligibility:
- Strong creative portfolio in Arts, Graphic Design, Architecture, or Media Arts.
- Open to students worldwide.`,
  },
  {
    id: 'b-13',
    title: 'World Bank Young Professionals & Economics Program',
    organization: 'World Bank Group',
    type: 'Job',
    category: 'Jobs',
    location: 'Washington D.C., USA / Global Offices',
    deadline: 'October 31, 2026',
    description: 'High-impact career accelerator for young economists, finance specialists, and development policy researchers.',
    tags: ['World Bank', 'Economics', 'Finance', 'Policy', 'Global'],
    eligibilitySnippet: 'Open to Master’s and PhD graduates in Economics, Finance, and International Development under 32.',
    relevantFields: ['Economics', 'Business & Finance', 'Social Sciences'],
    fullText: `World Bank Young Professionals & Economics Program
Hosted by World Bank Group
Location: Washington D.C., USA
Deadline: October 31, 2026

Solve critical global economic issues, poverty alleviation, and international financial development.

Eligibility:
- Master's or PhD in Economics, Finance, Public Policy, or Business.
- Under age 32 at time of application.`,
  },
  {
    id: 'b-14',
    title: 'Harvard Law School Human Rights & Policy Fellowship',
    organization: 'Harvard Law School',
    type: 'Fellowship',
    category: 'Fellowships',
    location: 'Cambridge, USA / Remote',
    deadline: 'December 1, 2026',
    description: 'Fully funded fellowship focusing on international law, human rights advocacy, and constitutional policy.',
    tags: ['Harvard Law', 'Human Rights', 'Policy', 'Legal Research'],
    eligibilitySnippet: 'Open to law students, policy scholars, and human rights advocates.',
    relevantFields: ['Law & Public Policy', 'Social Sciences'],
    fullText: `Harvard Law School Human Rights & Policy Fellowship
Hosted by Harvard Law School
Location: Cambridge, USA
Deadline: December 1, 2026

Conduct advanced legal advocacy and policy research alongside human rights experts and international jurists.

Eligibility:
- Degree or active enrollment in Law, Legal Studies, or Public Policy.
- Proven commitment to human rights advocacy.`,
  },
  {
    id: 'b-15',
    title: 'Mayo Clinic Medical Laboratory & Clinical Diagnostics Fellowship',
    organization: 'Mayo Clinic College of Medicine',
    type: 'Internship',
    category: 'Internships',
    location: 'Rochester, USA',
    deadline: 'November 15, 2026',
    description: 'Hands-on clinical laboratory science internship focusing on molecular diagnostics, hematology, and clinical pathology.',
    tags: ['Mayo Clinic', 'Medical Lab', 'Diagnostics', 'Pathology'],
    eligibilitySnippet: 'Open to students and graduates in Medical Laboratory Technology, Clinical Laboratory Science, or Biotechnology.',
    relevantFields: ['Medicine & Healthcare', 'Biological Sciences'],
    fullText: `Mayo Clinic Medical Laboratory & Clinical Diagnostics Fellowship
Hosted by Mayo Clinic
Location: Rochester, USA
Deadline: November 15, 2026

Work in premier medical diagnostic laboratories performing molecular pathology, immunogenetics, and clinical histology research.

Eligibility:
- Enrollment or degree in Medical Laboratory Technology, Medical Science, or Clinical Pathology.
- Strong laboratory safety and analytical diagnostic skills.`,
  },
  {
    id: 'b-16',
    title: 'Johns Hopkins Global Nursing & Clinical Practice Grant',
    organization: 'Johns Hopkins School of Nursing',
    type: 'Scholarship',
    category: 'Scholarships',
    location: 'Baltimore, USA / Global Health Sites',
    deadline: 'August 31, 2026',
    description: 'Funding grant for nursing students and healthcare practitioners pursuing clinical care leadership and community health.',
    tags: ['Nursing', 'Healthcare', 'Clinical Care', 'Johns Hopkins'],
    eligibilitySnippet: 'Open to undergraduate and graduate nursing and healthcare students.',
    relevantFields: ['Medicine & Healthcare'],
    fullText: `Johns Hopkins Global Nursing & Clinical Practice Grant
Hosted by Johns Hopkins University
Location: Baltimore, USA
Deadline: August 31, 2026

Pioneering grant supporting clinical nursing practice, patient outcome research, and emergency care management globally.

Eligibility:
- Active student or graduate in Nursing, Healthcare, or Patient Care Studies.
- Commitment to clinical nursing and global health resilience.`,
  },
  {
    id: 'b-17',
    title: 'ASCE Civil & Structural Engineering Sustainable Infrastructure Grant',
    organization: 'American Society of Civil Engineers (ASCE)',
    type: 'Fellowship',
    category: 'Fellowships',
    location: 'Boston, USA / Remote',
    deadline: 'September 15, 2026',
    description: 'Research grant for civil and structural engineering students working on resilient bridges, smart transit, and sustainable concrete.',
    tags: ['Civil Engineering', 'Structural', 'Infrastructure', 'Engineering'],
    eligibilitySnippet: 'Open to undergraduate and graduate students in Civil Engineering, Structural Design, or Environmental Engineering.',
    relevantFields: ['Engineering'],
    fullText: `ASCE Civil & Structural Engineering Sustainable Infrastructure Grant
Hosted by ASCE
Location: Boston, USA
Deadline: September 15, 2026

Research and implement green structural engineering solutions, climate-resilient bridges, and urban transit systems.

Eligibility:
- Major in Civil Engineering, Construction Engineering, or Structural Design.
- Proficiency in AutoCAD, SAP2000, or finite element analysis.`,
  },
  {
    id: 'b-18',
    title: 'Palo Alto Networks Cybersecurity & Cloud Security Fellowship',
    organization: 'Palo Alto Networks & CISA',
    type: 'Internship',
    category: 'Internships',
    location: 'Santa Clara, USA / Remote',
    deadline: 'October 1, 2026',
    description: 'Specialized security engineering internship covering threat intelligence, network defense, SOC operations, and ethical hacking.',
    tags: ['Cybersecurity', 'Cloud Security', 'Software', 'Remote'],
    eligibilitySnippet: 'Open to CS, IT, and Cybersecurity students with knowledge of networking and Linux.',
    relevantFields: ['Computer Science', 'Software Engineering', 'Data Science & AI'],
    fullText: `Palo Alto Networks Cybersecurity & Cloud Security Fellowship
Hosted by Palo Alto Networks
Location: Santa Clara, USA / Remote
Deadline: October 1, 2026

Gain hands-on SOC experience defending enterprise cloud workloads, analyzing threat intelligence, and building zero-trust network architectures.

Eligibility:
- Major in Computer Science, Cybersecurity, Information Technology, or Software Engineering.
- Familiarity with TCP/IP, Linux, Python, and cloud infrastructure.`,
  },
  {
    id: 'b-19',
    title: 'L’Oréal & Unilever Global Brand & Marketing Accelerator',
    organization: 'L’Oréal & Unilever Leadership Council',
    type: 'Job',
    category: 'Jobs',
    location: 'Paris, France / London, UK / New York',
    deadline: 'July 15, 2026',
    description: 'Fast-track career development program for digital marketing, brand management, and consumer analytics leaders.',
    tags: ['Marketing', 'Brand Management', 'Business', 'Commerce'],
    eligibilitySnippet: 'Open to graduating seniors in Marketing, Business Administration, Communication, or Commerce.',
    relevantFields: ['Business & Finance', 'Economics'],
    fullText: `L’Oréal & Unilever Global Brand & Marketing Accelerator
Hosted by L'Oréal & Unilever
Location: Paris / London / New York
Deadline: July 15, 2026

Accelerate your marketing career leading global product launches, digital ad campaigns, and consumer brand equity strategies.

Eligibility:
- Degree in Marketing, Business, Advertising, or Economics.
- Strong analytical and creative storytelling skills.`,
  },
  {
    id: 'b-20',
    title: 'Novartis & Pfizer Clinical Pharmacy Research Fellowship',
    organization: 'Pfizer Global R&D',
    type: 'Fellowship',
    category: 'Fellowships',
    location: 'Basel, Switzerland / Cambridge, USA',
    deadline: 'December 15, 2026',
    description: 'Fully funded research fellowship in clinical pharmacology, drug development, and pharmaceutical formulations.',
    tags: ['Pharmacy', 'Pharmacology', 'Drug Discovery', 'Medicine'],
    eligibilitySnippet: 'Open to PharmD, Pharmacy, or Clinical Pharmacology graduates.',
    relevantFields: ['Medicine & Healthcare', 'Biological Sciences'],
    fullText: `Novartis & Pfizer Clinical Pharmacy Research Fellowship
Hosted by Pfizer R&D
Location: Cambridge, USA / Basel, Switzerland
Deadline: December 15, 2026

Participate in clinical trial management, pharmacokinetics, and novel therapeutic formulations.

Eligibility:
- Degree in Pharmacy (PharmD / B.Pharm), Clinical Pharmacology, or Bio-pharmaceuticals.
- Passion for drug discovery and patient therapeutics.`,
  },
  {
    id: 'b-21',
    title: 'Foster + Partners Architectural Design & Urban Resilience Grant',
    organization: 'Foster + Partners Studio',
    type: 'Scholarship',
    category: 'Scholarships',
    location: 'London, UK / Dubai, UAE',
    deadline: 'November 30, 2026',
    description: 'Design grant and studio residency for innovative architects and urban designers building carbon-neutral skyscrapers and spaces.',
    tags: ['Architecture', 'Urban Design', 'Grant', 'London'],
    eligibilitySnippet: 'Open to architecture and urban planning students with a design portfolio.',
    relevantFields: ['Arts & Design', 'Engineering'],
    fullText: `Foster + Partners Architectural Design & Urban Resilience Grant
Hosted by Foster + Partners
Location: London, UK
Deadline: November 30, 2026

Create sustainable urban architecture, zero-carbon building frameworks, and parametric designs at world-renowned architectural studios.

Eligibility:
- Degree in Architecture, Landscape Architecture, or Urban Design.
- Portfolio showcasing BIM, Rhino, Revit, or parametric modeling.`,
  },
  {
    id: 'b-22',
    title: 'CDC & Harvard T.H. Chan Public Health Diagnostics Fellowship',
    organization: 'CDC & Harvard University',
    type: 'Fellowship',
    category: 'Fellowships',
    location: 'Atlanta, USA / Cambridge, USA',
    deadline: 'October 20, 2026',
    description: 'Fully funded public health fellowship investigating disease epidemiology, diagnostic screening, and biostatistics.',
    tags: ['Public Health', 'CDC', 'Epidemiology', 'Diagnostics'],
    eligibilitySnippet: 'Open to Public Health, Medical Laboratory, and Biostatistics students.',
    relevantFields: ['Medicine & Healthcare', 'Biological Sciences', 'Social Sciences'],
    fullText: `CDC & Harvard T.H. Chan Public Health Diagnostics Fellowship
Hosted by CDC & Harvard T.H. Chan School of Public Health
Location: Atlanta / Cambridge, USA
Deadline: October 20, 2026

Research infectious disease control, epidemiology models, laboratory diagnostic protocols, and community healthcare policy.

Eligibility:
- Degree or study in Public Health, Epidemiology, Medical Laboratory Science, or Medicine.
- Interest in global health policy and diagnostic disease surveillance.`,
  }
];
