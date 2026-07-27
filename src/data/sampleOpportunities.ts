export interface SampleOpportunity {
  id: string;
  title: string;
  organization: string;
  type: string;
  text: string;
}

export const SAMPLE_OPPORTUNITIES: SampleOpportunity[] = [
  {
    id: 'sample-1',
    title: 'International AI & Tech Fellowship 2026',
    organization: 'Global Innovation Foundation',
    type: 'Fellowship',
    text: `International AI & Tech Fellowship 2026

Organization: Global Innovation Foundation
Location: Geneva, Switzerland (Hybrid / Remote options available)
Application Deadline: August 15, 2026

This fellowship is open to undergraduate and graduate students from all eligible countries including Pakistan, India, Nigeria, Brazil, and Bangladesh. Applicants should have a strong academic background or practical interest in artificial intelligence, computer science, technology policy, UI design, or related fields.

Key Requirements:
- Enrolled in an undergraduate or graduate degree program in Computer Science, Data Science, Engineering, or a related technology field.
- Proficiency in Python, JavaScript, or AI design frameworks.
- Demonstrated commitment to community impact or ethical tech leadership.
- Applicants must submit a CV, motivation letter (max 500 words), and academic transcript.
- Fully funded stipend of $4,500/month provided, plus roundtrip airfare for mandatory 2-week Switzerland summit.`,
  },
  {
    id: 'sample-2',
    title: 'Global STEM Undergraduate Research Exchange',
    organization: 'Euro-Asian Education Consortium',
    type: 'Exchange program',
    text: `Global STEM Undergraduate Research Exchange Program 2026

Organization: Euro-Asian Education Consortium
Location: Munich, Germany
Deadline: October 1, 2026

The Euro-Asian Education Consortium invites applications from current undergraduate students in Science, Engineering, Medicine, and Computer Science for a 6-month fully funded lab research exchange in Germany.

Eligibility Criteria:
- Enrolled in 2nd or 3rd year of undergraduate studies.
- Strong proficiency in English (IELTS 6.5 or equivalent TOEFL/CEFR).
- Basic experience with research methodologies, lab protocols, or programming (C++, Python, R).
- Citizens of Asian, African, European, and South American nations are encouraged to apply.
- Required documents: Academic record, 2 recommendation letters, passport copy, research proposal sketch.`,
  },
  {
    id: 'sample-3',
    title: 'Young Global Social Entrepreneurship Competition',
    organization: 'Impact Earth Network',
    type: 'Competition',
    text: `Young Global Social Entrepreneurship Competition 2026

Organization: Impact Earth Network
Location: Global / Online Finals
Deadline: September 30, 2026

A worldwide pitch competition for students at high school, college, undergraduate, and graduate levels seeking seed funding ($25,000 top prize) for tech-enabled business ideas tackling healthcare, sustainability, education, or financial inclusion.

Requirements:
- Teams of 1 to 4 students from any country worldwide.
- No specific field required; open to Business, Tech, Arts, Medicine, and Social Sciences.
- Submissions require a 3-minute video pitch deck, project description, and prototype sketch.
- Mentorship provided for top 50 shortlisted projects.`,
  },
];
