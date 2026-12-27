// Stable seed catalog. Images and video links are added later.
export const categories = [
  { id: 'category-programming', name: 'Programming' },
  { id: 'category-design', name: 'Design' },
  { id: 'category-marketing', name: 'Marketing' },
  { id: 'category-business', name: 'Business' },
]

export const instructors = [
  {
    id: 'instructor-sara-ahmadi',
    firstName: 'Sara',
    lastName: 'Ahmadi',
    specialty: 'Front-end development',
    bio: 'Builds web interfaces and teaches beginners through small, practical projects.',
    image: `${import.meta.env.BASE_URL}images/Sara_Ahmadi.webp`,
  },
  {
    id: 'instructor-reza-karimi',
    firstName: 'Reza',
    lastName: 'Karimi',
    specialty: 'Back-end and data',
    bio: 'Software developer with a focus on Python, databases and clear problem solving.',
    image: `${import.meta.env.BASE_URL}images/Reza_Karimi.webp`,
  },
  {
    id: 'instructor-niloofar-hosseini',
    firstName: 'Niloofar',
    lastName: 'Hosseini',
    specialty: 'UI and UX design',
    bio: 'Product designer who teaches research-led, accessible interface design.',
    image: `${import.meta.env.BASE_URL}images/Niloofar_Hosseini.webp`,
  },
  {
    id: 'instructor-arash-moradi',
    firstName: 'Arash',
    lastName: 'Moradi',
    specialty: 'Visual and brand design',
    bio: 'Graphic designer working on identity systems, layout and typography.',
    image: `${import.meta.env.BASE_URL}images/Arash_Moradi.webp`,
  },
  {
    id: 'instructor-maryam-rahimi',
    firstName: 'Maryam',
    lastName: 'Rahimi',
    specialty: 'Digital marketing',
    bio: 'Marketing consultant who helps small teams plan and measure campaigns.',
    image: `${import.meta.env.BASE_URL}images/Maryam_Rahimi.webp`,
  },
  {
    id: 'instructor-omid-jafari',
    firstName: 'Omid',
    lastName: 'Jafari',
    specialty: 'Entrepreneurship and management',
    bio: 'Startup mentor with experience in product planning and team leadership.',
    image: `${import.meta.env.BASE_URL}images/Omid_Jafari.webp`,
  },
]

