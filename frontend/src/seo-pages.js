import '../public/site/site-features.js';
const learningVisible = globalThis.VYPAX_SITE_FEATURES.learning;
const businessFiles = new Set(globalThis.VYPAX_SITE_FEATURES.businessPages);

export const SITE_ORIGIN = 'https://vypax.pages.dev';

export const CONTENT_PAGES = [
  {
    file: 'index.html',
    path: '/',
    title: 'Vypax Technologies | IT Services, Software & Automation',
    description: 'Vypax Technologies provides website and app development, AI automation and digital growth services built around your business goals.'
  },
  {
    file: 'about.html',
    path: '/about',
    title: 'About Vypax Technologies | IT Services',
    description: 'Meet Vypax Technologies, an IT services company building websites, applications, business automation and digital growth solutions.'
  },
  {
    file: 'services.html',
    path: '/services',
    title: 'Technology Services for Businesses | Vypax Technologies',
    description: 'Explore Vypax website and app development, AI automation, SEO, digital marketing, lead generation and staffing services.'
  },
  {
    file: 'contact.html',
    path: '/contact',
    title: 'Contact Vypax | IT Services & Project Enquiries',
    description: 'Discuss website and app development, AI automation, digital growth and staffing requirements with Vypax Technologies.'
  },
  {
    file: 'careers.html',
    path: '/careers',
    title: 'Careers at Vypax Technologies',
    description: 'Explore career opportunities at Vypax Technologies and learn how to apply for current openings.'
  },
  {
    file: 'career-application.html',
    path: '/career-application',
    title: 'Apply for a Career at Vypax Technologies',
    description: 'Review current Vypax Technologies openings and submit your candidate profile and résumé for consideration.'
  },
  {
    file: 'career-path.html',
    path: '/career-path',
    title: 'Career Path Finder | Vypax Technologies',
    description: 'Explore learning and career options with the Vypax career path finder, based on your interests and goals.'
  },
  {
    file: 'partner.html',
    path: '/partner',
    title: 'Hackathon Partnerships | Vypax Technologies',
    description: 'Explore college, mentoring, sponsorship, hiring and community partnership opportunities with Vypax hackathons.'
  },
  {
    file: 'communication-registration.html',
    path: '/communication-registration',
    title: 'Communication Skills Course Registration | Vypax',
    description: 'Review the Vypax Communication Skills course information and submit a registration enquiry.'
  },
  {
    file: 'training.html',
    path: '/training',
    title: 'Learning Experience & Certificates | Vypax Technologies',
    description: 'Learn about Vypax training formats, learner support, assessments and certificates.'
  },
  {
    file: 'skills.html',
    path: '/skills',
    title: 'Practical Technology Skill Guides | Vypax Technologies',
    description: 'Explore practical guides for development, data, AI and career skills, with exercises to help build your portfolio.'
  },
  {
    file: 'programs.html',
    path: '/programs',
    title: 'Career Training Programs | Vypax Technologies',
    description: 'Explore Vypax training in development, data, AI, human resources, business analysis and communication skills.'
  },
  {
    file: 'program-full-stack-development.html',
    path: '/program-full-stack-development',
    title: 'Full Stack Development Training | Vypax Technologies',
    description: 'Explore the Vypax Full Stack Development program, including its curriculum, practical projects and course details.'
  },
  {
    file: 'program-frontend-development.html',
    path: '/program-frontend-development',
    title: 'Frontend Development Training | Vypax Technologies',
    description: 'Explore the Vypax Frontend Development program, with responsive interfaces, JavaScript and practical UI projects.'
  },
  {
    file: 'program-backend-development.html',
    path: '/program-backend-development',
    title: 'Backend Development Training | Vypax Technologies',
    description: 'Explore the Vypax Backend Development program, covering server-side programming, APIs, databases and projects.'
  },
  {
    file: 'program-artificial-intelligence.html',
    path: '/program-artificial-intelligence',
    title: 'Artificial Intelligence Training | Vypax Technologies',
    description: 'Explore the Vypax Artificial Intelligence program, its learning topics, practical projects and course details.'
  },
  {
    file: 'program-machine-learning.html',
    path: '/program-machine-learning',
    title: 'Machine Learning Training | Vypax Technologies',
    description: 'Explore the Vypax Machine Learning program, including model-building projects, learning topics and course details.'
  },
  {
    file: 'program-data-analyst.html',
    path: '/program-data-analyst',
    title: 'Data Analyst Training | Vypax Technologies',
    description: 'Explore the Vypax Data Analyst program, with data preparation, SQL, reporting and business insights.'
  },
  {
    file: 'program-data-science.html',
    path: '/program-data-science',
    title: 'Data Science Training | Vypax Technologies',
    description: 'Explore the Vypax Data Science program, covering Python, statistics, data preparation and practical analysis.'
  },
  {
    file: 'program-generative-ai.html',
    path: '/program-generative-ai',
    title: 'Generative AI Training | Vypax Technologies',
    description: 'Explore the Vypax Generative AI program, its practical workflows, applications and responsible-use topics.'
  },
  {
    file: 'program-human-resource.html',
    path: '/program-human-resource',
    title: 'Human Resource Training | Vypax Technologies',
    description: 'Explore the Vypax Human Resource program, covering recruitment, employee processes and workplace practice.'
  },
  {
    file: 'program-business-analyst.html',
    path: '/program-business-analyst',
    title: 'Business Analyst Training | Vypax Technologies',
    description: 'Explore the Vypax Business Analyst program, with requirements analysis, process mapping and stakeholder communication.'
  },
  {
    file: 'program-communication-skills.html',
    path: '/program-communication-skills',
    title: 'Communication Skills Training | Vypax Technologies',
    description: 'Explore Vypax Communication Skills training, course details and practical ways to strengthen workplace communication.'
  },
  {
    file: 'internships.html',
    path: '/internships',
    title: 'Internship Programs | Vypax Technologies',
    description: 'Explore Vypax internship pathways, available domains, program information and application details.'
  },
  {
    file: 'internship-application.html',
    path: '/internship-application',
    title: 'Paid Internship Application | Vypax Technologies',
    description: 'Review available Vypax paid internship domains and durations, then submit an application enquiry.'
  },
  {
    file: 'internship-data-analytics.html',
    path: '/internship-data-analytics',
    title: 'Data Analytics Internship | Vypax Technologies',
    description: 'Explore the Vypax Data Analytics internship, including its duration, learning tasks, assessments and application details.'
  },
  {
    file: 'internship-ai-ml.html',
    path: '/internship-ai-ml',
    title: 'AI and Machine Learning Internship | Vypax Technologies',
    description: 'Explore the Vypax AI/ML internship, including its duration, learning tasks, assessments and application details.'
  },
  {
    file: 'internship-web-development.html',
    path: '/internship-web-development',
    title: 'Web Development Internship | Vypax Technologies',
    description: 'Explore the Vypax Web Development internship, including its duration, practical tasks and application details.'
  },
  {
    file: 'internship-business-analytics.html',
    path: '/internship-business-analytics',
    title: 'Business Analytics Internship | Vypax Technologies',
    description: 'Explore the Vypax Business Analytics internship, including its duration, learning tasks and application details.'
  },
  {
    file: 'internship-digital-marketing.html',
    path: '/internship-digital-marketing',
    title: 'Digital Marketing Internship | Vypax Technologies',
    description: 'Explore the Vypax Digital Marketing internship, including its duration, practical work and application details.'
  },
  {
    file: 'internship-ui-ux.html',
    path: '/internship-ui-ux',
    title: 'UI/UX Design Internship | Vypax Technologies',
    description: 'Explore the Vypax UI/UX internship, including its duration, design practice, assessments and application details.'
  },
  {
    file: 'internship-cybersecurity.html',
    path: '/internship-cybersecurity',
    title: 'Cybersecurity Internship | Vypax Technologies',
    description: 'Explore the Vypax Cybersecurity internship, including its duration, learning tasks, assessments and application details.'
  },
  {
    file: 'hackathons.html',
    path: '/hackathons',
    title: 'Hackathons | Vypax Technologies',
    description: 'Explore Vypax hackathons and review the published event schedules, team information and participation details.'
  },
  {
    file: 'hackathon-2026.html',
    path: '/hackathon-2026',
    title: 'April 2027 Hackathon | Vypax Technologies',
    description: 'Review the April 2027 Vypax hackathon format, stages, team requirements and registration information.'
  },
  {
    file: 'hackathon-for-professionals.html',
    path: '/hackathon-for-professionals',
    title: 'Prahar Hackathon | Vypax Technologies',
    description: 'Learn about Prahar, the Vypax hackathon for students and professionals, and review the published event updates.'
  },
  {
    file: 'hackathon-march-2027.html',
    path: '/hackathon-march-2027',
    title: 'November 2027 Hackathon | Vypax Technologies',
    description: 'Review current information about the planned November 2027 Vypax hackathon; schedule and prize details are pending.'
  }
];

export const SEO_PAGES = CONTENT_PAGES.filter(page => learningVisible || businessFiles.has(page.file));

export const NON_INDEXABLE_PAGES = [
  { file: 'account.html', title: 'Login & Sign Up | Vypax Technologies' },
  { file: 'portal.html', title: 'Learner Workspace | Vypax Technologies' },
  { file: 'admin.html', title: 'Admin Dashboard | Vypax Technologies' },
  { file: 'catalog-detail.html', title: 'Program Details | Vypax Technologies' },
  { file: 'certificate-demo.html', title: 'Certificate Sample | Vypax Technologies' },
  { file: 'lesson.html', title: 'Skill Lesson | Vypax Technologies' },
  { file: 'skill.html', title: 'Skill Learning Path | Vypax Technologies' }
];

export const ALL_SITE_PAGES = [
  ...CONTENT_PAGES,
  ...NON_INDEXABLE_PAGES.map(page => ({
    ...page,
    path: `/${page.file.replace(/\.html$/, '')}`,
    indexable: false
  }))
];
