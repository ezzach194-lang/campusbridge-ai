import { StudentProfile } from '../types';

export const SAMPLE_PROFILES: Omit<StudentProfile, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'Amina Khan',
    age: 21,
    country: 'Pakistan',
    educationLevel: 'Undergraduate',
    fieldOfStudy: 'Computer Science',
    skills: ['Python', 'UI Design', 'Communication', 'JavaScript', 'Data Structures', 'React'],
    interests: ['Artificial Intelligence', 'Technology', 'Entrepreneurship', 'Global Leadership'],
    careerGoals: 'Become an AI Product Designer & Tech Entrepreneur building accessible educational tools.',
  },
  {
    name: 'Rohan Sharma',
    age: 23,
    country: 'India',
    educationLevel: 'Graduate',
    fieldOfStudy: 'Engineering',
    skills: ['Machine Learning', 'C++', 'CAD Modeling', 'Project Management', 'Research'],
    interests: ['Robotics', 'Clean Tech', 'Sustainable Infrastructure'],
    careerGoals: 'Pursue a research fellowship in robotics and clean tech innovation.',
  },
  {
    name: 'Chidinma Okeke',
    age: 22,
    country: 'Nigeria',
    educationLevel: 'Undergraduate',
    fieldOfStudy: 'Medicine & Healthcare',
    skills: ['Clinical Research', 'Public Health', 'Data Analysis', 'Community Outreach'],
    interests: ['Global Health Policy', 'Medical AI', 'Epidemiology'],
    careerGoals: 'Lead healthcare technology programs in developing regions.',
  },
  {
    name: 'Lucas Silva',
    age: 20,
    country: 'Brazil',
    educationLevel: 'College',
    fieldOfStudy: 'Business & Economics',
    skills: ['Financial Modeling', 'Data Visualization', 'Spanish', 'English', 'Market Research'],
    interests: ['Venture Capital', 'International Trade', 'Social Impact'],
    careerGoals: 'Work in international business development for sustainable tech startups.',
  },
];