export const courses = [
  {
    id: 'course-html-css',
    title: 'HTML and CSS Foundations',
    description:
      'Learn how to structure content with semantic HTML and style it with CSS. You will finish by building a personal page that works on phones and desktops.',
    shortDescription: 'Build your first responsive web pages from scratch.',
    instructorId: 'instructor-sara-ahmadi',
    categoryId: 'category-programming',
    level: 'Beginner',
    language: 'Persian',
    duration: '12 hours',
    price: 900000,
    discountPrice: null,
    image: `${import.meta.env.BASE_URL}images/HTML_and_CSS_Foundations.webp`,
    videoUrl: '',
    syllabus: [
      {
        id: 'html-css-section-1',
        title: 'Structuring a page',
        sessions: [
          { id: 'html-css-session-1-1', title: 'How browsers read HTML' },
          { id: 'html-css-session-1-2', title: 'Semantic elements and forms' },
        ],
      },
      {
        id: 'html-css-section-2',
        title: 'Styling and layout',
        sessions: [
          { id: 'html-css-session-2-1', title: 'Selectors and the box model' },
          { id: 'html-css-session-2-2', title: 'Flexbox for responsive layouts' },
        ],
      },
    ],
  },
  {
    id: 'course-react-apps',
    title: 'React for Interactive Web Apps',
    description:
      'Break an interface into components, manage state and handle user input. The course ends with a multi-page app that uses client-side routing.',
    shortDescription: 'Create component-based interfaces with React.',
    instructorId: 'instructor-sara-ahmadi',
    categoryId: 'category-programming',
    level: 'Intermediate',
    language: 'English',
    duration: '20 hours',
    price: 2400000,
    discountPrice: 1900000,
    image: `${import.meta.env.BASE_URL}images/React_for_Interactive_Web_Apps.webp`,
    videoUrl: '',
    syllabus: [
      {
        id: 'react-apps-section-1',
        title: 'Components and state',
        sessions: [
          { id: 'react-apps-session-1-1', title: 'JSX and props' },
          { id: 'react-apps-session-1-2', title: 'State and events' },
        ],
      },
      {
        id: 'react-apps-section-2',
        title: 'Building an application',
        sessions: [
          { id: 'react-apps-session-2-1', title: 'Lists and forms' },
          { id: 'react-apps-session-2-2', title: 'Routing between pages' },
        ],
      },
    ],
  },
  {
    id: 'course-python-performance',
    title: 'Advanced Python Performance',
    description:
      'Profile real programs, choose suitable data structures and apply concurrency where it helps. Intended for developers already comfortable writing Python.',
    shortDescription: 'Find and fix the bottlenecks in Python programs.',
    instructorId: 'instructor-reza-karimi',
    categoryId: 'category-programming',
    level: 'Advanced',
    language: 'English',
    duration: '16 hours',
    price: 3200000,
    discountPrice: null,
    image: `${import.meta.env.BASE_URL}images/Advanced_Python_Performance.webp`,
    videoUrl: '',
    syllabus: [
      {
        id: 'python-performance-section-1',
        title: 'Measuring first',
        sessions: [
          { id: 'python-performance-session-1-1', title: 'Profiling tools' },
          { id: 'python-performance-session-1-2', title: 'Reading a profile' },
        ],
      },
      {
        id: 'python-performance-section-2',
        title: 'Making code faster',
        sessions: [
          { id: 'python-performance-session-2-1', title: 'Data structure choices' },
          { id: 'python-performance-session-2-2', title: 'Threads, processes and async' },
        ],
      },
    ],
  },
  {
    id: 'course-figma-start',
    title: 'Interface Design with Figma',
    description:
      'Practise frames, reusable components and auto layout while designing a small mobile app. No previous design experience is needed.',
    shortDescription: 'Turn rough ideas into clean, clickable prototypes.',
    instructorId: 'instructor-niloofar-hosseini',
    categoryId: 'category-design',
    level: 'Beginner',
    language: 'Persian',
    duration: '24 hours',
    price: 1100000,
    discountPrice: 850000,
    image: `${import.meta.env.BASE_URL}images/Interface_Design_with_Figma.webp`,
    videoUrl: '',
    syllabus: [
      {
        id: 'figma-start-section-1',
        title: 'Figma basics',
        sessions: [
          { id: 'figma-start-session-1-1', title: 'Frames and shapes' },
          { id: 'figma-start-session-1-2', title: 'Text and color styles' },
        ],
      },
      {
        id: 'figma-start-section-2',
        title: 'Prototyping',
        sessions: [
          { id: 'figma-start-session-2-1', title: 'Reusable components' },
          { id: 'figma-start-session-2-2', title: 'Linking screens' },
        ],
      },
    ],
  },
  {
    id: 'course-ux-research',
    title: 'Practical UX Research',
    description:
      'Plan interviews and usability tests, organize the findings and turn them into design decisions your team can act on.',
    shortDescription: 'Learn what users need before you design.',
    instructorId: 'instructor-niloofar-hosseini',
    categoryId: 'category-design',
    level: 'Intermediate',
    language: 'English',
    duration: '18 hours',
    price: 1800000,
    discountPrice: null,
    image: `${import.meta.env.BASE_URL}images/Practical_UX_Research.webp`,
    videoUrl: '',
    syllabus: [
      {
        id: 'ux-research-section-1',
        title: 'Planning research',
        sessions: [
          { id: 'ux-research-session-1-1', title: 'Writing research questions' },
          { id: 'ux-research-session-1-2', title: 'Recruiting participants' },
        ],
      },
      {
        id: 'ux-research-section-2',
        title: 'Testing and analysis',
        sessions: [
          { id: 'ux-research-session-2-1', title: 'Running a usability test' },
          { id: 'ux-research-session-2-2', title: 'Grouping findings' },
        ],
      },
    ],
  },
  {
    id: 'course-brand-identity',
    title: 'Brand Identity Systems',
    description:
      'Develop a brand from strategy to logo, color, type and usage guidelines, and defend each choice with a clear rationale.',
    shortDescription: 'Design a consistent identity across many touchpoints.',
    instructorId: 'instructor-arash-moradi',
    categoryId: 'category-design',
    level: 'Advanced',
    language: 'Persian',
    duration: '30 hours',
    price: 2800000,
    discountPrice: 2200000,
    image: `${import.meta.env.BASE_URL}images/Brand_Identity_Systems.webp`,
    videoUrl: '',
    syllabus: [
      {
        id: 'brand-identity-section-1',
        title: 'Strategy',
        sessions: [
          { id: 'brand-identity-session-1-1', title: 'Defining the audience' },
          { id: 'brand-identity-session-1-2', title: 'Positioning and tone' },
        ],
      },
      {
        id: 'brand-identity-section-2',
        title: 'The visual system',
        sessions: [
          { id: 'brand-identity-session-2-1', title: 'Logo and typography' },
          { id: 'brand-identity-session-2-2', title: 'Writing usage guidelines' },
        ],
      },
    ],
  },
  {
    id: 'course-social-media',
    title: 'Social Media Marketing Essentials',
    description:
      'Set goals, choose platforms and build a monthly content calendar for a real or imagined small business.',
    shortDescription: 'Plan content that reaches the right audience.',
    instructorId: 'instructor-maryam-rahimi',
    categoryId: 'category-marketing',
    level: 'Beginner',
    language: 'Persian',
    duration: '14 hours',
    price: 750000,
    discountPrice: null,
    image: `${import.meta.env.BASE_URL}images/Social_Media_Marketing_Essentials.webp`,
    videoUrl: '',
    syllabus: [
      {
        id: 'social-media-section-1',
        title: 'Planning',
        sessions: [
          { id: 'social-media-session-1-1', title: 'Goals and audiences' },
          { id: 'social-media-session-1-2', title: 'Choosing platforms' },
        ],
      },
      {
        id: 'social-media-section-2',
        title: 'Publishing',
        sessions: [
          { id: 'social-media-session-2-1', title: 'Content calendars' },
          { id: 'social-media-session-2-2', title: 'Reading engagement data' },
        ],
      },
    ],
  },
  {
    id: 'course-seo',
    title: 'Search Engine Optimization in Practice',
    description:
      'Research keywords, improve page structure and content, and check the effect of your changes with analytics reports.',
    shortDescription: 'Help people find your website through search.',
    instructorId: 'instructor-maryam-rahimi',
    categoryId: 'category-marketing',
    level: 'Intermediate',
    language: 'Persian',
    duration: '10 hours',
    price: 1500000,
    discountPrice: 1200000,
    image: `${import.meta.env.BASE_URL}images/Search_Engine_Optimization_in_Practice.webp`,
    videoUrl: '',
    syllabus: [
      {
        id: 'seo-section-1',
        title: 'Research',
        sessions: [
          { id: 'seo-session-1-1', title: 'Search intent' },
          { id: 'seo-session-1-2', title: 'Keyword selection' },
        ],
      },
      {
        id: 'seo-section-2',
        title: 'On-page work',
        sessions: [
          { id: 'seo-session-2-1', title: 'Titles and content structure' },
          { id: 'seo-session-2-2', title: 'Measuring results' },
        ],
      },
    ],
  },
  {
    id: 'course-analytics',
    title: 'Marketing Analytics and Experiments',
    description:
      'Define useful metrics, design fair A/B tests and interpret campaign results without overstating what they show.',
    shortDescription: 'Use evidence to decide where the budget goes.',
    instructorId: 'instructor-reza-karimi',
    categoryId: 'category-marketing',
    level: 'Advanced',
    language: 'English',
    duration: '12 hours',
    price: 2600000,
    discountPrice: null,
    image: `${import.meta.env.BASE_URL}images/Marketing_Analytics_and_Experiments.webp`,
    videoUrl: '',
    syllabus: [
      {
        id: 'analytics-section-1',
        title: 'Metrics',
        sessions: [
          { id: 'analytics-session-1-1', title: 'Funnels and conversion' },
          { id: 'analytics-session-1-2', title: 'Attribution limits' },
        ],
      },
      {
        id: 'analytics-section-2',
        title: 'Experiments',
        sessions: [
          { id: 'analytics-session-2-1', title: 'Designing an A/B test' },
          { id: 'analytics-session-2-2', title: 'Interpreting results' },
        ],
      },
    ],
  },
  {
    id: 'course-startup',
    title: 'From Idea to Startup',
    description:
      'Describe a customer problem, sketch a business model and run low-cost experiments to learn whether people want the solution.',
    shortDescription: 'Test a business idea before spending heavily on it.',
    instructorId: 'instructor-omid-jafari',
    categoryId: 'category-business',
    level: 'Beginner',
    language: 'Persian',
    duration: '20 hours',
    price: 1000000,
    discountPrice: 800000,
    image: `${import.meta.env.BASE_URL}images/From_Idea_to_Startup.webp`,
    videoUrl: '',
    syllabus: [
      {
        id: 'startup-section-1',
        title: 'The problem',
        sessions: [
          { id: 'startup-session-1-1', title: 'Customer interviews' },
          { id: 'startup-session-1-2', title: 'Value proposition' },
        ],
      },
      {
        id: 'startup-section-2',
        title: 'Validation',
        sessions: [
          { id: 'startup-session-2-1', title: 'Business model canvas' },
          { id: 'startup-session-2-2', title: 'Minimum viable product' },
        ],
      },
    ],
  },
  {
    id: 'course-project-management',
    title: 'Agile Project Management',
    description:
      'Organize a backlog, plan short iterations and run useful reviews. Includes examples from student and startup projects.',
    shortDescription: 'Keep a small team focused and delivering.',
    instructorId: 'instructor-omid-jafari',
    categoryId: 'category-business',
    level: 'Intermediate',
    language: 'English',
    duration: '16 hours',
    price: 1700000,
    discountPrice: null,
    image:
      'https://images.unsplash.com/photo-1787839253728-f6d42c2cfb8c?w=900&q=70&auto=format&fit=crop',
    videoUrl: '',
    syllabus: [
      {
        id: 'project-management-section-1',
        title: 'Planning work',
        sessions: [
          { id: 'project-management-session-1-1', title: 'Writing user stories' },
          { id: 'project-management-session-1-2', title: 'Prioritizing a backlog' },
        ],
      },
      {
        id: 'project-management-section-2',
        title: 'Running iterations',
        sessions: [
          { id: 'project-management-session-2-1', title: 'Daily coordination' },
          { id: 'project-management-session-2-2', title: 'Reviews and retrospectives' },
        ],
      },
    ],
  },
  {
    id: 'course-finance',
    title: 'Financial Modeling for Founders',
    description:
      'Build a spreadsheet model with stated assumptions, compare scenarios and work out how long the available cash will last.',
    shortDescription: 'Forecast revenue, costs and cash for a young company.',
    instructorId: 'instructor-omid-jafari',
    categoryId: 'category-business',
    level: 'Advanced',
    language: 'Persian',
    duration: '24 hours',
    price: 3000000,
    discountPrice: 2500000,
    image:
      'https://images.unsplash.com/photo-1759661966728-4a02e3c6ed91?w=900&q=70&auto=format&fit=crop',
    videoUrl: '',
    syllabus: [
      {
        id: 'finance-section-1',
        title: 'Assumptions',
        sessions: [
          { id: 'finance-session-1-1', title: 'Revenue drivers' },
          { id: 'finance-session-1-2', title: 'Cost structure' },
        ],
      },
      {
        id: 'finance-section-2',
        title: 'Forecasting',
        sessions: [
          { id: 'finance-session-2-1', title: 'Cash flow and runway' },
          { id: 'finance-session-2-2', title: 'Scenario comparison' },
        ],
      },
    ],
  },
]
