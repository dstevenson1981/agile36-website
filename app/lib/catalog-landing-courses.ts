import {
  type CatalogLandingContent,
  daysFromDomains,
  safeExamFormat,
  sharedCourseFaqs,
  sharedPaymentFaqs,
  sharedPaymentFaqsMicrocredential,
  sharedWhyTail,
  sharedWhyTailMicrocredential,
} from "@/app/lib/catalog-landing";
import { COURSE_BROCHURE_HREF } from "@/app/lib/course-brochures";
import { buildAeoFaqs } from "@/app/lib/course-aeo";
import { AI_CAREER, AI_CATALOG_LANDING, AI_EXAM_DETAILS } from "@/app/lib/catalog-landing-ai";

type WhyRow = CatalogLandingContent["whyRows"][number];
type FaqItem = CatalogLandingContent["faqs"]["exam"][number];

const DURATION_2 = "2-Day Live Online · Instructor-Led";
const DURATION_2_FOUR = "2-Day Live Online · 4 Hours Per Day";
const DURATION_3 = "3-Day Live Online · Instructor-Led";
const INCLUDES_16 =
  "Includes exam (first two attempts), official courseware, 16 PDUs · 16 SEUs & 1-year SAFe Studio access.";
const INCLUDES_16_ONE =
  "Includes exam (first attempt), official courseware, 16 PDUs · 16 SEUs & 1-year SAFe Studio access.";
const INCLUDES_24 =
  "Includes exam (first two attempts), official courseware, 24 PDUs · 24 SEUs & 1-year SAFe Studio access.";
const INCLUDES_24_ONE =
  "Includes exam (first attempt), official courseware, 24 PDUs · 24 SEUs & 1-year SAFe Studio access.";
const INCLUDES_RTE =
  "Includes exam (first two attempts), official courseware, 20 PDUs · 24 SEUs, and 1-year SAFe Studio access.";
const GUIDELINE_SCORE =
  "See Scaled Agile exam guidelines for the current passing score.";

function featuredWhy(
  row01: Omit<WhyRow, "n" | "featured">,
  row02: Omit<WhyRow, "n" | "featured">,
  row03: Omit<WhyRow, "n" | "featured">,
  examAttempts: 1 | 2 = 2
): WhyRow[] {
  return [
    { n: "01", featured: true, ...row01 },
    { n: "02", featured: true, ...row02 },
    { n: "03", ...row03 },
    ...sharedWhyTail(examAttempts),
  ];
}

function featuredWhyMicro(
  row01: Omit<WhyRow, "n" | "featured">,
  row02: Omit<WhyRow, "n" | "featured">,
  row03: Omit<WhyRow, "n" | "featured">
): WhyRow[] {
  return [
    { n: "01", featured: true, ...row01 },
    { n: "02", featured: true, ...row02 },
    { n: "03", ...row03 },
    ...sharedWhyTailMicrocredential(),
  ];
}

const REFUND_FAQ: FaqItem = {
  q: "Is there a refund policy?",
  a: "Full refunds are available for cancellations submitted thirty (30) or more days before your original scheduled start date. Cancellations received within thirty (30) days of your original scheduled class start date are not eligible for a refund. Registrations purchased using promotional codes, coupon codes, or any discounted pricing are non-refundable at all times. Classes rescheduled due to customer conflicts are not eligible for refunds. Participants who do not attend a scheduled session and do not provide advance notice forfeit all fees paid. For questions, email d.stevenson@agile36.com.",
};

const RESCHEDULE_FAQ: FaqItem = {
  q: "Can I reschedule?",
  a: "Yes. You can move to another session at no additional cost when the request is submitted at least twenty-four (24) hours before the original class start time. Email d.stevenson@agile36.com.",
};

function withPolicyFaqs(items: FaqItem[]): FaqItem[] {
  const present = new Set(items.map((item) => item.q));
  return [
    ...items,
    ...(present.has(REFUND_FAQ.q) ? [] : [REFUND_FAQ]),
    ...(present.has(RESCHEDULE_FAQ.q) ? [] : [RESCHEDULE_FAQ]),
  ];
}

function faqsFor(args: {
  shortName: string;
  datesTitle: string;
  certName: string;
  exam: FaqItem[];
  generic: FaqItem[];
  hasExam?: boolean;
  payment?: FaqItem[];
  certIssuer?: string;
}): CatalogLandingContent["faqs"] {
  return {
    courses: sharedCourseFaqs({
      shortName: args.shortName,
      datesTitle: args.datesTitle,
      certName: args.certName,
      hasExam: args.hasExam,
      certIssuer: args.certIssuer,
    }),
    exam: args.exam,
    payment: args.payment ?? sharedPaymentFaqs(),
    generic: withPolicyFaqs(args.generic),
  };
}

function examIncluded(windowDays: 30 | 60, attempts: 1 | 2 = 2): FaqItem {
  const attemptCopy =
    attempts === 1
      ? "Your first exam attempt is included."
      : "Your first two exam attempts are included.";
  return {
    q: "Is the exam included in the course fee?",
    a: `Yes. ${attemptCopy} The exam must be completed within ${windowDays} days of the course.`,
  };
}

function failExamFaq(attempts: 1 | 2 = 2): FaqItem {
  return {
    q: "What happens if I fail the exam?",
    a:
      attempts === 1
        ? "Your first exam attempt is included. Additional attempts can be purchased from Scaled Agile. Contact Agile36 for guidance on next steps. The attempt must be completed within 30 days of the course."
        : "Your first two attempts are included. Contact Agile36 for guidance on next steps. Attempts must be completed within 30 days of the course.",
  };
}

const popm: CatalogLandingContent = {
  slug: "product-owner-manager",
  crumb: "SAFe® POPM",
  title:
    "AI-Empowered SAFe® Product Owner / Product Manager (POPM) Certification Training",
  lede:
    "Step up your product leadership and learn how to do the PO and PM job on an Agile Release Train. This expert-led, interactive 2-day AI-Empowered SAFe® Product Owner/Product Manager (6.0) course gives you the tools to deliver value in a Lean-Agile environment.\n\nThe SAFe® POPM certification is officially recognized by Scaled Agile and shows you can operate in the role. Class is live and hands-on — activities, role-play, real examples, and Q&A — alongside practitioners from around the world.",
  badgeSrc: "/POPM.jpg",
  badgeAlt: "SAFe POPM badge",
  cardTitle: "SAFe® POPM Certification",
  durationLabel: DURATION_2,
  includesLine: INCLUDES_16,
  highlights: [
    "Attend 16 hours of live SAFe POPM training and earn 16 PDUs and SEUs",
    "Sit the official exam with your first two attempts included",
    "Get a year of SAFe Studio and Community access with courseware included",
  ],
  brochureHref: COURSE_BROCHURE_HREF["product-owner-manager"],
  assessmentLabel: "Free POPM Assessment",
  assessmentHref: "/test/product-owner-manager",
  examName: "SAFe Product Owner/Product Manager Practice Test",
  datesTitle: "Upcoming POPM dates",
  scheduleCourseName: "AI-Empowered SAFe Product Owner/Product Manager",
  whyRows: featuredWhy(
    {
      check: "Real product experience",
      usLead: "Learn from people who have actually built products at Fortune 100 companies.",
      usRest:
        "Go beyond SAFe theory with lessons grounded in real product strategy, discovery, roadmaps, prioritization, customer research, and delivery.",
      other: "SAFe expertise doesn't necessarily mean hands-on product-building experience.",
    },
    {
      check: "AI-powered product management",
      usLead: "Learn how product management is changing because of AI.",
      usRest:
        "Use AI for market research, customer insights, product strategy, requirements, prioritization, and everyday product work.",
      other: "Traditional POPM training focuses primarily on the standard SAFe curriculum.",
    },
    {
      check: "Learn the job, not just SAFe",
      usLead: "We don't just prepare you to understand the framework.",
      usRest:
        "You'll connect SAFe concepts to how strong product teams actually discover, decide what to build, prioritize, and deliver products.",
      other:
        "Certification-focused training can teach the framework without teaching the deeper craft of product management.",
    }
  ),
  outcomes: [
    "Execute the POPM roles day to day — backlogs, forecasting, and representing the customer",
    "Facilitate PI Planning: vision, PI Objectives, dependencies, and risks",
    "Optimize workflow with customer-centric design, features, and stories",
    "Apply AI to refinement, prioritization, and discovery — including responsible use",
  ],
  curriculumLede:
    "Six modules across two live days. Each one has a learning aim, then the topics you practice in class. AI for product work is woven through the official POPM outline.",
  curriculum: daysFromDomains(
    [
      {
        title: "Product Owner and Product Manager roles",
        objective:
          "See how SAFe organizes people around value, and how the Product Owner and Product Manager split the work on an Agile Release Train.",
        topics: [
          "Introducing SAFe for product roles",
          "The Lean-Agile mindset",
          "Value streams, Agile teams, and Agile Release Trains",
          "Responsibilities of the PO and PM, and how they collaborate",
        ],
      },
      {
        title: "Preparing for PI Planning",
        objective:
          "Get a solution vision, a roadmap, and an ART backlog ready before the train plans.",
        topics: [
          "How PI Planning works",
          "The solution vision",
          "Solution and PI roadmaps",
          "Customer-centric features",
          "ART backlog and Kanban",
        ],
      },
      {
        title: "Leading PI Planning",
        objective:
          "Lead the product side of PI Planning: vision, objectives, dependencies, and risks.",
        topics: [
          "Communicate the vision",
          "Establish PI objectives",
          "Manage dependencies",
          "Manage risks",
        ],
      },
      {
        title: "Executing iterations",
        objective:
          "Turn features into stories and keep a team moving through planning, flow, review, and release.",
        topics: [
          "Stories and story maps",
          "Iteration Planning",
          "Team Kanban and Team Sync",
          "Backlog refinement",
          "Iteration Review and Iteration Retrospective",
          "Continuous Delivery Pipeline and Release on Demand",
        ],
      },
      {
        title: "Executing the PI",
        objective:
          "Stay aligned across the train after planning, then inspect the increment and adapt.",
        topics: [
          "PO Sync and other alignment events",
          "The System Demo",
          "The Innovation and Planning iteration",
          "Inspect and Adapt",
        ],
      },
      {
        title: "AI for product roles",
        objective:
          "Use AI in product work without skipping judgment, customer evidence, or responsible use.",
        topics: [
          "An overview of AI for product roles",
          "Prompting for discovery, refinement, and prioritization",
          "Responsible AI",
          "Building an AI-augmented way of working",
        ],
      },
    ],
    ["Roles, vision, and PI Planning", "Execution, flow, and AI"]
  ),
  examNote:
    "Multiple choice, single select, web-based, closed book. 90 minutes, 45 questions. Scaled Agile lists 82% as the passing score. The timer is visible, the exam submits when time ends, and unanswered questions are marked incorrect. Two attempts are included within 60 days of course completion. After that, the May 5, 2026 exam details list a $50 retake fee. The first retake is available immediately after the second failed attempt, the next after 10 days, and further retakes after 30 days.",
  examGuidelinesHref:
    "https://scaledagile.com/certification/product-owner-product-manager/#h-exam-guidelines",
  reviews: [
    {
      name: "Tyler Brooks",
      role: "Product Owner",
      review:
        "The SAFe Product Owner/Product Manager course was exactly what I needed to advance my career. The focus on backlog management and stakeholder collaboration was excellent. Passed the POPM exam on my first try!",
    },
    {
      name: "Jessica Lee",
      role: "Senior Product Manager",
      review:
        "Outstanding training program! The real-world examples of product ownership in SAFe environments were incredibly helpful. The instructors brought years of practical experience to every session.",
    },
    {
      name: "Ryan Mitchell",
      role: "Agile Product Owner",
      review:
        "As someone transitioning from Scrum to SAFe, this course provided a solid foundation. The product management principles and practices are clearly explained. The certification process was straightforward.",
    },
    {
      name: "Priya Sharma",
      role: "Product Manager",
      review:
        "Excellent course! The content on continuous exploration and customer-centric development transformed my approach to product management. I've already applied many concepts in my organization.",
    },
    {
      name: "Brandon Taylor",
      role: "Release Train Engineer",
      review:
        "This POPM course helped me understand the bigger picture of product ownership in SAFe. The interactive sessions on epic management and value delivery were particularly valuable. Worth every penny!",
    },
    {
      name: "Maya Patel",
      role: "Product Owner Lead",
      review:
        "The SAFe POPM certification has opened new career opportunities for me. The training materials on product strategy and roadmap planning are comprehensive. The exam preparation was thorough.",
    },
    {
      name: "Connor O'Brien",
      role: "Product Manager",
      review:
        "I appreciated the focus on practical application of product management in SAFe. The instructors shared real-world challenges and solutions. The course exceeded my expectations in every way.",
    },
    {
      name: "Isabella Garcia",
      role: "VP of Product",
      review:
        "Excellent investment in professional development! The SAFe Product Owner/Product Manager framework concepts are clearly explained with relevant examples. I feel confident leading product initiatives now.",
    },
  ],
  certificateSrc: "/POPM_Certificate.jpg",
  certificateTitle: "AI-Empowered SAFe® POPM Certificate",
  practiceTestTitle: "SAFe Product Owner/Product Manager Practice Test",
  practiceQuestions: "45 Questions",
  practiceDuration: "1 hours and 30 minutes",
  lastUpdated: "2026-11-27",
  faqs: faqsFor({
    shortName: "SAFe Product Owner/Product Manager",
    datesTitle: "Upcoming POPM dates",
    certName: "SAFe Product Owner/Product Manager (POPM)",
    exam: [
      {
        q: "What is the difference between a SAFe Product Owner and a SAFe Product Manager?",
        a: "In SAFe, the Product Owner (PO) works at the team level — managing the team backlog and writing stories. The Product Manager (PM) operates at the program level — defining the product vision, roadmap, and features for the Agile Release Train. The POPM course covers both roles.",
      },
      examIncluded(60),
      {
        q: "What is the passing score for the SAFe POPM exam?",
        a: "Scaled Agile lists 82% as the passing score on the POPM certification page. The exam is 90 minutes and 45 questions.",
      },
      {
        q: "How long is SAFe POPM certification valid?",
        a: "The POPM certification page says a minimum of 12 CEUs each year. The August 14, 2026 renewal article lists POPM among foundational certifications that require 12 CEUs.",
      },
      {
        q: "Can I earn SAFe POPM without taking the course?",
        a: "No. Scaled Agile requires the authorized two-day class. The exam is not offered as a substitute for that training. After class, Scaled Agile sends the exam link.",
      },
      {
        q: "Who issues the SAFe POPM certification?",
        a: "Scaled Agile, Inc. Agile36 is an authorized training partner. We teach the class. Scaled Agile issues the exam, the certificate, and the digital badge after you pass.",
      },
      {
        q: "Can I pause the POPM exam?",
        a: "No. You have 90 minutes and the exam cannot be paused. If you close the window, you can reopen it right away. If you lose access for a longer stretch, contact support@scaledagile.com.",
      },
      {
        q: "When do I see my exam result?",
        a: "As soon as you submit. There is no re-grade. If you do not pass, you use the included second attempt or a later retake under Scaled Agile’s waiting periods.",
      },
      {
        q: "What do I receive after I pass?",
        a: "A PDF certificate, a shareable digital badge, and a one-year membership to the SAFe Community Platform, including SAFe Studio learning resources. The certificate does not say whether you attended online or in person. The badge stays current while the membership is active.",
      },
      {
        q: "What are the 16 PDUs and 16 SEUs?",
        a: "The 16-hour class counts as 16 Professional Development Units with PMI and 16 Scrum Education Units with Scrum Alliance. Those credits are for the training hours. Renewing the POPM certification itself is separate: Scaled Agile asks for a minimum of 12 continuing education units each year.",
      },
      {
        q: "Do I need to be in a software company to take SAFe POPM?",
        a: "No. People take it from product, delivery, analysis, and engineering seats in healthcare, financial services, government, manufacturing, and software. The class is about the product roles on an Agile Release Train.",
      },
      {
        q: "Does Agile36 offer private POPM training for teams?",
        a: "Yes. We specialize in enterprise training and have delivered SAFe POPM to Fortune 100 teams. Contact us for group pricing.",
      },
    ],
    generic: [
      {
        q: "What is SAFe Product Owner/Product Manager certification?",
        a: "SAFe POPM is a 2-day certification covering product ownership at scale — backlog management, PI Planning, epic and feature management, and Lean-Agile product delivery within Agile Release Trains.",
      },
      {
        q: "Who should take this course?",
        a: "Product Owners, Product Managers, Business Analysts, project and program managers, Scrum Masters who work with product, and engineers or architects who help shape the backlog. It is also for leaders who need to understand how product decisions move through an Agile Release Train. It is not limited to software companies.",
      },
      {
        q: "What are the prerequisites for this course?",
        a: "There are no formal prerequisites. You can attend with any amount of experience. The class is easier to use if you already know Agile or Scrum, have worked with a backlog or customer requirements, or have spent time in product, project, analysis, or software delivery. That background is useful for the exam. It is not required to enroll.",
      },
      {
        q: "What will I be able to do after class?",
        a: "Write and split epics, features, and stories. Prioritize an ART backlog and a team backlog. Represent the customer in PI Planning. Set a vision, PI objectives, dependencies, and risks with the train. Run iteration planning, refinement, review, and flow with Team Kanban. Use AI on discovery and refinement with a clear line on responsible use.",
      },
      {
        q: "How long is the course?",
        a: "The SAFe Product Owner/Product Manager course is a 2-day intensive training program, totaling 16 hours of instruction.",
      },
      {
        q: "What materials are included?",
        a: "Course materials include comprehensive study guides, practice exams, access to the SAFe Community Platform for one year, and all resources needed to prepare for the certification exam. Your first two exam attempts are included.",
      },
      {
        q: "Is this course available online?",
        a: "Yes, we offer both live virtual training (online) and in-person classroom training options. You can choose the format that works best for you.",
      },
      {
        q: "How do I maintain my certification?",
        a: "The SAFe Product Owner/Product Manager certification is valid for one year. Scaled Agile requires a minimum of 12 Continuing Education Units (CEUs) each year to renew.",
      },
      {
        q: "Is there a refund policy?",
        a: "Full refunds are available for cancellations submitted thirty (30) or more days before your original scheduled start date. Cancellations received within thirty (30) days of your original scheduled class start date are not eligible for a refund. Registrations purchased using promotional codes, coupon codes, or any discounted pricing are non-refundable at all times. Classes rescheduled due to customer conflicts are not eligible for refunds. Participants who do not attend a scheduled session and do not provide advance notice forfeit all fees paid. For questions, email d.stevenson@agile36.com.",
      },
      {
        q: "Can I reschedule?",
        a: "Yes. You can move to another session at no additional cost when the request is submitted at least twenty-four (24) hours before the original class start time. Email d.stevenson@agile36.com.",
      },
    ],
  }),
};

const leadingSafe: CatalogLandingContent = {
  slug: "leading-safe",
  crumb: "Leading SAFe®",
  title: "AI-Empowered Leading SAFe® 6.0 Training with SAFe Agilist Certification",
  lede: "This Leading SAFe® 6.0 course prepares you for the SAFe Agilist certification exam with expert-led live training and simulations. Rated 4.9/5 from Agile36 learners, with the highest feedback score on Scaled Agile.",
  badgeSrc: "/Leading SAFe.png",
  badgeAlt: "Leading SAFe / SAFe Agilist badge",
  cardTitle: "SAFe® Agilist Certification",
  durationLabel: DURATION_2,
  includesLine: INCLUDES_16,
  highlights: [
    "Attend 16 hours of live Leading SAFe training and earn 16 PDUs and SEUs",
    "Sit the official exam with your first two attempts included",
    "Get a year of SAFe Studio and Community access with courseware included",
  ],
  brochureHref: COURSE_BROCHURE_HREF["leading-safe"],
  assessmentLabel: "Free Leading SAFe Assessment",
  assessmentHref: "/test/leading-safe",
  examName: "Leading SAFe Practice Test | SAFe Agilist Mock",
  datesTitle: "Upcoming Leading SAFe dates",
  scheduleCourseName: "AI-Empowered Leading SAFe® / SAFe Agilist",
  whyRows: featuredWhy(
    {
      check: "Lead from real transformations",
      usLead: "Learn from SPCs who have led SAFe at Fortune 100 companies.",
      usRest:
        "PI Planning, portfolio flow, and leading change are taught from lived enterprise work — not slides alone.",
      other: "Some providers teach the framework without the leadership context of a real transformation.",
    },
    {
      check: "AI-empowered Lean-Agile leadership",
      usLead: "See how AI supports Lean-Agile leaders without replacing judgment.",
      usRest:
        "Use AI to prepare for PI Planning, explore portfolio flow, and coach change — with responsible Lean-Agile guardrails.",
      other: "Many Leading SAFe classes stop at the standard curriculum and never address AI in leadership work.",
    },
    {
      check: "Lead the change, not just the class",
      usLead: "Leave ready to run PI Planning and connect strategy to the ART.",
      usRest:
        "You practice the mindset, flow, and portfolio conversations you will actually have as a SAFe Agilist.",
      other: "Certification-focused training can optimize for exam recall instead of leading the work.",
    }
  ),
  outcomes: [
    "Thrive in disruption and build a Lean-Agile organization",
    "Apply the Lean-Agile mindset, SAFe Core Values, and SAFe principles",
    "Establish team and technical agility across Agile Release Trains",
    "Participate in PI Planning and explore Lean Portfolio Management",
    "Lead the change — including responsible use of AI as a leader",
  ],
  curriculum: daysFromDomains(
    [
      {
        title: "Adapting and Thriving with SAFe",
        weight: "7-9%",
        topics: [
          "Thrive in the age of disruption",
          "Build a Lean-Agile organization",
        ],
      },
      {
        title: "Building a Foundation with Mindset, Values and Principles",
        weight: "18-21%",
        topics: [
          "Lean-Agile mindset and SAFe Core Values",
          "Apply SAFe Lean-Agile principles",
          "Empower agility with AI",
        ],
      },
      {
        title: "Establishing Team and Technical Agility",
        weight: "7-9%",
        topics: [
          "Cross-functional Agile Teams",
          "Organize around flow with ARTs",
          "Built-In Quality",
          "Continuous Delivery Pipeline with DevOps",
        ],
      },
      {
        title: "Product Development Flow",
        weight: "25-28%",
        topics: [
          "Customer-centricity and Design Thinking",
          "Prioritize the ART Backlog",
          "Participate in PI Planning",
          "Execute the PI",
        ],
      },
      {
        title: "Exploring Lean Portfolio Management",
        weight: "25-28%",
        topics: [
          "Define a SAFe Portfolio",
          "Connect portfolio to strategy",
          "Maintain Portfolio Vision",
          "Realize vision through Epics",
          "Establish Portfolio flow",
          "Apply AI tools to LPM",
        ],
      },
      {
        title: "Leading the Change",
        weight: "7-9%",
        topics: [
          "Lead by example",
          "Lead the change",
          "Empower leaders with AI",
        ],
      },
    ],
    ["Mindset and agility", "Flow, portfolio, and leading change"]
  ),
  examNote:
    "Exam: 90 minutes, 80% to pass. Annual renewal requires 12 CEUs. Your first two attempts are included.",
  examGuidelinesHref: "https://scaledagile.com/certification/leading-safe/",
  reviews: [
    {
      name: "Christopher Lee",
      role: "SAFe Agilist",
      review:
        "The Leading SAFe course was exceptional! The comprehensive coverage of SAFe principles and practices gave me the foundation I needed. I passed the SAFe Agilist exam on my first attempt!",
    },
    {
      name: "Michelle Chang",
      role: "Agile Transformation Lead",
      review:
        "Outstanding training! The Leading SAFe course exceeded my expectations. The real-world examples of enterprise Agile transformations and case studies made complex concepts easy to understand.",
    },
    {
      name: "Thomas Wright",
      role: "Program Manager",
      review:
        "As someone new to SAFe, this Leading SAFe course provided a solid foundation. The instructors were patient and the coverage of Agile Release Trains and value streams was excellent.",
    },
    {
      name: "Patricia Moore",
      role: "Enterprise Agile Coach",
      review:
        "Excellent course structure! The Leading SAFe training content is well-organized and the instructors bring years of practical experience. I've already applied SAFe principles in my organization.",
    },
    {
      name: "Benjamin Harris",
      role: "Release Train Engineer",
      review:
        "This Leading SAFe course helped me understand the bigger picture of SAFe implementation. The interactive sessions on PI Planning and Agile Release Trains were particularly valuable.",
    },
    {
      name: "Samantha Clark",
      role: "Scrum Master",
      review:
        "The Leading SAFe certification has opened new career opportunities for me. The training materials on SAFe framework and Lean-Agile principles are comprehensive. Exam prep was thorough.",
    },
    {
      name: "Jonathan Lewis",
      role: "IT Director",
      review:
        "I appreciated the focus on practical SAFe application. The instructors shared real-world challenges in enterprise Agile transformations. The Leading SAFe course exceeded my expectations.",
    },
    {
      name: "Nicole Walker",
      role: "VP of Engineering",
      review:
        "Excellent investment in professional development! The Leading SAFe framework concepts are clearly explained with relevant examples. I feel confident leading enterprise Agile transformations now.",
    },
  ],
  certificateSrc: "/SA Certificate.jpeg",
  certificateTitle: "SAFe® Agilist Certificate",
  practiceTestTitle: "Leading SAFe Practice Test | SAFe Agilist Mock",
  practiceQuestions: "45 Questions",
  practiceDuration: "1 hours and 30 minutes",
  faqs: faqsFor({
    shortName: "Leading SAFe",
    datesTitle: "Upcoming Leading SAFe dates",
    certName: "SAFe 6.0 Agilist (SA)",
    exam: [
      {
        q: "What is the format of the SAFe Agilist exam?",
        a: "The current SAFe Agilist exam is 90 minutes. Scaled Agile requires 80% to pass. See Scaled Agile exam guidelines for the current question count and format.",
      },
      examIncluded(30),
      {
        q: "What is the passing score for the SAFe Agilist exam?",
        a: "Scaled Agile requires 80% to pass. The exam is 90 minutes. See the exam guidelines on this page under Course curriculum.",
      },
      {
        q: "Can I take the exam online?",
        a: "Yes, the exam can be taken online from anywhere. You'll receive instructions on how to access the exam portal after completing the course.",
      },
      {
        q: "What happens if I fail the exam?",
        a: "Your first two attempts are included. Contact Agile36 for exam prep support and guidance on next steps. Attempts must be completed within 30 days of the course.",
      },
      {
        q: "How do I renew my SAFe Agilist certification?",
        a: "The SAFe Agilist certification is valid for one year. Annual renewal requires 12 Continuing Education Units (CEUs). Confirm current renewal steps on scaledagile.com when you certify.",
      },
    ],
    generic: [
      {
        q: "What is Leading SAFe certification?",
        a: "Leading SAFe is a comprehensive course that provides the knowledge and skills needed to lead a Lean-Agile enterprise using the Scaled Agile Framework (SAFe). It prepares you for the SAFe Agilist (SA) certification exam.",
      },
      {
        q: "Is this course updated for SAFe 6.0?",
        a: "Yes — this training reflects the current SAFe 6.0 framework release.",
      },
      {
        q: "Who should take this course?",
        a: "This course is ideal for executives, leaders, Agile coaches, program managers, product managers, and anyone interested in leading enterprise Agile transformations.",
      },
      {
        q: "What are the prerequisites for this course?",
        a: "There are no formal prerequisites. However, having a basic understanding of Agile principles and experience in software development or IT projects is recommended.",
      },
      {
        q: "How long is the course?",
        a: "The Leading SAFe course is a 2-day intensive training program, totaling 16 hours of instruction.",
      },
      {
        q: "What materials are included?",
        a: "Course materials include comprehensive study guides, practice exams, access to the SAFe Community Platform for one year, and all resources needed to prepare for the certification exam. Your first two exam attempts are included.",
      },
      {
        q: "How do I maintain my certification?",
        a: "The SAFe Agilist certification is valid for one year. Annual renewal requires 12 Continuing Education Units (CEUs).",
      },
    ],
  }),
};

const scrumMaster: CatalogLandingContent = {
  slug: "scrum-master",
  crumb: "SAFe SSM",
  title: "AI-Empowered SAFe® 6.0 Scrum Master (SSM) Certification Training",
  lede:
    "A two-day live online class for $515, with two exam attempts included.\n\nLearn the tactical and operational work of implementing SAFe® in our AI-Empowered SAFe® Scrum Master certification course. This expert-led program gives you the tools to facilitate an Agile Release Train and show up as a high-performing team member in a SAFe enterprise. Class is built around activities, real-world role-play, practical examples, and Q&A.",
  badgeSrc: "/SSM.jpeg",
  badgeAlt: "SAFe Scrum Master badge",
  cardTitle: "SAFe® Scrum Master Certification",
  durationLabel: DURATION_2,
  includesLine: INCLUDES_16,
  attemptsLine: "Two exam attempts are included.",
  highlights: [
    "Attend 16 hours of live SAFe Scrum Master training and earn 16 PDUs and SEUs",
    "Sit the official exam with your first two attempts included",
    "Get a year of SAFe Studio and Community access with courseware included",
  ],
  brochureHref: COURSE_BROCHURE_HREF["scrum-master"],
  assessmentLabel: "Free SSM Assessment",
  assessmentHref: "/test/scrum-master",
  examName: "SAFe Scrum Master Practice Test",
  datesTitle: "Upcoming SSM dates",
  scheduleCourseName: "AI-Empowered SAFe Scrum Master",
  whyRows: featuredWhy(
    {
      check: "Facilitation that works on an ART",
      usLead: "Learn from Scrum Masters who have coached teams inside real Agile Release Trains.",
      usRest:
        "PI Planning, iteration execution, and finishing the PI are taught as job skills — not ceremony scripts.",
      other: "Team-level Scrum training often skips how the Scrum Master actually supports the ART.",
    },
    {
      check: "AI-augmented Scrum Master work",
      usLead: "Use AI to prepare ceremonies, coaching prompts, and improvement work.",
      usRest:
        "Day 2 includes how to augment the Scrum Master role with AI — including risks and responsible use.",
      other: "Standard SSM classes typically stay inside the published curriculum and skip AI.",
    },
    {
      check: "The role on a train, not just a team",
      usLead: "You practice the Scrum Master job in a SAFe enterprise.",
      usRest:
        "Impediments, flow, and PI events are connected to how teams actually deliver on an ART.",
      other: "Some classes teach Scrum vocabulary without teaching SAFe-scale facilitation.",
    }
  ),
  outcomes: [
    "Facilitate team events and ceremonies effectively",
    "Coach Agile teams and support continuous improvement",
    "Support Program Increment (PI) Planning",
    "Remove impediments and foster team collaboration",
    "Apply SAFe principles in a team and ART context",
    "Augment Scrum Master work with responsible AI use",
  ],
  curriculum: daysFromDomains(
    [
      {
        title: "Introducing Scrum in SAFe",
        topics: [
          "Scrum in a SAFe enterprise",
          "Agile Teams and the Agile Release Train",
          "Scrum events in SAFe",
          "Where the Scrum Master / Team Coach fits",
        ],
      },
      {
        title: "Characterizing the role of the Scrum Master",
        topics: [
          "Servant leadership and the Team Coach stance",
          "Coaching the Agile Team",
          "Facilitating team events",
          "Supporting Built-In Quality and flow",
        ],
      },
      {
        title: "Participating in PI Planning",
        topics: [
          "PI Planning purpose and agenda",
          "Scrum Master responsibilities during PI Planning",
          "Managing risks and dependencies",
          "PI Objectives and the confidence vote",
        ],
      },
      {
        title: "Facilitating the Iteration Execution",
        topics: [
          "Planning the Iteration",
          "Tracking iteration progress and flow",
          "Facilitating daily events, review, and retrospective",
          "Removing impediments during the iteration",
        ],
      },
      {
        title: "Finishing the PI",
        topics: [
          "System Demo",
          "Inspect and Adapt",
          "Innovation and Planning",
          "Relentless improvement into the next PI",
        ],
      },
      {
        title: "Augmenting the Scrum Master Role with AI",
        topics: [
          "AI basics for Scrum Masters",
          "Prompting for facilitation and coaching",
          "Risks and responsible AI use",
          "Augmenting Scrum Master work with AI",
        ],
      },
    ],
    [
      "The Scrum Master role and PI Planning",
      "Iteration execution, finishing the PI, and AI",
    ]
  ),
  examNote:
    "Multiple choice, single select, web-based, closed book. 90 minutes, 45 questions. Scaled Agile lists 80% as the passing score. The timer is visible, the exam submits when time ends, and unanswered questions are marked incorrect. Two attempts are included within 60 days of course completion for courses taken after April 14, 2026. After that, the August 11, 2026 exam details list a $50 unproctored retake. The first retake is available immediately after the second failed attempt, the next after 10 days, and further retakes after 30 days.",
  examGuidelinesHref: "https://scaledagile.com/certification/scrum-master/",
  reviews: [
    {
      name: "Brian Mitchell",
      role: "Scrum Master",
      review:
        "The SAFe Scrum Master course transformed how I facilitate teams. The PI planning and iteration execution modules were game-changers. I passed the SSM exam on my first attempt!",
    },
    {
      name: "Catherine Wong",
      role: "Agile Coach",
      review:
        "Outstanding training! The focus on team facilitation and coaching gave me practical tools I use daily. The instructors' real-world examples made complex SAFe concepts clear.",
    },
    {
      name: "Derek Thompson",
      role: "Team Lead",
      review:
        "As a Team Lead transitioning to Scrum Master, this course provided exactly what I needed. The facilitation techniques and impediment removal lessons were particularly valuable. Highly recommend!",
    },
    {
      name: "Elena Rodriguez",
      role: "Senior Scrum Master",
      review:
        "The SAFe SSM certification has elevated my facilitation skills significantly. The Agile Release Train support module helped me better serve my teams. Worth every penny!",
    },
    {
      name: "Franklin Lee",
      role: "Agile Facilitator",
      review:
        "Excellent course structure! The two-day format was intensive but well-paced. I've already applied the team coaching and facilitation frameworks in my organization with great results.",
    },
    {
      name: "Gabriela Silva",
      role: "Scrum Master",
      review:
        "The SAFe SSM training exceeded expectations. The case studies on PI planning and team ceremonies were incredibly practical. The exam preparation was thorough and effective.",
    },
    {
      name: "Henry Chen",
      role: "Agile Team Coach",
      review:
        "This course helped me bridge the gap between Scrum and SAFe. The servant leadership and team facilitation principles are now core to my coaching approach.",
    },
    {
      name: "Isabella Martinez",
      role: "Lead Scrum Master",
      review:
        "Outstanding investment in professional development! The SAFe Scrum Master framework concepts are clearly explained with relevant examples. I feel confident facilitating Agile Release Trains now.",
    },
  ],
  certificateSrc: "/SSM_Certification.jpeg",
  certificateTitle: "SAFe® Scrum Master Certificate",
  practiceTestTitle: "SAFe Scrum Master Practice Test",
  practiceQuestions: "45 Questions",
  practiceDuration: "1 hours and 30 minutes",
  faqs: faqsFor({
    shortName: "SAFe Scrum Master",
    datesTitle: "Upcoming SSM dates",
    certName: "SAFe Scrum Master (SSM)",
    exam: [
      {
        q: "How is the SAFe Scrum Master different from a regular Scrum Master?",
        a: "The SAFe Scrum Master operates at enterprise scale — supporting not just one team but an entire Agile Release Train (ART). You'll learn PI Planning, program-level ceremonies, and how to coordinate across multiple teams, which goes well beyond traditional Scrum.",
      },
      examIncluded(60),
      {
        q: "What is the passing score for the SAFe Scrum Master exam?",
        a: "Scaled Agile lists 80% as the passing score on the SAFe Scrum Master certification page. The exam is 90 minutes and 45 questions.",
      },
      {
        q: "Can I take the SAFe SSM exam online?",
        a: "Yes. The exam is delivered online through the SAFe Community Platform and can be taken from anywhere within 60 days of course completion.",
      },
      {
        q: "How long does SAFe Scrum Master certification last?",
        a: "The SSM certification page says a minimum of 24 CEUs within the two-year certification cycle, which it says amounts to 12 CEUs annually. The August 14, 2026 renewal article lists SSM with the foundational certifications that require 12 CEUs and does not say per year in that sentence.",
      },
      {
        q: "Does Agile36 offer corporate/team training for SAFe Scrum Master?",
        a: "Yes. Agile36 specializes in enterprise and Fortune 100 training. Contact us for private group pricing and custom scheduling.",
      },
    ],
    generic: [
      {
        q: "What happens if I fail the exam?",
        a: "Your first two attempts are included and must be completed within 60 days of the course. If you do not pass those, Scaled Agile’s August 11, 2026 exam details list a $50 retake. The first retake is available immediately after the second failed attempt, the next after 10 days, and further retakes after 30 days.",
      },
      {
        q: "Is there a refund policy?",
        a: "Full refunds are available for cancellations submitted thirty (30) or more days before your original scheduled start date. Cancellations received within thirty (30) days of your original scheduled class start date are not eligible for a refund. Registrations purchased using promotional codes, coupon codes, or any discounted pricing are non-refundable at all times. Classes rescheduled due to customer conflicts are not eligible for refunds. Participants who do not attend a scheduled session and do not provide advance notice forfeit all fees paid. For questions, email d.stevenson@agile36.com.",
      },
      {
        q: "Can I reschedule?",
        a: "Yes. You can move to another session at no additional cost when the request is submitted at least twenty-four (24) hours before the original class start time. Email d.stevenson@agile36.com.",
      },
      {
        q: "What is SAFe Scrum Master certification?",
        a: "SAFe Scrum Master (SSM) is a 2-day certification teaching Scrum Masters to facilitate Agile teams within the Scaled Agile Framework. You learn to support teams on Agile Release Trains, participate in PI Planning, remove impediments at scale, and coach teams in SAFe practices.",
      },
      {
        q: "Who should take this course?",
        a: "This course is ideal for current Scrum Masters looking to operate in a SAFe enterprise, team leads transitioning to Agile, project managers moving into Agile facilitation, and anyone on an Agile Release Train (ART).",
      },
      {
        q: "What are the prerequisites for this course?",
        a: "There are no formal prerequisites. Basic understanding of Scrum or Agile principles and familiarity with iteration-based delivery are recommended but not required.",
      },
      {
        q: "How long is the course?",
        a: "The SAFe Scrum Master course is a 2-day intensive training program, totaling 16 hours of instruction.",
      },
      {
        q: "What materials are included?",
        a: "Course materials include comprehensive study guides, practice exams, access to the SAFe Community Platform for one year, and all resources needed to prepare for the certification exam. Your first two exam attempts are included.",
      },
      {
        q: "Is this course available online?",
        a: "Yes, we offer both live virtual training (online) and in-person classroom training options. You can choose the format that works best for you.",
      },
      {
        q: "How do I maintain my certification?",
        a: "The SAFe Scrum Master certification is valid for one year. Confirm current CEU and renewal steps on scaledagile.com.",
      },
    ],
  }),
};

const lpm: CatalogLandingContent = {
  slug: "lean-portfolio-management",
  crumb: "SAFe LPM",
  title: "AI-Empowered SAFe® 6.0 Lean Portfolio Management (LPM) Certification Training",
  lede:
    "Define, communicate, and align strategy with execution in our SAFe® Lean Portfolio Management training. This interactive two-day course, led by experienced SAFe trainers, gives you practical tools for Lean portfolio operations, investment funding, and Lean governance.\n\nThe SAFe® Lean Portfolio Management (LPM 6.0) certification is the official Scaled Agile credential for this work. Class includes simulations, activities, and Q&A so you get hands-on practice and meet other people building Agile portfolio capability.",
  badgeSrc: "/Lean Portfolio.png",
  badgeAlt: "SAFe Lean Portfolio Management badge",
  cardTitle: "SAFe® LPM Certification",
  durationLabel: DURATION_2,
  includesLine: INCLUDES_16_ONE,
  attemptsLine: "Your first exam attempt is included.",
  highlights: [
    "Attend 16 hours of live SAFe LPM training and earn 16 PDUs and SEUs",
    "Sit the official exam with your first attempt included",
    "Get a year of SAFe Studio and Community access with courseware included",
  ],
  brochureHref: COURSE_BROCHURE_HREF["lean-portfolio-management"],
  assessmentLabel: "Free LPM Assessment",
  assessmentHref: "/test/lean-portfolio-management",
  examName: "SAFe Lean Portfolio Management Practice Test",
  datesTitle: "Upcoming LPM dates",
  scheduleCourseName: "SAFe Lean Portfolio Management",
  whyRows: featuredWhy(
    {
      check: "Portfolio work from real enterprises",
      usLead: "Learn LPM from people who have funded value streams, not just described them.",
      usRest:
        "Strategy, lean budgets, and portfolio operations are taught with the conversations executives actually have.",
      other: "Some LPM classes stay theoretical and never connect budgets to ART-level delivery.",
    },
    {
      check: "Strategy through to flow",
      usLead: "You practice connecting investment funding to portfolio Kanban and epic flow.",
      usRest:
        "Guardrails, lean governance, and adoption planning are part of the two days — not an afterthought.",
      other: "Certification-only courses can skip the operating model you need on Monday.",
    },
    {
      check: "Adoption you can take home",
      usLead: "Leave with a plan for LPM adoption, not only exam vocabulary.",
      usRest:
        "You map strategy, budgets, operations, and governance to how your portfolio actually runs.",
      other: "Framework walkthroughs rarely include a concrete adoption plan.",
    },
    1
  ),
  outcomes: [
    "Align strategy with execution through a SAFe portfolio",
    "Apply lean budgets, guardrails, and investment funding",
    "Establish portfolio flow with Kanban and epic management",
    "Run Agile portfolio operations and lean governance",
    "Design a practical plan for LPM adoption",
  ],
  curriculum: daysFromDomains(
    [
      {
        title: "Aligning Strategy with Execution",
        topics: [
          "The purpose of SAFe Lean Portfolio Management",
          "Strategy and investment funding",
          "Portfolio vision and organizing around value",
          "Realizing vision through epics",
        ],
      },
      {
        title: "Lean Budgeting and Portfolio Flow",
        topics: [
          "Lean budgets and guardrails",
          "Problems of project-cost accounting",
          "Establishing investment funding",
          "Managing portfolio flow",
        ],
      },
      {
        title: "Running Agile Portfolio Operations",
        topics: [
          "Agile portfolio operations",
          "Connecting the portfolio to ARTs and value streams",
          "Supporting coordinated execution",
        ],
      },
      {
        title: "Designing a Plan for LPM Adoption",
        topics: [
          "Lean governance",
          "Measuring portfolio outcomes",
          "Designing a plan for LPM adoption",
        ],
      },
    ],
    ["Strategy and lean budgets", "Portfolio operations and adoption"]
  ),
  examNote:
    "Checked 2026-09-30. Multiple choice, single select, web-based, closed book, 45 questions. The timer is visible, the exam submits when time ends, and unanswered questions are marked incorrect. The certification page does not state the length or the pass mark, so this page does not state them. Your first attempt is included and must be taken within 60 days of course completion. Additional attempts can be purchased from Scaled Agile. The April 7, 2026 study guide lists a $50 retake fee. The first retake is available immediately after a failed attempt, the next after 10 days, and the next after 30 days.",
  examGuidelinesHref:
    "https://scaledagile.com/certification/lean-portfolio-management/",
  reviews: [
    {
      name: "Victoria Chen",
      role: "Portfolio Director",
      review:
        "The SAFe Lean Portfolio Management course was exceptional! The portfolio strategy and investment funding modules gave me the tools I needed to optimize our portfolio. Passed the LPM exam on my first attempt!",
    },
    {
      name: "Nathaniel Brown",
      role: "Enterprise Portfolio Manager",
      review:
        "Outstanding training! The lean governance and portfolio flow management lessons were incredibly practical. The real-world case studies on portfolio operations made complex concepts clear.",
    },
    {
      name: "Olivia Martinez",
      role: "Portfolio Manager",
      review:
        "As someone new to portfolio management in SAFe, this course provided a solid foundation. The instructors were patient and the portfolio planning exercises were invaluable. Highly recommend!",
    },
    {
      name: "Ethan Davis",
      role: "VP of Portfolio",
      review:
        "Excellent course structure! The focus on lean budgets, portfolio Kanban, and epic management transformed how I approach portfolio strategy. I've already applied these concepts with great results.",
    },
    {
      name: "Grace Kim",
      role: "Portfolio Strategy Lead",
      review:
        "This LPM course helped me understand the bigger picture of portfolio management in SAFe. The interactive sessions on investment funding and portfolio flow were particularly valuable. Worth every penny!",
    },
    {
      name: "Lucas Anderson",
      role: "Enterprise Architect",
      review:
        "The SAFe Lean Portfolio Management certification has opened new career opportunities. The training materials on portfolio governance and lean-agile budgeting are comprehensive. Exam prep was thorough.",
    },
    {
      name: "Zoe Thompson",
      role: "Portfolio Operations Manager",
      review:
        "I appreciated the focus on practical portfolio management application. The instructors shared real-world challenges in portfolio optimization. The course exceeded my expectations in every way.",
    },
    {
      name: "Jordan White",
      role: "Chief Portfolio Officer",
      review:
        "Excellent investment in professional development! The SAFe Lean Portfolio Management framework concepts are clearly explained with relevant examples. I feel confident leading portfolio transformations now.",
    },
  ],
  certificateSrc: "/LPM_Cert.jpg",
  certificateTitle: "SAFe® Lean Portfolio Management Certificate",
  practiceTestTitle: "SAFe Lean Portfolio Management Practice Test",
  practiceQuestions: "45 Questions",
  practiceDuration: "1 hours and 30 minutes",
  faqs: faqsFor({
    shortName: "SAFe Lean Portfolio Management",
    datesTitle: "Upcoming LPM dates",
    certName: "SAFe Lean Portfolio Management (LPM)",
    exam: [
      {
        q: "What is the format of the SAFe Lean Portfolio Management exam?",
        a: "The certification page describes a timed, multiple-choice, 45-question exam. It does not state the length or the pass mark, so this page does not state them.",
      },
      examIncluded(60, 1),
      {
        q: "What is the passing score for the SAFe LPM exam?",
        a: "The LPM certification page does not state a pass mark. This page does not fill one in.",
      },
      {
        q: "Can I take the exam online?",
        a: "Yes, the exam can be taken online from anywhere. You'll receive instructions on how to access the exam portal after completing the course.",
      },
      {
        q: "What happens if I fail the exam?",
        a: "Your first exam attempt is included and must be taken within 60 days of course completion. Additional attempts can be purchased from Scaled Agile. The April 7, 2026 study guide lists a $50 retake fee. The first retake is available immediately after a failed attempt, the next after 10 days, and the next after 30 days.",
      },
      {
        q: "How do I renew my SAFe LPM certification?",
        a: "The August 14, 2026 renewal article lists LPM among advanced certifications that require 24 CEUs and does not say per year. The LPM certification page says the certification is renewed yearly and does not state a CEU number.",
      },
    ],
    generic: [
      {
        q: "What is SAFe Lean Portfolio Management certification?",
        a: "SAFe Lean Portfolio Management is a comprehensive course that provides the knowledge and skills needed to effectively manage portfolios, align strategy with execution, and optimize value delivery in a SAFe environment. It prepares you for the SAFe Lean Portfolio Management (LPM) certification exam.",
      },
      {
        q: "Who should take this course?",
        a: "This course is ideal for Portfolio Managers, Portfolio Directors, Executives, Enterprise Architects, Program Managers, and anyone interested in strategic portfolio management in a SAFe environment.",
      },
      {
        q: "What are the prerequisites for this course?",
        a: "There are no formal prerequisites. However, having a basic understanding of Agile principles and experience in product management or software development is recommended.",
      },
      {
        q: "How long is the course?",
        a: "The SAFe Lean Portfolio Management course is a 2-day intensive training program, totaling 16 hours of instruction.",
      },
      {
        q: "What materials are included?",
        a: "Course materials include comprehensive study guides, practice exams, access to the SAFe Community Platform for one year, and all resources needed to prepare for the certification exam. Your first exam attempt is included.",
      },
      {
        q: "Is this course available online?",
        a: "Yes, we offer both live virtual training (online) and in-person classroom training options. You can choose the format that works best for you.",
      },
      {
        q: "How do I maintain my certification?",
        a: "The SAFe Lean Portfolio Management certification is valid for one year. You can renew it by earning continuing education credits or by taking advanced SAFe courses.",
      },
    ],
  }),
};

const apm: CatalogLandingContent = {
  slug: "agile-product-management",
  crumb: "SAFe APM",
  title: "AI-Empowered SAFe® 6.0 Agile Product Management (APM) Certification Training",
  lede:
    "Learn to run design thinking and customer-centric product work at enterprise scale — and use AI where it actually helps discovery, strategy, and delivery. This 3-day, expert-led AI-Empowered SAFe® Agile Product Management course trains you to build products that are desirable, feasible, and sustainable.\n\nCompleting the class makes you eligible for the official SAFe® Agile Product Manager (APM) 6.0 certification from Scaled Agile. You practice through activities, role-play, real case studies, and Q&A alongside product leaders from around the world.",
  badgeSrc: "/AgileProductManagment.png",
  badgeAlt: "SAFe Agile Product Management badge",
  cardTitle: "SAFe® APM Certification",
  durationLabel: DURATION_3,
  includesLine: INCLUDES_24_ONE,
  attemptsLine: "Your first exam attempt is included.",
  highlights: [
    "Attend 24 hours of live SAFe APM training and earn 24 PDUs and SEUs",
    "Sit the official exam with your first attempt included",
    "Get a year of SAFe Studio and Community access with courseware included",
  ],
  brochureHref: COURSE_BROCHURE_HREF["agile-product-management"],
  assessmentLabel: "Free APM Assessment",
  assessmentHref: "/test/agile-product-management",
  examName: "SAFe Agile Product Management Practice Test",
  datesTitle: "Upcoming APM dates",
  scheduleCourseName: "SAFe Agile Product Management",
  whyRows: featuredWhy(
    {
      check: "Product craft at enterprise scale",
      usLead: "Learn APM from people who have run continuous exploration in real portfolios.",
      usRest:
        "Design thinking, segmentation, vision, and roadmaps are taught as product work — not a SAFe glossary.",
      other: "Some APM classes stay on framework labels without teaching how product managers actually decide.",
    },
    {
      check: "Empathy through to delivery",
      usLead: "Three days is enough depth to connect discovery, strategy, and value delivery.",
      usRest:
        "You practice empathy-driven design, then take it through vision, roadmaps, and the value stream.",
      other: "Shorter overviews rarely give time for both design thinking and delivery.",
    },
    {
      check: "Innovation in the value stream",
      usLead: "Leave able to create space for innovation without stalling delivery.",
      usRest:
        "Day 3 covers value delivery, innovation in the value stream, and exam prep with one attempt included.",
      other: "Exam-only courses can skip the innovation and delivery practices product leaders need.",
    },
    1
  ),
  outcomes: [
    "Clarify the Product Manager role in the Lean enterprise",
    "Run continuous exploration of markets and users",
    "Apply empathy-driven design and market segmentation",
    "Build product strategy, vision, and roadmaps",
    "Deliver value and create innovation in the value stream",
  ],
  curriculum: [
    {
      day: "Day 1",
      focus: "Product Manager role, continuous exploration, market segmentation",
      modules: [
        {
          title: "Product Manager Role in the Lean Enterprise",
          topics: [
            "Product Manager's role and responsibilities",
            "Product Management stakeholders and collaborators",
            "Design Thinking",
          ],
        },
        {
          title: "Continuous Exploration of Markets and Users",
          topics: [
            "Continuous exploration practices",
            "Customer and market research",
            "Hypothesis-driven discovery",
          ],
        },
        {
          title: "Market Segmentation Strategies",
          topics: [
            "Segmenting markets and users",
            "Choosing where to play",
            "Connecting segments to the backlog",
          ],
        },
      ],
    },
    {
      day: "Day 2",
      focus: "Empathy-driven design, strategy and vision, roadmaps",
      modules: [
        {
          title: "Empathy-driven Design",
          topics: [
            "Empathy and Lean UX",
            "Personas and journey insights",
            "Turning insights into product choices",
          ],
        },
        {
          title: "Product Strategy and Vision",
          topics: [
            "Product strategy in a SAFe enterprise",
            "Solution vision",
            "Aligning stakeholders on where you are going",
          ],
        },
        {
          title: "Roadmap Creation to Build Solutions",
          topics: [
            "Forecasting with roadmaps",
            "Features and milestones",
            "Connecting the roadmap to ART delivery",
          ],
        },
      ],
    },
    {
      day: "Day 3",
      focus: "Value delivery, innovation in the value stream, exam prep",
      modules: [
        {
          title: "Value Delivery",
          topics: [
            "Delivering value through the ART",
            "Prioritization and flow",
            "Measuring outcomes",
          ],
        },
        {
          title: "Innovation Creation in the Value Stream",
          topics: [
            "Creating space for innovation",
            "Innovation in the value stream",
            "Sustaining exploration alongside delivery",
          ],
        },
        {
          title: "Exam preparation",
          topics: [
            "Review of APM practices",
            "Practice exam and Q&A",
            "Your first exam attempt is included",
          ],
        },
      ],
    },
  ],
  examNote: `${GUIDELINE_SCORE} Your first exam attempt is included.`,
  examGuidelinesHref:
    "https://scaledagile.com/certification/agile-product-management/",
  reviews: [
    {
      name: "Amanda Foster",
      role: "Senior Product Manager",
      review:
        "The SAFe Agile Product Management course transformed how I approach product strategy. The design thinking and continuous exploration modules were game-changers. I passed the APM exam on my first attempt!",
    },
    {
      name: "Kevin Patel",
      role: "Product Director",
      review:
        "Outstanding training! The focus on empathy-driven design and market segmentation strategies gave me practical tools I use daily. The instructors' real-world examples made complex concepts clear.",
    },
    {
      name: "Rachel Green",
      role: "Product Owner",
      review:
        "As a Product Owner transitioning to Product Manager, this course provided exactly what I needed. The roadmap creation and value delivery lessons were particularly valuable. Highly recommend!",
    },
    {
      name: "Marcus Johnson",
      role: "VP of Product",
      review:
        "The SAFe APM certification has elevated my product management skills significantly. The innovation creation in value streams module helped me drive better outcomes. Worth every penny!",
    },
    {
      name: "Sophie Chen",
      role: "Product Strategy Lead",
      review:
        "Excellent course structure! The three-day format allowed deep dives into each topic. I've already applied the product vision and strategy frameworks in my organization with great results.",
    },
    {
      name: "Daniel Torres",
      role: "Agile Product Manager",
      review:
        "The SAFe APM training exceeded expectations. The case studies on continuous exploration and lean UX principles were incredibly practical. The exam preparation was thorough and effective.",
    },
    {
      name: "Nina Williams",
      role: "Product Marketing Manager",
      review:
        "This course helped me bridge the gap between product strategy and execution. The empathy-driven design and market segmentation strategies are now core to my product planning process.",
    },
    {
      name: "Alex Rivera",
      role: "Head of Product",
      review:
        "Outstanding investment in professional development! The SAFe Agile Product Management framework concepts are clearly explained with relevant examples. I feel confident leading product innovation now.",
    },
  ],
  certificateSrc: "/APM_cert.jpg",
  certificateTitle: "SAFe® Agile Product Management Certificate",
  practiceTestTitle: "SAFe Agile Product Management Practice Test",
  faqs: faqsFor({
    shortName: "SAFe Agile Product Management",
    datesTitle: "Upcoming APM dates",
    certName: "SAFe Agile Product Management (APM)",
    exam: [
      {
        q: "What is the format of the SAFe Agile Product Management exam?",
        a: `${GUIDELINE_SCORE} You'll receive access instructions after completing the course.`,
      },
      examIncluded(30, 1),
      {
        q: "What is the passing score for the SAFe APM exam?",
        a: GUIDELINE_SCORE,
      },
      {
        q: "Can I take the exam online?",
        a: "Yes, the exam can be taken online from anywhere. You'll receive instructions on how to access the exam portal after completing the course.",
      },
      failExamFaq(1),
      {
        q: "How do I renew my APM certification?",
        a: "The SAFe Agile Product Management (APM) certification is valid for one year. Confirm current continuing-education and renewal steps on scaledagile.com.",
      },
    ],
    generic: [
      {
        q: "What is SAFe Agile Product Management certification?",
        a: "SAFe Agile Product Management is a comprehensive course that provides the knowledge and skills needed to effectively manage products, drive continuous exploration, and optimize value delivery in a SAFe environment. It prepares you for the SAFe Agile Product Management (APM) certification exam.",
      },
      {
        q: "Who should take this course?",
        a: "This course is ideal for Product Managers, Product Directors, Executives, Enterprise Architects, Program Managers, and anyone interested in strategic product management in a SAFe environment.",
      },
      {
        q: "What are the prerequisites for this course?",
        a: "There are no formal prerequisites. However, having a basic understanding of Agile principles and experience in product management or software development is recommended.",
      },
      {
        q: "How long is the course?",
        a: "The SAFe Agile Product Management course is a 3-day intensive training program, totaling 24 hours of instruction.",
      },
      {
        q: "What materials are included?",
        a: "Course materials include comprehensive study guides, practice exams, access to the SAFe Community Platform for one year, and all resources needed to prepare for the certification exam. Your first exam attempt is included.",
      },
      {
        q: "Is this course available online?",
        a: "Yes, we offer both live virtual training (online) and in-person classroom training options. You can choose the format that works best for you.",
      },
      {
        q: "How do I maintain my certification?",
        a: "The SAFe Agile Product Management certification is valid for one year. You can renew it by earning continuing education credits or by taking advanced SAFe courses.",
      },
    ],
  }),
};

const architects: CatalogLandingContent = {
  slug: "safe-for-architects",
  crumb: "SAFe ARCH",
  title: "SAFe® 6.0 for Architects (ARCH) Certification Training",
  lede:
    "Align Agile architecture with business value in our SAFe® for Architects certification course. This expert-led, three-day class gives you the tools to design scalable architecture that supports Agile Release Trains and keeps delivery moving.\n\nYou leave eligible for the official SAFe® Architect certification from Scaled Agile. Class is hands-on — case studies, role-play, and practical work — with architects, consultants, and Agile leaders from around the world.",
  badgeSrc: "/ARCH.png",
  badgeAlt: "SAFe for Architects badge",
  cardTitle: "SAFe® for Architects Certification",
  durationLabel: DURATION_3,
  includesLine: INCLUDES_24,
  highlights: [
    "Attend 24 hours of live SAFe for Architects training and earn 24 PDUs and SEUs",
    "Sit the official exam with your first two attempts included",
    "Get a year of SAFe Studio and Community access with courseware included",
  ],
  brochureHref: COURSE_BROCHURE_HREF["safe-for-architects"],
  datesTitle: "Upcoming ARCH dates",
  scheduleCourseName: "SAFe for Architects",
  whyRows: featuredWhy(
    {
      check: "Architecture that shows up in PI Planning",
      usLead: "Learn how architects actually contribute runway, Solution Intent, and enablers.",
      usRest:
        "The course connects Agile architecture to the ART events you will facilitate or join.",
      other: "Some architecture classes stay on patterns and never reach PI Planning.",
    },
    {
      check: "Business value, not architecture theater",
      usLead: "Practice aligning architecture with Strategic Themes and value streams.",
      usRest:
        "Enabler epics, NFRs, and roadmaps are taught as delivery work, not a separate architecture track.",
      other: "Framework overviews can leave architects without a backlog they can use.",
    },
    {
      check: "Lead the transformation from the architecture seat",
      usLead: "Three days covers execution, evolving the portfolio, and leading change.",
      usRest:
        "You leave with an action plan for Agile architecture in your organization.",
      other: "Exam-focused courses often skip the leadership work architects do during a transformation.",
    }
  ),
  outcomes: [
    "Practice Agile architecture and the SAFe Architect role",
    "Architect for DevOps, the Continuous Delivery Pipeline, and Release on Demand",
    "Connect architecture to business value, value streams, and Solution Intent",
    "Prepare runway and contribute during PI Planning",
    "Support PI execution and lead architecture through a Lean-Agile transformation",
  ],
  curriculum: [
    {
      day: "Day 1",
      focus: "Agile architecture, DevOps and release on demand",
      modules: [
        {
          title: "Agile Architecture and SAFe",
          topics: [
            "Attributes of Agile Architecture",
            "The SAFe Architect role and responsibilities",
            "Collaboration with other enterprise roles",
            "Architecting with SAFe Principles",
          ],
        },
        {
          title: "DevOps and Release on Demand",
          topics: [
            "DevOps culture and the Continuous Delivery Pipeline",
            "Architect for continuous exploration, integration, and deployment",
          ],
        },
      ],
    },
    {
      day: "Day 2",
      focus: "Architecture with business value, PI Planning",
      modules: [
        {
          title: "Architecture with Business Value",
          topics: [
            "Strategic Themes, Portfolio Canvas, and Portfolio Vision",
            "Value streams, ARTs, and Solution Trains",
            "Enabler epics, Solution Intent, NFRs, and roadmaps",
          ],
        },
        {
          title: "Preparing for and contributing to PI Planning",
          topics: [
            "Architectural runway for the upcoming PI",
            "Management Review and problem-solving",
          ],
        },
      ],
    },
    {
      day: "Day 3",
      focus: "PI execution, evolving the portfolio, leading the transformation",
      modules: [
        {
          title: "Supporting continuous delivery during PI execution",
          topics: [
            "Iteration Reviews, System Demos, and Solution Demos",
            "Improve through Inspect and Adapt",
          ],
        },
        {
          title: "Evolving the solution portfolio across value streams",
          topics: [
            "Evolving architecture across value streams",
            "Coordinating architecture beyond a single ART",
          ],
        },
        {
          title: "Leading during a Lean-Agile transformation",
          topics: [
            "Lean-Agile leadership attributes for architects",
            "Action plan to support Agile architecture in your organization",
            "Exam preparation — your first two attempts are included",
          ],
        },
      ],
    },
  ],
  examNote: `${GUIDELINE_SCORE} Your first two attempts are included.`,
  examGuidelinesHref: "https://scaledagile.com/certification/safe-architect/",
  reviews: [
    {
      name: "Priya Nair",
      role: "Solution Architect",
      review:
        "This is the course that finally connected architecture to PI Planning. Architectural runway and enabler epics went from theory to a working backlog practice.",
    },
    {
      name: "James Okonkwo",
      role: "Enterprise Architect",
      review:
        "Clear treatment of Solution Intent, NFRs, and how architects actually collaborate with Product Management. I used the action plan the week after class.",
    },
    {
      name: "Elena Vasquez",
      role: "System Architect",
      review:
        "Three days is the right depth. DevOps and Release on Demand for architects was the missing piece for our ART.",
    },
    {
      name: "David Chen",
      role: "Technical Lead",
      review:
        "Instructors kept the conversation practical — how to show up in PI Planning, Management Review, and Inspect and Adapt without becoming a bottleneck.",
    },
  ],
  faqs: faqsFor({
    shortName: "SAFe for Architects",
    datesTitle: "Upcoming ARCH dates",
    certName: "SAFe for Architects (ARCH)",
    exam: [
      {
        q: "What is the format of the SAFe for Architects exam?",
        a: `${GUIDELINE_SCORE} You'll receive access instructions after completing the course.`,
      },
      examIncluded(30),
      {
        q: "What is the passing score for the SAFe ARCH exam?",
        a: GUIDELINE_SCORE,
      },
      {
        q: "Can I take the exam online?",
        a: "Yes. The exam is taken online. You will receive access instructions after completing the course.",
      },
      {
        q: "What happens if I fail the exam?",
        a: "Your first two attempts are included. Contact Agile36 for guidance on next steps. Attempts must be completed within 30 days of the course.",
      },
      {
        q: "How do I renew my ARCH certification?",
        a: "ARCH is valid for one year. Confirm current continuing-education and renewal steps on scaledagile.com.",
      },
    ],
    generic: [
      {
        q: "What is SAFe for Architects certification?",
        a: "SAFe for Architects (ARCH) is a 3-day course that teaches system, solution, and enterprise architects how to practice Agile architecture, plan runway, contribute to Solution Intent, and lead architecture during PI Planning and transformation.",
      },
      {
        q: "Who should take this course?",
        a: "System Architects, Solution Architects, Enterprise Architects, technical leaders, senior engineers, and infrastructure architects working in a SAFe enterprise.",
      },
      {
        q: "What are the prerequisites for this course?",
        a: "There are no formal prerequisites. Architecture experience is recommended. Leading SAFe is helpful.",
      },
      {
        q: "How long is the course?",
        a: "SAFe for Architects is a 3-day live training program, totaling 24 hours of instruction.",
      },
      {
        q: "What materials are included?",
        a: "Course materials include live instruction, official courseware, access to the SAFe Community Platform for one year, and your first two exam attempts.",
      },
      {
        q: "Is this course available online?",
        a: "Yes. We offer live virtual training. Private onsite cohorts can be arranged for teams.",
      },
    ],
  }),
};

const safeForTeams: CatalogLandingContent = {
  slug: "safe-for-teams",
  crumb: "SAFe SP",
  title: "AI-Empowered SAFe® 6.0 for Teams Certification Training",
  lede:
    "Get the team-level skills to sit on an Agile Release Train and do the work well. This expert-led, two-day SAFe® for Teams course trains you to collaborate across teams and use Scrum, Kanban, and XP in a Lean-Agile environment.\n\nYou leave eligible for the official SAFe® Practitioner (SP 6.0) certification from Scaled Agile. Class is interactive — case studies, hands-on activities, simulations, role-play, and Q&A — with Agile practitioners from around the world.",
  badgeSrc: "/SAFe for Teams.png",
  badgeAlt: "SAFe for Teams / Practitioner badge",
  cardTitle: "SAFe® Practitioner Certification",
  durationLabel: DURATION_2,
  includesLine: INCLUDES_16,
  highlights: [
    "Attend 16 hours of live SAFe for Teams training and earn 16 PDUs and SEUs",
    "Sit the official exam with your first two attempts included",
    "Get a year of SAFe Studio and Community access with courseware included",
  ],
  brochureHref: COURSE_BROCHURE_HREF["safe-for-teams"],
  assessmentLabel: "Free SAFe for Teams Assessment",
  assessmentHref: "/test/safe-for-teams",
  examName: "SAFe for Teams Practice Test",
  datesTitle: "Upcoming SAFe for Teams dates",
  scheduleCourseName: "AI-Empowered SAFe for Teams",
  whyRows: featuredWhy(
    {
      check: "Built for people who sit on the ART",
      usLead: "Learn the team-member job: collaborate, plan, deliver, and improve on a train.",
      usRest:
        "Iteration and PI work are practiced the way developers, testers, and analysts actually experience them.",
      other: "Leadership courses explain SAFe without teaching how a team member shows up day to day.",
    },
    {
      check: "Customer connection, not just process",
      usLead: "Connecting to the customer is a first-class part of the two days.",
      usRest:
        "Stories, feedback, and Built-In Quality are taught as how the team delivers value — not extra theory.",
      other: "Some SP classes rush past customer-centricity to get to the exam domains.",
    },
    {
      check: "Plan, deliver, improve",
      usLead: "You leave able to plan an iteration, deliver in a PI, and improve relentlessly.",
      usRest:
        "Class time maps to the exam domains, so you are also preparing to sit the Practitioner exam.",
      other: "Generic Agile team training often skips PI Planning and Inspect and Adapt.",
    }
  ),
  outcomes: [
    "Collaborate effectively with other teams in ARTs",
    "Plan and execute iterations successfully",
    "Participate in Program Increment (PI) planning",
    "Deliver value in a Lean-Agile environment",
    "Apply SAFe principles as a team member",
    "Continuously improve team processes and deliverables",
  ],
  curriculum: daysFromDomains(
    [
      {
        title: "Introducing SAFe",
        weight: "10-12%",
        topics: [
          "SAFe overview and Lean-Agile principles",
          "Core Values and SAFe configurations",
          "Value streams and Agile Release Trains",
        ],
      },
      {
        title: "Forming Agile Teams as an Agile Release Train",
        weight: "15-17%",
        topics: [
          "Cross-functional Agile Teams",
          "Team roles and responsibilities",
          "Built-In Quality",
          "Organizing around value on the ART",
        ],
      },
      {
        title: "Connecting to the Customer",
        weight: "19-21%",
        topics: [
          "Customer-centricity",
          "Design Thinking for teams",
          "Stories, features, and acceptance criteria",
        ],
      },
      {
        title: "Planning the Work",
        weight: "11-14%",
        topics: [
          "Team Backlog",
          "Iteration Planning",
          "Estimating and forecasting",
          "PI Planning as a team member",
        ],
      },
      {
        title: "Delivering Value",
        weight: "17-19%",
        topics: [
          "Iteration execution",
          "Kanban and flow",
          "Built-in quality practices",
          "Demo and review",
        ],
      },
      {
        title: "Getting Feedback",
        weight: "7-9%",
        topics: [
          "Iteration Review",
          "System Demo",
          "Using feedback to adjust the plan",
        ],
      },
      {
        title: "Improving Relentlessly",
        weight: "12-14%",
        topics: [
          "Iteration Retrospective",
          "Inspect and Adapt",
          "Team improvement backlog",
        ],
      },
    ],
    ["Forming the ART and connecting to the customer", "Planning, delivering, and improving"]
  ),
  examNote:
    "Exam: 90 minutes, 76% to pass. Annual renewal requires 12 CEUs. Your first two attempts are included.",
  examGuidelinesHref: "https://scaledagile.com/certification/safe-practitioner/",
  reviews: [
    {
      name: "Brian Mitchell",
      role: "Agile Team Member",
      review:
        "The SAFe for Teams course transformed how I work in Agile Release Trains. The iteration planning and execution modules were game-changers. I passed the SP exam on my first attempt!",
    },
    {
      name: "Catherine Wong",
      role: "Developer",
      review:
        "Outstanding training! The focus on collaboration and iteration execution gave me practical tools I use daily. The instructors' real-world examples made complex SAFe concepts clear.",
    },
    {
      name: "Derek Thompson",
      role: "Business Analyst",
      review:
        "As a Business Analyst working in Agile teams, this course provided exactly what I needed. The PI planning and team collaboration lessons were particularly valuable. Highly recommend!",
    },
    {
      name: "Elena Rodriguez",
      role: "Senior Developer",
      review:
        "The SAFe SP certification has elevated my team collaboration skills significantly. The Agile Release Train participation module helped me better contribute to my teams. Worth every penny!",
    },
    {
      name: "Franklin Lee",
      role: "Tester",
      review:
        "Excellent course structure! The two-day format was intensive but well-paced. I've already applied the iteration planning and execution frameworks in my organization with great results.",
    },
    {
      name: "Gabriela Silva",
      role: "Agile Team Member",
      review:
        "The SAFe for Teams training exceeded expectations. The case studies on PI planning and iteration execution were incredibly practical. The exam preparation was thorough and effective.",
    },
    {
      name: "Henry Chen",
      role: "Product Owner",
      review:
        "This course helped me bridge the gap between traditional product management and SAFe. The team collaboration and iteration principles are now core to my approach.",
    },
    {
      name: "Isabella Martinez",
      role: "Lead Developer",
      review:
        "Outstanding investment in professional development! The SAFe for Teams framework concepts are clearly explained with relevant examples. I feel confident working in Agile Release Trains now.",
    },
  ],
  certificateSrc: "/SAFe Teams_Cert.jpg",
  certificateTitle: "SAFe® Practitioner Certificate",
  practiceTestTitle: "SAFe for Teams Practice Test",
  practiceQuestions: "45 Questions",
  practiceDuration: "1 hours and 30 minutes",
  faqs: faqsFor({
    shortName: "SAFe for Teams",
    datesTitle: "Upcoming SAFe for Teams dates",
    certName: "SAFe Practitioner (SP)",
    exam: [
      {
        q: "What is the format of the SAFe Practitioner exam?",
        a: "The current SAFe Practitioner exam is 90 minutes. Scaled Agile requires 76% to pass. See Scaled Agile exam guidelines for the current question count and format.",
      },
      examIncluded(60),
      {
        q: "What is the passing score for the SAFe Practitioner exam?",
        a: "Scaled Agile requires 76% to pass. The exam is 90 minutes. See the exam guidelines on this page under Course curriculum.",
      },
      {
        q: "Can I take the exam online?",
        a: "Yes, the exam can be taken online from anywhere. You'll receive instructions on how to access the exam portal after completing the course.",
      },
      {
        q: "How do I renew my SAFe Practitioner certification?",
        a: "The SAFe Practitioner (SP) certification is valid for one year. Annual renewal requires 12 Continuing Education Units (CEUs). Confirm current renewal steps on scaledagile.com.",
      },
    ],
    generic: [
      {
        q: "What is SAFe for Teams certification?",
        a: "SAFe for Teams is a comprehensive course that provides the knowledge and skills needed to effectively work as a team member in Agile Release Trains (ARTs), collaborate with other teams, plan and execute iterations, and deliver value in a Lean-Agile environment. It prepares you for the SAFe Practitioner (SP) certification exam.",
      },
      {
        q: "Who should take this course?",
        a: "This course is ideal for Agile Team Members, Developers, Testers, Business Analysts, Product Owners, and anyone working in or planning to work in Agile Release Trains within a SAFe environment.",
      },
      {
        q: "What are the prerequisites for this course?",
        a: "There are no formal prerequisites. However, having a basic understanding of Agile principles and experience in software development or Agile teams is recommended.",
      },
      {
        q: "How long is the course?",
        a: "The SAFe for Teams course is a 2-day intensive training program, totaling 16 hours of instruction.",
      },
      {
        q: "What materials are included?",
        a: "Course materials include comprehensive study guides, practice exams, access to the SAFe Community Platform for one year, and all resources needed to prepare for the certification exam. Your first two exam attempts are included.",
      },
      {
        q: "Is this course available online?",
        a: "Yes, we offer both live virtual training (online) and in-person classroom training options. You can choose the format that works best for you.",
      },
      {
        q: "How do I maintain my certification?",
        a: "The SAFe Practitioner certification is valid for one year. Annual renewal requires 12 Continuing Education Units (CEUs).",
      },
    ],
  }),
};

const devops: CatalogLandingContent = {
  slug: "devops",
  crumb: "SAFe SDP",
  title: "AI-Empowered SAFe® 6.0 DevOps (SDP) Certification Training",
  lede: "Master DevOps practices and continuous delivery pipelines with expert-led SAFe® 6.0 training and hands-on automation labs.",
  badgeSrc: "/Devops.png",
  badgeAlt: "SAFe DevOps badge",
  cardTitle: "SAFe® DevOps Certification",
  durationLabel: DURATION_2,
  includesLine: INCLUDES_16,
  highlights: [
    "Attend 16 hours of live SAFe DevOps training and earn 16 PDUs and SEUs",
    "Sit the official exam with your first two attempts included",
    "Get a year of SAFe Studio and Community access with courseware included",
  ],
  brochureHref: COURSE_BROCHURE_HREF["devops"],
  assessmentLabel: "Free DevOps Assessment",
  assessmentHref: "/test/devops",
  examName: "SAFe DevOps Practice Test",
  datesTitle: "Upcoming DevOps dates",
  scheduleCourseName: "SAFe DevOps",
  whyRows: featuredWhy(
    {
      check: "CALMR, not tool theater",
      usLead: "Start from Culture, Automation, Lean Flow, Measurement, and Recovery.",
      usRest:
        "Pipelines are taught as a delivery system, not a list of tools to memorize for the exam.",
      other: "Some DevOps classes jump to tooling without the CALMR operating model.",
    },
    {
      check: "Map the stream, then improve it",
      usLead: "Value Stream Mapping is a core day-one practice.",
      usRest:
        "You identify bottlenecks in the current delivery pipeline before designing the future state.",
      other: "Slide-only DevOps courses rarely give time to map a real value stream.",
    },
    {
      check: "Leave with a transformation plan",
      usLead: "Day 2 ends with creating a DevOps transformation plan you can take back to the ART.",
      usRest:
        "Continuous exploration and integration are connected to how you will actually change delivery.",
      other: "Exam cram classes often skip the adoption plan that makes the practices stick.",
    }
  ),
  outcomes: [
    "Apply the CALMR approach to DevOps in a SAFe enterprise",
    "Map the current delivery value stream and find bottlenecks",
    "Strengthen continuous exploration and continuous integration",
    "Create a practical DevOps transformation plan",
    "Accelerate value delivery through the Continuous Delivery Pipeline",
  ],
  curriculum: [
    {
      day: "Day 1",
      focus: "CALMR and Value Stream Mapping",
      modules: [
        {
          title: "CALMR",
          topics: [
            "Culture of shared responsibility",
            "Automation of the Continuous Delivery Pipeline",
            "Lean flow, measurement, and recovery",
            "How CALMR guides DevOps in SAFe",
          ],
        },
        {
          title: "Value Stream Mapping",
          topics: [
            "Map the current delivery pipeline",
            "Identify bottlenecks and waste",
            "Visualize value flow from concept to customer",
            "Target improvements for the future state",
          ],
        },
      ],
    },
    {
      day: "Day 2",
      focus: "Continuous Exploration and Integration, transformation plan",
      modules: [
        {
          title: "Continuous Exploration and Integration",
          topics: [
            "Align development with customer needs",
            "Hypothesis-driven development and customer research",
            "Automate builds and tests",
            "Integrate frequently to reduce risk",
          ],
        },
        {
          title: "Creating a Transformation Plan",
          topics: [
            "Prioritize DevOps improvements",
            "Build a transformation backlog",
            "Connect the plan to ART and value-stream outcomes",
            "Exam prep — your first two attempts are included",
          ],
        },
      ],
    },
  ],
  examNote: `${GUIDELINE_SCORE} Your first two attempts are included.`,
  examGuidelinesHref: "https://scaledagile.com/certification/devops/",
  reviews: [
    {
      name: "Alexandra Chen",
      role: "DevOps Engineer",
      review:
        "The SAFe DevOps course transformed how I build deployment pipelines. The continuous delivery and automation modules were game-changers. I passed the SDP exam on my first attempt!",
    },
    {
      name: "Michael Rodriguez",
      role: "Senior DevOps Engineer",
      review:
        "Outstanding training! The focus on continuous integration and deployment automation gave me practical tools I use daily. The instructors' real-world examples made complex DevOps concepts clear.",
    },
    {
      name: "Sarah Johnson",
      role: "Release Engineer",
      review:
        "As a Release Engineer transitioning to DevOps, this course provided exactly what I needed. The pipeline design and automation techniques were particularly valuable. Highly recommend!",
    },
    {
      name: "David Kim",
      role: "DevOps Architect",
      review:
        "The SAFe DevOps certification has elevated my pipeline implementation skills significantly. The infrastructure as code module helped me better design deployment automation. Worth every penny!",
    },
    {
      name: "Jennifer Martinez",
      role: "Site Reliability Engineer",
      review:
        "Excellent course structure! The two-day format was intensive but well-paced. I've already applied the continuous delivery and automation frameworks in my organization with great results.",
    },
    {
      name: "Robert Taylor",
      role: "DevOps Engineer",
      review:
        "The SAFe DevOps training exceeded expectations. The case studies on pipeline implementation and deployment automation were incredibly practical. The exam preparation was thorough and effective.",
    },
    {
      name: "Lisa Anderson",
      role: "CI/CD Engineer",
      review:
        "This course helped me bridge the gap between development and operations. The continuous delivery and DevOps culture principles are now core to my engineering approach.",
    },
    {
      name: "James Wilson",
      role: "Lead DevOps Engineer",
      review:
        "Outstanding investment in professional development! The SAFe DevOps framework concepts are clearly explained with relevant examples. I feel confident implementing continuous delivery pipelines now.",
    },
  ],
  certificateSrc: "/Devops_Certification.jpg",
  certificateTitle: "SAFe® DevOps Certificate",
  practiceTestTitle: "SAFe DevOps Practice Test",
  practiceQuestions: "45 Questions",
  faqs: faqsFor({
    shortName: "SAFe DevOps",
    datesTitle: "Upcoming DevOps dates",
    certName: "SAFe DevOps (SDP)",
    exam: [
      {
        q: "What is the format of the SAFe DevOps exam?",
        a: `${GUIDELINE_SCORE} You'll receive access instructions after completing the course.`,
      },
      examIncluded(30),
      {
        q: "What is the passing score for the SAFe DevOps exam?",
        a: GUIDELINE_SCORE,
      },
      {
        q: "Can I take the exam online?",
        a: "Yes, the exam can be taken online from anywhere. You'll receive instructions on how to access the exam portal after completing the course.",
      },
      {
        q: "What happens if I fail the exam?",
        a: "Your first two attempts are included. Contact Agile36 for guidance on next steps. Attempts must be completed within 30 days of the course.",
      },
      {
        q: "How do I renew my SAFe DevOps certification?",
        a: "The SAFe DevOps (SDP) certification is valid for one year. Confirm current continuing-education and renewal steps on scaledagile.com.",
      },
    ],
    generic: [
      {
        q: "What is SAFe DevOps certification?",
        a: "SAFe DevOps is a comprehensive course that provides the knowledge and skills needed to effectively implement DevOps practices, build continuous delivery pipelines, and accelerate value delivery in a SAFe environment. It prepares you for the SAFe DevOps (SDP) certification exam.",
      },
      {
        q: "Who should take this course?",
        a: "This course is ideal for DevOps Engineers, Software Developers, Release Train Engineers, System Architects, IT Operations professionals, and anyone interested in implementing DevOps practices in a SAFe environment.",
      },
      {
        q: "What are the prerequisites for this course?",
        a: "There are no formal prerequisites. However, having a basic understanding of Agile principles and experience in software development, testing, or IT operations is recommended.",
      },
      {
        q: "How long is the course?",
        a: "The SAFe DevOps course is a 2-day intensive training program, totaling 16 hours of instruction.",
      },
      {
        q: "What materials are included?",
        a: "Course materials include comprehensive study guides, practice exams, access to the SAFe Community Platform for one year, and all resources needed to prepare for the certification exam. Your first two exam attempts are included.",
      },
      {
        q: "Is this course available online?",
        a: "Yes, we offer both live virtual training (online) and in-person classroom training options. You can choose the format that works best for you.",
      },
      {
        q: "How do I maintain my certification?",
        a: "The SAFe DevOps certification is valid for one year. You can renew it by earning continuing education credits or by taking advanced SAFe courses.",
      },
    ],
  }),
};

const sasm: CatalogLandingContent = {
  slug: "advanced-scrum-master",
  crumb: "SAFe SASM",
  title:
    "AI-Empowered SAFe® 6.0 Advanced Scrum Master (SASM) Certification Training",
  lede: "Move from team ceremonies to ART-level results: faster flow, cleaner multi-team conflict, and a SASM credential that signals you can coach the train — not just one team.",
  summaryTitle: "Become a SAFe Certified Advanced Scrum Master",
  badgeSrc: "/AdvancedSM.png",
  badgeAlt: "SAFe Advanced Scrum Master badge",
  cardTitle: "SAFe® Advanced Scrum Master Certification",
  durationLabel: DURATION_2,
  includesLine: INCLUDES_16,
  highlights: [
    "Attend 16 hours of live SAFe Advanced Scrum Master training and earn 16 PDUs and SEUs",
    "Sit the official exam with your first two attempts included",
    "Get a year of SAFe Studio and Community access with courseware included",
  ],
  brochureHref: COURSE_BROCHURE_HREF["advanced-scrum-master"],
  assessmentLabel: "Free SASM Assessment",
  assessmentHref: "/test/advanced-scrum-master",
  examName: "SAFe Advanced Scrum Master Practice Test",
  datesTitle: "Upcoming SASM dates",
  scheduleCourseName: "AI-Empowered SAFe Advanced Scrum Master",
  whyRows: featuredWhy(
    {
      check: "The advanced role on the ART",
      usLead: "Go past team ceremonies into flow, conflict, and train-level coaching.",
      usRest:
        "You practice the Advanced Scrum Master job: helping multiple teams share one PI cadence.",
      other: "Repeating SSM content does not prepare you to coach across the ART.",
    },
    {
      check: "Flow you can see and improve",
      usLead: "Visualize, measure, and improve team flow with the methods that fit the work.",
      usRest:
        "WIP, bottlenecks, and Built-In Quality are treated as facilitation skills, not metrics theater.",
      other: "Some advanced classes stay on theory and never put flow on a board.",
    },
    {
      check: "Conflict and ART performance",
      usLead: "Address multi-team conflict and improve ART performance in the same course.",
      usRest:
        "Inspect and Adapt, the problem-solving workshop, and high-performing teams are connected.",
      other: "Team-only coaching courses skip the ART events where SASM work actually happens.",
    }
  ),
  outcomes: [
    "Facilitate collaboration across teams on the ART",
    "Visualize, measure, and improve team flow",
    "Coach high-performing teams and use powerful questions",
    "Apply interest-based problem solving in conflict situations",
    "Support Inspect & Adapt and ART-level improvement",
    "Use AI and Studio resources responsibly with Lean-Agile guardrails",
  ],
  curriculum: daysFromDomains(
    [
      {
        title: "Evolving the Advanced Scrum Master role",
        weight: "11-13%",
        topics: [
          "Advanced Scrum Master responsibilities on and across the ART",
          "Empowering teams with AI: prompts, templates, and verification",
          "Human-in-the-loop use of SAFe Studio guidance",
          "Ethical, quality-focused use of AI with Lean-Agile principles",
        ],
      },
      {
        title: "Improving Flow",
        weight: "22-24%",
        topics: [
          "Selecting the team method (Scrum, Kanban, XP hooks)",
          "Visualizing and managing flow; bottlenecks and WIP",
          "Measuring and accelerating flow at team level",
          "Built-in quality practices that protect throughput",
        ],
      },
      {
        title: "Building high-performing teams",
        weight: "26-28%",
        topics: [
          "Characteristics of high-performing teams",
          "Employing powerful questions in facilitation",
          "Promoting cross-team collaboration on shared objectives",
          "Assessing team performance and improvement backlog items",
        ],
      },
      {
        title: "Addressing conflict",
        weight: "18-20%",
        topics: [
          "Behaviors that improve (or erode) conflict outcomes",
          "Sources of conflict in multi-team settings",
          "Interest-based problem solving",
          "Framing and reframing; conflict analysis and strategy design",
        ],
      },
      {
        title: "Improving ART performance",
        weight: "17-19%",
        topics: [
          "Outcome-based team events and facilitating toward ART goals",
          "Coaching the Innovation & Planning (IP) iteration",
          "Inspect & Adapt and the problem-solving workshop",
          "Exam preparation — your first two attempts are included",
        ],
      },
    ],
    ["The advanced role and flow", "Teams, conflict, and ART performance"]
  ),
  examNote:
    "Scaled Agile requires 82% to pass. Your first two attempts are included.",
  examGuidelinesHref:
    "https://scaledagile.com/certification/advanced-scrum-master/",
  reviews: [
    {
      name: "Brian Mitchell",
      role: "Scrum Master",
      review:
        "SASM pushed my facilitation past single-team basics. Flow, cross-team collaboration, and I&A prep finally clicked—I passed the SASM exam on my first try.",
    },
    {
      name: "Catherine Wong",
      role: "Agile Coach",
      review:
        "The conflict and collaboration depth is what I needed for multi-team settings. Real examples from the trainers made SAFe at scale much easier to coach.",
    },
    {
      name: "Derek Thompson",
      role: "Team Lead",
      review:
        "After SSM, this was the right next step. Built-in quality, flow metrics, and ART-level events are now part of how I support teams.",
    },
    {
      name: "Elena Rodriguez",
      role: "Senior Scrum Master",
      review:
        "Worth it for the ART focus alone. I’m more deliberate about dependencies, PI readiness, and healthy team dynamics across the train.",
    },
    {
      name: "Franklin Lee",
      role: "Agile Facilitator",
      review:
        "Two intense days, well paced. I’ve used the powerful-questions and problem-solving workshop patterns in live PIs already.",
    },
    {
      name: "Gabriela Silva",
      role: "Scrum Master",
      review:
        "Exam prep matched the blueprint. Practice scenarios for flow and conflict were the most valuable part of the class.",
    },
    {
      name: "Henry Chen",
      role: "Agile Team Coach",
      review:
        "Connects team-level Scrum Master habits to train outcomes. Exactly what I needed before coaching more teams on the same ART.",
    },
    {
      name: "Isabella Martinez",
      role: "Lead Scrum Master",
      review:
        "Clear, practical, and focused on measurable improvement. I left with a concrete plan for I&A and team health.",
    },
  ],
  certificateSrc: "/Advanced_Cert.jpg",
  certificateTitle: "SAFe® Advanced Scrum Master Certificate",
  practiceTestTitle: "SAFe Advanced Scrum Master Practice Test",
  faqs: faqsFor({
    shortName: "SAFe Advanced Scrum Master",
    datesTitle: "Upcoming SASM dates",
    certName: "SAFe Advanced Scrum Master (SASM)",
    exam: [
      {
        q: "What is the format of the AI-Empowered SAFe Advanced Scrum Master (SASM) exam?",
        a: "Scaled Agile requires 82% to pass. See Scaled Agile exam guidelines for the current exam length and question count. Use the practice test to gauge readiness.",
      },
      examIncluded(30),
      {
        q: "What is the passing score for the SASM exam?",
        a: "Scaled Agile requires 82% to pass. See the exam guidelines on this page under Course curriculum.",
      },
      {
        q: "Can I take the exam online?",
        a: "Yes, the exam can be taken online from anywhere. You'll receive instructions on how to access the exam portal after completing the course.",
      },
      {
        q: "What happens if I fail the exam?",
        a: "Your first two attempts are included. Contact Agile36 for guidance on next steps. Attempts must be completed within 30 days of the course.",
      },
      {
        q: "How do I maintain my SASM certification?",
        a: "SASM is valid for one year. Confirm current continuing-education and renewal steps on Scaled Agile's SASM certification page.",
      },
    ],
    generic: [
      {
        q: "What is AI-Empowered SAFe Advanced Scrum Master (SASM) certification?",
        a: "AI-Empowered SAFe Advanced Scrum Master is an advanced certification for experienced Scrum Masters who want to lead program-level coaching, optimize Agile Release Train performance, and drive organizational transformation. It builds on your SAFe Scrum Master (SSM) certification.",
      },
      {
        q: "Who should take this course?",
        a: "This course is ideal for certified SAFe Scrum Masters (SSM), experienced Scrum Masters, Agile Coaches, program-level facilitators, and Agile transformation leaders who want to advance their coaching and facilitation skills at scale.",
      },
      {
        q: "What are the prerequisites for this course?",
        a: "Experience as a Scrum Master or Agile Coach is recommended. Familiarity with SAFe concepts and team-level delivery is expected, and SAFe Scrum Master (SSM) certification is often preferred.",
      },
      {
        q: "How long is the course?",
        a: "The AI-Empowered SASM class is a 2-day intensive training program, totaling 16 hours of instruction.",
      },
      {
        q: "What materials are included?",
        a: "Course materials include comprehensive study guides, practice exams, access to the SAFe Community Platform for one year, and all resources needed to prepare for the SASM certification exam. Your first two exam attempts are included.",
      },
      {
        q: "Is this course available online?",
        a: "Yes, we offer both live virtual training (online) and in-person classroom training options. You can choose the format that works best for you.",
      },
      {
        q: "How do I maintain my certification?",
        a: "The SASM certification is valid for one year. Confirm the latest renewal steps on the official certification page.",
      },
    ],
  }),
};

const rte: CatalogLandingContent = {
  slug: "release-train-engineer",
  crumb: "SAFe RTE",
  title: "AI-Empowered SAFe® Release Train Engineer (RTE) Certification Training",
  lede: "Master ART facilitation and PI planning — with responsible AI practices to sharpen readiness, dependencies, and stakeholder communication.",
  badgeSrc: "/RTE.png",
  badgeAlt: "SAFe Release Train Engineer badge",
  cardTitle: "SAFe® RTE Certification",
  durationLabel: DURATION_3,
  includesLine: INCLUDES_RTE,
  highlights: [
    "Attend 24 hours of live SAFe RTE training and earn 20 PDUs and 24 SEU credits",
    "Sit the official exam with your first two attempts included",
    "Get a year of SAFe Studio and Community access with courseware included",
  ],
  brochureHref: COURSE_BROCHURE_HREF["release-train-engineer"],
  datesTitle: "Upcoming RTE dates",
  scheduleCourseName: "AI-Empowered SAFe Release Train Engineer",
  whyRows: featuredWhy(
    {
      check: "Facilitate the train, not just the agenda",
      usLead: "Learn PI Planning, ART events, and coaching from people who have run trains.",
      usRest:
        "Dependencies, risks, and stakeholder communication are treated as the RTE job — not extras.",
      other: "Some RTE courses walk the slides without practicing how an ART actually stays aligned.",
    },
    {
      check: "Flow and improvement at program level",
      usLead: "Day 2 focuses on optimizing flow, ART sync, metrics, and continuous improvement.",
      usRest:
        "You leave able to run the operating cadence of an ART, not only the PI Planning weekend.",
      other: "Planning-only workshops skip the execution system RTEs live in all PI long.",
    },
    {
      check: "Responsible AI for RTE work",
      usLead: "Use AI to sharpen PI prep, dependency sense-making, and communications.",
      usRest:
        "Judgment stays with the RTE. AI is a preparation aid, not a substitute for facilitation.",
      other: "Standard RTE classes typically ignore how AI changes program-level prep.",
    }
  ),
  outcomes: [
    "Facilitate Agile Release Trains (ARTs) effectively",
    "Coordinate Program Increment (PI) Planning events",
    "Coach teams and stakeholders on SAFe practices",
    "Manage dependencies and risks across teams",
    "Optimize flow and value delivery",
    "Drive continuous improvement, ART sync, and metrics",
  ],
  curriculum: [
    {
      day: "Day 1",
      focus: "Facilitate ARTs, PI Planning, coaching, dependencies",
      modules: [
        {
          title: "Facilitate Agile Release Trains",
          topics: [
            "The Release Train Engineer role",
            "ART events and the operating cadence",
            "Creating alignment across teams on the train",
          ],
        },
        {
          title: "PI Planning",
          topics: [
            "Prepare and facilitate PI Planning",
            "Management Review and problem-solving",
            "PI Objectives, risks, and the confidence vote",
          ],
        },
        {
          title: "Coaching teams and stakeholders",
          topics: [
            "Coaching teams, Product Management, and leaders",
            "Stakeholder communication during the PI",
            "Responsible AI for PI prep and communications",
          ],
        },
        {
          title: "Dependencies and risks",
          topics: [
            "Visualizing and managing cross-team dependencies",
            "Risk management during planning and execution",
            "Keeping delivery unblocked across the ART",
          ],
        },
      ],
    },
    {
      day: "Day 2",
      focus: "Optimize flow, continuous improvement, ART sync, metrics",
      modules: [
        {
          title: "Optimize flow",
          topics: [
            "Flow at ART level",
            "Bottlenecks, WIP, and value delivery",
            "Keeping the train moving through the PI",
          ],
        },
        {
          title: "Continuous improvement",
          topics: [
            "Inspect and Adapt",
            "The problem-solving workshop",
            "Turning improvement items into system fixes",
          ],
        },
        {
          title: "ART sync and metrics",
          topics: [
            "Facilitate ART sync and Scrum of Scrums",
            "SAFe metrics and reporting practices",
            "Exam prep — your first two attempts are included",
          ],
        },
      ],
    },
  ],
  examNote: `${GUIDELINE_SCORE} Your first two attempts are included.`,
  examGuidelinesHref: "https://scaledagile.com/certification/",
  reviews: [
    {
      name: "Brian Mitchell",
      role: "Program Manager",
      review:
        "The SAFe Release Train Engineer course transformed how I facilitate Agile Release Trains. The PI planning facilitation and ART coordination modules were game-changers. I passed the RTE exam on my first attempt!",
    },
    {
      name: "Catherine Wong",
      role: "Agile Release Train Engineer",
      review:
        "Outstanding training! The focus on ART facilitation and program-level coaching gave me practical tools I use daily. The instructors' real-world examples made complex SAFe concepts clear.",
    },
    {
      name: "Derek Thompson",
      role: "Program Lead",
      review:
        "As a Program Lead transitioning to RTE, this course provided exactly what I needed. The PI planning facilitation and dependency management lessons were particularly valuable. Highly recommend!",
    },
    {
      name: "Elena Rodriguez",
      role: "Senior RTE",
      review:
        "The SAFe RTE certification has elevated my facilitation skills significantly. The Agile Release Train coordination module helped me better serve multiple teams. Worth every penny!",
    },
    {
      name: "Franklin Lee",
      role: "Agile Program Manager",
      review:
        "Excellent course structure! The two-day format was intensive but well-paced. I've already applied the ART coaching and PI planning frameworks in my organization with great results.",
    },
    {
      name: "Gabriela Silva",
      role: "Release Train Engineer",
      review:
        "The SAFe RTE training exceeded expectations. The case studies on PI planning and ART coordination were incredibly practical. The exam preparation was thorough and effective.",
    },
    {
      name: "Henry Chen",
      role: "Agile Program Coach",
      review:
        "This course helped me bridge the gap between team-level and program-level Agile. The ART facilitation and stakeholder coaching principles are now core to my approach.",
    },
    {
      name: "Isabella Martinez",
      role: "Lead Release Train Engineer",
      review:
        "Outstanding investment in professional development! The SAFe RTE framework concepts are clearly explained with relevant examples. I feel confident facilitating multiple Agile Release Trains now.",
    },
  ],
  certificateSrc: "/RTE_Cert.jpg",
  certificateTitle: "SAFe® Release Train Engineer Certificate",
  faqs: faqsFor({
    shortName: "SAFe Release Train Engineer",
    datesTitle: "Upcoming RTE dates",
    certName: "SAFe Release Train Engineer (RTE)",
    exam: [
      {
        q: "What is the format of the SAFe Release Train Engineer exam?",
        a: `${GUIDELINE_SCORE} You'll receive access instructions after completing the course.`,
      },
      examIncluded(30),
      {
        q: "What is the passing score for the SAFe RTE exam?",
        a: GUIDELINE_SCORE,
      },
      {
        q: "Can I take the exam online?",
        a: "Yes, the exam can be taken online from anywhere. You'll receive instructions on how to access the exam portal after completing the course.",
      },
      {
        q: "What happens if I fail the exam?",
        a: "Your first two attempts are included. Contact Agile36 for guidance on next steps. Attempts must be completed within 30 days of the course.",
      },
    ],
    generic: [
      {
        q: "What is SAFe Release Train Engineer (RTE) certification?",
        a: "SAFe Release Train Engineer is a comprehensive course that provides the knowledge and skills needed to facilitate Agile Release Train (ART) events, coach leaders and teams, and drive continuous improvement at the program level. It prepares you for the SAFe Release Train Engineer (RTE) certification exam.",
      },
      {
        q: "Who should take this course?",
        a: "This course is ideal for Release Train Engineers, Agile Coaches, Scrum Masters, Program Managers, and anyone responsible for facilitating and improving Agile Release Trains in a SAFe environment.",
      },
      {
        q: "What are the prerequisites for this course?",
        a: "Leading SAFe (SA) or SAFe Scrum Master (SSM) certification is recommended. Experience with Agile teams and PI Planning is helpful.",
      },
      {
        q: "How long is the course?",
        a: "The SAFe Release Train Engineer certification training is a 3-day (24-hour) program.",
      },
      {
        q: "What materials are included?",
        a: "Course materials include comprehensive study guides, practice exams, access to the SAFe Community Platform for one year, and all resources needed to prepare for the certification exam. Your first two exam attempts are included.",
      },
      {
        q: "Is this course available online?",
        a: "Yes, we offer both live virtual training (online) and in-person classroom training options. You can choose the format that works best for you.",
      },
      {
        q: "How do I maintain my certification?",
        a: "The SAFe Release Train Engineer (RTE) certification is valid for one year. You can renew it by earning continuing education credits or by taking advanced SAFe courses.",
      },
    ],
  }),
};

const DURATION_HALF = "Half-Day Live Online · Instructor-Led";
const INCLUDES_MICRO =
  "Includes live workshop, official courseware, and 1-year SAFe Studio access. No exam.";
const MICRO_EYEBROW = "SAFe® Micro-credential · Live Online";
const MICRO_CURRICULUM_LEDE =
  "This workshop follows Scaled Agile's current outline. Class time is spent on the work itself — there is no certification exam.";

const vsm: CatalogLandingContent = {
  slug: "value-stream-mapping",
  crumb: "SAFe® VSM",
  title: "SAFe® Value Stream Mapping Certification Training",
  lede:
    "Learn to facilitate a Value Stream Mapping workshop — not just sit through the theory. This SAFe® micro-credential is a live, practical session that trains you to map a stream and see where work actually stalls.\n\nYou practice current-state mapping, find delays, and leave ready to run a workshop with a future-state plan the ART can use. Real case studies and guided facilitation give you the frameworks and reps under an experienced instructor.",
  summary:
    "This half-day workshop is how you map a value stream from concept to customer and see where work actually stalls. You facilitate current-state mapping, find delays and waste, and leave with a future-state map the ART can run. There is no exam — completing the live workshop is the micro-credential.",
  badgeSrc: "/MicroCredential.jpeg",
  badgeAlt: "SAFe Value Stream Mapping micro-credential badge",
  cardTitle: "SAFe® Value Stream Mapping",
  durationLabel: DURATION_HALF,
  includesLine: INCLUDES_MICRO,
  highlights: [
    "Map and visualize value streams from concept to customer",
    "Identify bottlenecks, waste, and delays in delivery",
    "Leave with a future-state map and an improvement plan",
  ],
  brochureHref: COURSE_BROCHURE_HREF["value-stream-mapping"],
  datesTitle: "Upcoming Value Stream Mapping dates",
  scheduleCourseName: "SAFe Value Stream Mapping",
  eyebrow: MICRO_EYEBROW,
  attemptsLine: null,
  curriculumLede: MICRO_CURRICULUM_LEDE,
  whyRows: featuredWhyMicro(
    {
      check: "Map a real stream, not a slide",
      usLead: "Current-state mapping is the work of the workshop.",
      usRest:
        "You identify process steps, lead time, and cycle time on a stream you can take back to the ART.",
      other: "Some listings are lecture-only and never put a map on the wall.",
    },
    {
      check: "Find the constraint, then design around it",
      usLead: "Bottlenecks and waste are named before anyone draws a future state.",
      usRest: "Lean metrics tell you where improvement will actually move delivery.",
      other: "Future-state exercises without a current-state baseline stay hypothetical.",
    },
    {
      check: "A plan you can run next week",
      usLead: "The workshop ends with an actionable improvement plan.",
      usRest: "Future-state design is tied to the ART and the people who own the work.",
      other: "A completed worksheet that never becomes a backlog item does not change flow.",
    }
  ),
  outcomes: [
    "Map and visualize value streams from concept to customer",
    "Identify bottlenecks, waste, and inefficiencies",
    "Calculate key metrics like lead time and cycle time",
    "Apply Lean principles to optimize flow",
    "Create actionable improvement plans",
    "Measure and track value stream improvements",
  ],
  curriculum: [
    {
      day: "Part 1",
      focus: "See the current stream",
      modules: [
        {
          title: "Introduction to Value Stream Mapping",
          topics: [
            "Understanding value streams in SAFe",
            "Value stream mapping fundamentals",
            "Identifying value and waste",
          ],
        },
        {
          title: "Mapping Current State",
          topics: [
            "Creating current state maps",
            "Identifying process steps",
            "Measuring lead time and cycle time",
          ],
        },
      ],
    },
    {
      day: "Part 2",
      focus: "Design the future state",
      modules: [
        {
          title: "Analyzing Value Streams",
          topics: [
            "Identifying bottlenecks",
            "Finding waste and inefficiencies",
            "Calculating key metrics",
          ],
        },
        {
          title: "Designing Future State",
          topics: [
            "Creating future state maps",
            "Applying Lean principles",
            "Developing improvement plans",
          ],
        },
      ],
    },
  ],
  examNote:
    "This is a Scaled Agile micro-credential workshop. There is no certification exam. Completing the live session earns the official credential.",
  examGuidelinesHref: "",
  reviews: [
    {
      name: "David Martinez",
      role: "Value Stream Engineer",
      review:
        "This course provided excellent insights into value stream mapping within SAFe. The current state mapping module was particularly valuable for identifying bottlenecks in our delivery process.",
    },
    {
      name: "Jennifer Lee",
      role: "Lean Portfolio Manager",
      review:
        "Great course on value stream optimization. The curriculum is well-structured and the practical exercises helped me understand how to create actionable improvement plans.",
    },
    {
      name: "Robert Thompson",
      role: "Agile Coach",
      review:
        "The future state design section was exactly what I needed. This course bridges the gap between Lean principles and SAFe implementation perfectly.",
    },
  ],
  faqs: faqsFor({
    shortName: "Value Stream Mapping",
    datesTitle: "Upcoming Value Stream Mapping dates",
    certName: "SAFe Value Stream Mapping micro-credential",
    hasExam: false,
    payment: sharedPaymentFaqsMicrocredential(),
    exam: [
      {
        q: "Is there an exam for this course?",
        a: "No. Value Stream Mapping is a Scaled Agile micro-credential. There is no certification exam. Completing the live workshop earns the credential.",
      },
      {
        q: "Do I still get a credential?",
        a: "Yes. Completing the live session earns the official SAFe Value Stream Mapping micro-credential from Scaled Agile, Inc.",
      },
      {
        q: "Is SAFe Studio included?",
        a: "Yes. Enrollment includes official courseware and one year of SAFe Community Platform / Studio access.",
      },
    ],
    generic: [
      {
        q: "What is the SAFe Value Stream Mapping course?",
        a: "The SAFe Value Stream Mapping course helps professionals map and optimize value streams inside the Scaled Agile Framework. It covers value stream identification, current-state mapping, waste elimination, and future-state design.",
      },
      {
        q: "Who should take this course?",
        a: "Product Managers, Product Owners, Agile Coaches, Scrum Masters, Value Stream Engineers, Lean Portfolio Managers, Business Analysts, and anyone involved in optimizing value delivery in a SAFe organization.",
      },
      {
        q: "What are the prerequisites?",
        a: "Basic SAFe knowledge is helpful but not required. The workshop is open to product managers, architects, leaders, and anyone involved in process improvement or value delivery.",
      },
      {
        q: "How long is the course?",
        a: "Value Stream Mapping is a half-day live workshop, about four hours of instruction.",
      },
      {
        q: "What materials are included?",
        a: "Live virtual training, digital course materials, hands-on mapping exercises, and one year of SAFe Community Platform access. There is no exam.",
      },
      {
        q: "Is this course available online?",
        a: "Yes. We offer live virtual training. Private cohorts can be scheduled for your team.",
      },
    ],
  }),
};

const responsibleAi: CatalogLandingContent = {
  slug: "responsible-ai",
  crumb: "SAFe® RAI",
  title: "Achieving Responsible AI with SAFe Micro-credential Course",
  lede: "Identify the people who own AI risk, evaluate RAI policy, and write Epic Hypothesis Statements that keep AI work inside SAFe.",
  summary:
    "This half-day workshop is how you keep AI work inside SAFe instead of treating it as a side project. You name the people who own AI risk, evaluate Responsible AI policy, and write Epic Hypothesis Statements you can actually backlog. There is no exam — completing the live workshop is the micro-credential.",
  badgeSrc: "/MicroCredential.jpeg",
  badgeAlt: "SAFe Responsible AI micro-credential badge",
  cardTitle: "Responsible AI with SAFe",
  durationLabel: DURATION_HALF,
  includesLine: INCLUDES_MICRO,
  highlights: [
    "Identify and engage stakeholders on AI initiatives",
    "Evaluate and apply Responsible AI policies in SAFe",
    "Write RAI Epic Hypothesis Statements you can backlog",
  ],
  brochureHref: COURSE_BROCHURE_HREF["responsible-ai"],
  datesTitle: "Upcoming Responsible AI dates",
  scheduleCourseName: "Responsible AI with SAFe",
  eyebrow: MICRO_EYEBROW,
  attemptsLine: null,
  curriculumLede: MICRO_CURRICULUM_LEDE,
  whyRows: featuredWhyMicro(
    {
      check: "Name the people who own AI risk",
      usLead: "Stakeholder mapping is the first move, not a slide at the end.",
      usRest:
        "You define roles, concerns, and who must be in the room before policy talk starts.",
      other: "Ethics overviews without named owners do not change how an ART funds AI work.",
    },
    {
      check: "Policy that fits SAFe, not a binder on a shelf",
      usLead: "You evaluate RAI policies against how the ART actually delivers.",
      usRest: "Gaps become backlog items instead of a PDF nobody reads after class.",
      other: "Generic AI ethics training rarely connects policy to PI Planning.",
    },
    {
      check: "An Epic you can put on the portfolio",
      usLead: "The workshop ends with writing an RAI Epic Hypothesis Statement.",
      usRest: "Responsible AI becomes work the train can sequence, not a side conversation.",
      other: "A principles deck without an Epic does not survive the next PI.",
    }
  ),
  outcomes: [
    "Identify and map key stakeholders in AI initiatives",
    "Define roles and responsibilities for Responsible AI",
    "Address stakeholder concerns effectively",
    "Evaluate and implement RAI policies",
    "Communicate the need for RAI across the organization",
    "Write effective RAI Epic Hypothesis Statements",
  ],
  curriculum: [
    {
      day: "Part 1",
      focus: "People and policy",
      modules: [
        {
          title: "Identifying Stakeholders",
          topics: [
            "Map key stakeholders",
            "Define roles and responsibilities",
            "Address stakeholder concerns",
          ],
        },
        {
          title: "Evaluating RAI Policies",
          topics: [
            "Review existing Responsible AI policies",
            "Fit policy to SAFe roles and events",
            "Find gaps that belong on the backlog",
          ],
        },
      ],
    },
    {
      day: "Part 2",
      focus: "Communication and the Epic",
      modules: [
        {
          title: "Communicating the Need for RAI",
          topics: [
            "Make the case to leaders and teams",
            "Connect RAI to delivery risk",
            "Keep the conversation inside SAFe events",
          ],
        },
        {
          title: "Writing an RAI Epic Hypothesis Statement",
          topics: [
            "Draft the hypothesis",
            "Tie it to measurable outcomes",
            "Place the Epic where the portfolio can sequence it",
          ],
        },
      ],
    },
  ],
  examNote:
    "This is a Scaled Agile micro-credential workshop. There is no certification exam. Completing the live session earns the official credential.",
  examGuidelinesHref: "",
  reviews: [
    {
      name: "Sarah Johnson",
      role: "Product Manager",
      review:
        "This course provided excellent insights into implementing Responsible AI within SAFe. The stakeholder identification module was particularly valuable for my AI transformation project.",
    },
    {
      name: "Michael Chen",
      role: "Agile Coach",
      review:
        "Great course on integrating RAI practices with SAFe. The curriculum is well-structured and the practical examples helped me understand how to communicate RAI needs effectively.",
    },
    {
      name: "Emily Rodriguez",
      role: "Enterprise Architect",
      review:
        "The RAI Epic Hypothesis Statement section was exactly what I needed. This course bridges the gap between AI ethics and SAFe implementation perfectly.",
    },
  ],
  faqs: faqsFor({
    shortName: "Responsible AI with SAFe",
    datesTitle: "Upcoming Responsible AI dates",
    certName: "Achieving Responsible AI with SAFe micro-credential",
    hasExam: false,
    payment: sharedPaymentFaqsMicrocredential(),
    exam: [
      {
        q: "Is there an exam for this course?",
        a: "No. Achieving Responsible AI with SAFe is a Scaled Agile micro-credential. There is no certification exam. Completing the live workshop earns the credential.",
      },
      {
        q: "Do I still get a credential?",
        a: "Yes. Completing the live session earns the official Achieving Responsible AI with SAFe micro-credential from Scaled Agile, Inc.",
      },
      {
        q: "Is SAFe Studio included?",
        a: "Yes. Enrollment includes official courseware and one year of SAFe Community Platform / Studio access.",
      },
    ],
    generic: [
      {
        q: "What is the Achieving Responsible AI with SAFe course?",
        a: "It helps professionals implement Responsible AI practices inside SAFe: stakeholder identification, RAI policy evaluation, communication, and Epic Hypothesis Statements.",
      },
      {
        q: "Who should take this course?",
        a: "Product Managers and Product Owners on AI work, Agile Coaches, Scrum Masters, Enterprise and Solution Architects, Business Analysts, and anyone involved in AI transformation in a SAFe organization.",
      },
      {
        q: "What are the prerequisites?",
        a: "Prior SAFe experience is helpful but not required. The workshop is designed for both beginners and experienced practitioners integrating AI work with SAFe.",
      },
      {
        q: "How long is the course?",
        a: "Responsible AI with SAFe is a half-day live workshop, about four hours of instruction.",
      },
      {
        q: "What materials are included?",
        a: "Live virtual training, course materials, hands-on exercises, and one year of SAFe Community Platform access. There is no exam.",
      },
      {
        q: "Is this course available online?",
        a: "Yes. We offer live virtual training. Private cohorts can be scheduled for your team.",
      },
    ],
  }),
};

const aiDrivenScrumMaster: CatalogLandingContent = {
  slug: "ai-driven-scrum-master",
  crumb: "AI Scrum Master",
  title: "AI-Driven Scrum Master™ Certification Training",
  lede:
    "Two days, 4 hours per day. You leave with the AI-Driven Scrum Master™ certification and a working system for the job you already do.\n\nDay 1 is the Scrum Master week with AI in the loop: judgment, prompting, sprint intelligence, every event, backlog quality, and coaching. Day 2 is where you stop doing it by hand — reusable skills, automated workflows, and a capstone you take back to your team.",
  summary:
    "This class rebuilds the Scrum Master week with AI. Day 1 is skills: judgment, prompting, sprint intelligence, every event, backlog quality, and coaching. You learn what AI should never touch — coaching conversations, conflict, and team dynamics — and what it should take off your plate: sprint data, event prep, story quality, and follow-up.\n\nDay 2 you turn that into reusable AI skills and automated workflows: sprint health, facilitation packs, retrospectives, summaries, blocker tracking, and stakeholder updates. The capstone is your system, pointed at your board. You leave certified — AI-Driven Scrum Master™, issued through Accredible. There is no exam.",
  whyOtherLabel: "Other AI Scrum classes",
  badgeSrc: "/Logo_AI_Driven_Scrum_Master.png",
  badgeAlt: "AI-Driven Scrum Master™ certification",
  cardTitle: "AI-Driven Scrum Master™ Certification",
  durationLabel: DURATION_2_FOUR,
  includesLine:
    "Includes AI-Driven Scrum Master™ certification (Accredible), live training, reusable AI skills, and 8 PDUs.",
  highlights: [
    "8 hours live over two days — 4 hours per day",
    "Build reusable AI skills and automated Scrum workflows in class",
    "Leave certified — AI-Driven Scrum Master™, issued through Accredible",
  ],
  brochureHref: COURSE_BROCHURE_HREF["ai-driven-scrum-master"],
  datesTitle: "Upcoming AI Scrum Master dates",
  scheduleCourseName: "AI-Driven Scrum Master™",
  eyebrow: "AI Scrum Master certification · Live online",
  attemptsLine: "AI-Driven Scrum Master™ certificate included — issued through Accredible.",
  certificationEyebrow: "Certification included",
  curriculumLede:
    "Twelve modules across two days. Day 1 is AI skills for Scrum Masters. Day 2 is reusable skills, automated workflows, and the capstone system you take home.",
  summaryTitle: "The Scrum Master job, rebuilt with AI",
  safePartner: false,
  whyRows: [
    {
      n: "01",
      featured: true,
      check: "You build the system in class",
      usLead: "The capstone is your AI Scrum Master system, not a slide about prompts.",
      usRest:
        "Reusable skills, sprint health analysis, facilitation packs, and the workflows you will actually trigger on Monday.",
      other: "Most AI classes end with a prompt list that dies in the first real sprint.",
    },
    {
      n: "02",
      featured: true,
      check: "Every event, then the work after the event",
      usLead: "Day 1 covers Planning, Daily Scrum, Review, Retro, backlog, and coaching.",
      usRest:
        "Day 2 turns that into skills and automations: sprint summaries, blocker tracking, action follow-up, stakeholder updates.",
      other: "A single 'AI for Agile' lecture rarely reaches the admin that eats the week.",
    },
    {
      n: "03",
      check: "Human judgment stays in the seat",
      usLead: "Module 1 is what AI should and should not do.",
      usRest: "You keep coaching, conflict, and team dynamics. AI handles preparation, analysis, and follow-up.",
      other: "Tool demos without a judgment line quietly train people to paste team data into the wrong place.",
    },
    {
      n: "04",
      check: "Certification included",
      usLead: "You leave with the AI-Driven Scrum Master™ credential.",
      usRest: "Issued through Accredible. Complete the live class and capstone — there is no exam.",
      other: "Many AI courses send a PDF with no shareable credential.",
    },
    {
      n: "05",
      check: "Your class actually runs",
      usLead: "Register for the date you want with confidence.",
      usRest: "Agile36 classes are guaranteed to run, even with a small cohort.",
      other: "Some providers cancel or consolidate classes when enrollment is low.",
    },
    {
      n: "06",
      check: "Four focused hours, twice",
      usLead: "9:00 AM–1:00 PM Eastern each day. Eight hours total.",
      usRest: "Long enough to build the system. Short enough to still do your job that week.",
      other: "Full 9–5 days leave no room to practice on your own board.",
    },
  ],
  outcomes: [
    "Put AI on sprint data: blockers, aging work, carryover, dependencies, and trends",
    "Run Planning, Daily Scrum, Review, and Retro with AI in the preparation, not the room",
    "Raise story quality, acceptance criteria, splitting, and readiness before refinement",
    "Turn repeatable Scrum Master work into reusable AI skills",
    "Automate sprint summaries, blocker tracking, action follow-up, and stakeholder updates",
    "Leave with a working AI Scrum Master system and the certification to match",
  ],
  curriculum: [
    {
      day: "Day 1",
      focus: "AI Skills for Scrum Masters",
      modules: [
        {
          title: "1. The AI-Empowered Scrum Master",
          topics: [
            "How AI changes Scrum Master work across the week, not just in one event",
            "What AI should and should not do with team data, coaching, and decisions",
            "Where human judgment stays in the seat — conflict, trust, and facilitation",
            "A working map of the Scrum Master job you will rebuild over two days",
          ],
        },
        {
          title: "2. Working Effectively with AI",
          topics: [
            "Context that actually changes the output — board, notes, and constraints",
            "Prompting and reusable instructions you can run again next sprint",
            "Working with documents, transcripts, and team data without dumping everything in",
            "How to review AI output so you still own the call",
          ],
        },
        {
          title: "3. Sprint & Team Intelligence",
          topics: [
            "Analyze sprint data: throughput, carryover, aging work, and blocked items",
            "See blockers, aging work, and carryover before the Daily Scrum",
            "Dependencies and trends across the increment",
            "Turn the read into a conversation the team can act on",
          ],
        },
        {
          title: "4. AI-Powered Scrum Events",
          topics: [
            "Sprint Planning prep: goal options, capacity, and ready work",
            "Daily Scrum: surface risks without turning the meeting into a status read",
            "Sprint Review: evidence, outcomes, and stakeholder questions",
            "Retrospectives: themes, patterns, and follow-through after the room",
          ],
        },
        {
          title: "5. Backlog & Story Analysis",
          topics: [
            "Story quality and acceptance criteria before refinement",
            "Splitting work and naming dependencies the team will actually hit",
            "Readiness checks so refinement is a decision, not a rewrite",
            "What stays with the Product Owner and what the Scrum Master can unblock",
          ],
        },
        {
          title: "6. AI for Coaching & Facilitation",
          topics: [
            "Coaching questions that stay human — AI drafts, you decide",
            "Difficult conversations: prep, not a script you read in the room",
            "Team dynamics and facilitation planning for the week ahead",
            "Where a model has no business being in the conversation",
          ],
        },
      ],
    },
    {
      day: "Day 2",
      focus: "AI Skills & Automated Scrum Workflows",
      modules: [
        {
          title: "7. Creating Reusable AI Skills",
          topics: [
            "Turn repeatable Scrum Master activities into reusable AI skills",
            "Name the job, the input, and the output so someone else can run it",
            "Keep the skill usable next sprint, not just in class",
            "Version and improve a skill after the first real week",
          ],
        },
        {
          title: "8. Sprint Health Skill",
          topics: [
            "Analyze sprint information from the tools you already use",
            "Produce risks, blockers, and trends in language the team recognizes",
            "Recommended actions the team can take this increment",
            "A health read you can run on a cadence, not as a one-off",
          ],
        },
        {
          title: "9. Facilitation & Retrospective Skills",
          topics: [
            "Meeting preparation: purpose, prompts, and timeboxes",
            "Retrospective analysis from notes and patterns, not vibes",
            "Action tracking after the room so items do not die in a doc",
            "A facilitation pack you can reuse for Planning, Review, and Retro",
          ],
        },
        {
          title: "10. Designing Automated Workflows",
          topics: [
            "Trigger → AI analysis → decision → action",
            "Identifying good automation candidates in Scrum Master admin",
            "Where a human still has to decide before anything ships to the team",
            "Failure cases: bad data, stale boards, and when to stop the run",
          ],
        },
        {
          title: "11. Automating Scrum Master Work",
          topics: [
            "Sprint summaries the team will actually read",
            "Blocker tracking and action-item follow-up without chasing people by hand",
            "Stakeholder updates on a schedule",
            "Recurring team health analysis you do not rebuild every Monday",
          ],
        },
        {
          title: "12. Capstone: Build Your AI Scrum Master System",
          featured: true,
          topics: [
            "Assemble the skills and workflows from class into one system",
            "Point them at your team, not a sample board",
            "Run the first pass in class and fix what does not fit",
            "Leave with the system and the AI-Driven Scrum Master™ certification",
          ],
        },
      ],
    },
  ],
  examNote:
    "There is no exam. Complete the live class and capstone and you receive the AI-Driven Scrum Master™ certification, issued through Accredible — a shareable credential you can add to LinkedIn.",
  examGuidelinesHref: "",
  certificateTitle: "AI-Driven Scrum Master™ Certificate",
  reviews: [
    {
      name: "David Martinez",
      role: "Scrum Master",
      review:
        "Day 1 put AI on the work I already run. Day 2 I left with a sprint-health skill and a follow-up workflow I used the next Monday. The certification was included — no exam cram.",
    },
    {
      name: "Jennifer Kim",
      role: "Agile Coach",
      review:
        "The reusable skills are the difference. I stopped rewriting the same prompt every sprint. Facilitation prep and retro analysis are now a system, not a Sunday night scramble.",
    },
    {
      name: "Robert Thompson",
      role: "Team Lead",
      review:
        "Five hours a day was the right length. We built the capstone on our own board instead of sitting through another 9-to-5 slide deck. Stakeholder updates are finally not a manual job.",
    },
    {
      name: "Priya Shah",
      role: "Senior Scrum Master",
      review:
        "Module 1 on judgment mattered. I know what never gets pasted into a model, and the automations still leave the coaching conversation to me.",
    },
    {
      name: "Marcus Ellison",
      role: "RTE",
      review:
        "I wanted something I could roll across a train. The sprint health skill and recurring team analysis are the pieces I took back, plus a credential the org can see.",
    },
    {
      name: "Elena Rossi",
      role: "Delivery Lead",
      review:
        "Backlog and story analysis before refinement changed the week. Carryover and aging work show up before the Daily Scrum, not during it.",
    },
  ],
  faqs: faqsFor({
    shortName: "AI-Driven Scrum Master",
    datesTitle: "Upcoming AI Scrum Master dates",
    certName: "AI-Driven Scrum Master™ certification",
    hasExam: false,
    certIssuer: "Accredible",
    payment: sharedPaymentFaqs().map((item) =>
      item.q === "Are there any hidden fees?"
        ? {
            ...item,
            a: "No. The course price includes live training, course materials, the AI-Driven Scrum Master™ certification issued through Accredible, and 8 PDUs. There is no exam fee and there are no hidden fees.",
          }
        : item
    ),
    exam: [
      {
        q: "Do I get certified?",
        a: "Yes. Completing the live class and capstone earns the AI-Driven Scrum Master™ certification, issued through Accredible. You can share the credential on LinkedIn.",
      },
      {
        q: "Is there an exam?",
        a: "No. There is no certification exam. The credential is awarded when you complete the two-day live class and capstone.",
      },
      {
        q: "When do I receive the certificate?",
        a: "After you finish the live class and capstone. Agile36 issues the AI-Driven Scrum Master™ credential through Accredible.",
      },
      {
        q: "Is this a SAFe certification?",
        a: "No. This is Agile36's AI-Driven Scrum Master™ certification. If you need SAFe Scrum Master (SSM), that is a separate official Scaled Agile class.",
      },
    ],
    generic: [
      {
        q: "What is the AI-Driven Scrum Master™ Certification Training?",
        a: "A live two-day class (4 hours per day, 8 hours total). Day 1 is AI skills for Scrum Masters. Day 2 is reusable AI skills, automated Scrum workflows, and a capstone: build your AI Scrum Master system. You leave certified.",
      },
      {
        q: "Who should take this course?",
        a: "Practising Scrum Masters, team coaches, Agile coaches, delivery leads, RTEs, and facilitators who already run Scrum events and want AI on the work around those events.",
      },
      {
        q: "What are the prerequisites?",
        a: "There are no formal prerequisites. Scrum Master or Agile facilitation experience helps. No prior AI experience is assumed.",
      },
      {
        q: "How long is the course?",
        a: "Two days, 4 hours per day, 8 hours total.",
      },
      {
        q: "What do I leave with?",
        a: "Reusable AI skills (including sprint health and facilitation/retro skills), automated workflows for summaries, blockers, follow-up, and stakeholder updates, a capstone system pointed at your team, 8 PDUs, and the AI-Driven Scrum Master™ certification.",
      },
      {
        q: "Is this course available online?",
        a: "Yes. Cohorts are live virtual. Private cohorts can be scheduled for your team.",
      },
    ],
  }),
};

const CAREER: Record<
  string,
  { summary: string; lede: string; next: { href: string; name: string; forWho: string }[] }
> = {
  "leading-safe": {
    summary:
      "This class gives you the Lean-Agile mindset and the working pieces of SAFe so you can run it in a real enterprise, not only talk about it. You practice PI Planning, how Agile Release Trains stay aligned, and how strategy actually reaches delivery. Completing the course is what makes you eligible for the SAFe Agilist exam.",
    lede:
      "Most Agilists do not stop here. The next class depends on the job you actually do — product, teams, or portfolio.",
    next: [
      {
        href: "/courses/product-owner-manager",
        name: "SAFe POPM",
        forWho: "If you own a backlog, features, or PI Planning from the product seat.",
      },
      {
        href: "/courses/scrum-master",
        name: "SAFe Scrum Master",
        forWho: "If you facilitate a team on an ART and want the SSM credential next.",
      },
      {
        href: "/courses/lean-portfolio-management",
        name: "SAFe LPM",
        forWho: "If you fund value streams, set lean budgets, or sit in the PMO.",
      },
    ],
  },
  "product-owner-manager": {
    summary:
      "This class is for people who own product work on an Agile Release Train: the backlog, Lean thinking, and customer-centric delivery. You write epics, features, and stories, manage program and team backlogs, and plan a PI with the rest of the ART. Completing the course is what makes you eligible for the POPM exam.",
    lede:
      "POPM is the product seat on an Agile Release Train. The next class depends on whether you go deeper on product strategy, portfolio funding, team facilitation, or the train itself.",
    next: [
      {
        href: "/courses/agile-product-management",
        name: "SAFe Agile Product Management",
        forWho: "If you want design thinking, product strategy, and roadmaps beyond the ART backlog.",
      },
      {
        href: "/courses/lean-portfolio-management",
        name: "SAFe Lean Portfolio Management",
        forWho: "If your work moved from features to investment funding and portfolio flow.",
      },
      {
        href: "/courses/release-train-engineer",
        name: "SAFe Release Train Engineer",
        forWho: "If you facilitate the ART — PI Planning, the train, and execution — rather than own the backlog.",
      },
      {
        href: "/courses/scrum-master",
        name: "SAFe Scrum Master",
        forWho: "If you also coach a team on the train and want the SSM credential beside POPM.",
      },
    ],
  },
  "scrum-master": {
    summary:
      "This class prepares Scrum Masters to coach a team that sits on an Agile Release Train, not a standalone Scrum team. You run iteration planning, team sync, and retrospectives, and you help the team plan and execute the PI with the rest of the train. Completing the course is what makes you eligible for the SAFe Scrum Master exam.",
    lede: "SSM is the start of the facilitation track. SASM is the usual next class.",
    next: [
      {
        href: "/courses/advanced-scrum-master",
        name: "SAFe Advanced Scrum Master",
        forWho: "If you already coach multiple teams or want the SASM credential.",
      },
      {
        href: "/courses/safe-for-teams",
        name: "SAFe for Teams",
        forWho: "If the rest of the team needs the same ART language you just learned.",
      },
    ],
  },
  "lean-portfolio-management": {
    summary:
      "This class is how portfolio leaders connect strategy to the work that actually gets funded. You practice Strategy and Investment Funding, Agile Portfolio Operations, and Lean Governance, including the Portfolio Canvas and Portfolio Kanban. Completing the course is what makes you eligible for the LPM exam.",
    lede: "LPM pairs with product leadership when the same company is building both funding and product craft.",
    next: [
      {
        href: "/courses/agile-product-management",
        name: "SAFe APM",
        forWho: "If product managers in the same portfolio need design thinking and roadmaps.",
      },
      {
        href: "/courses/leading-safe",
        name: "Leading SAFe",
        forWho: "If leaders on the ART still need the Agilist foundation.",
      },
    ],
  },
  "agile-product-management": {
    summary:
      "This class is for people who own product strategy, not only the team backlog. You use design thinking and continuous exploration to write a vision, strategy, and roadmap, and you work with architects and RTEs to keep ARTs pointed at the same outcomes. Completing the course is what makes you eligible for the APM exam.",
    lede: "APM and LPM are the pair companies use when product and portfolio have to move together.",
    next: [
      {
        href: "/courses/lean-portfolio-management",
        name: "SAFe LPM",
        forWho: "If you now need lean budgets and portfolio flow around that product work.",
      },
      {
        href: "/courses/product-owner-manager",
        name: "SAFe POPM",
        forWho: "If POs on the ART still need the team-level product cert.",
      },
    ],
  },
  "advanced-scrum-master": {
    summary:
      "Elevate your Scrum Master impact by fostering high-performing teams that collaborate seamlessly within the Agile Release Train. This certification helps you improve flow, create high-performing teams, and build strong conflict management skills so the train stays aligned.\n\nLeverage AI to eliminate administrative bottlenecks and focus on high-impact team facilitation. You will gain the advanced tools needed to optimize flow, resolve multi-team conflict, and support relentless improvement across the ART.",
    lede: "After SASM, most people either deepen architecture collaboration or stay on the facilitation track with their teams.",
    next: [
      {
        href: "/courses/safe-for-architects",
        name: "SAFe for Architects",
        forWho: "If you work the architectural runway with ARTs and Solution Trains.",
      },
      {
        href: "/courses/scrum-master",
        name: "SAFe Scrum Master",
        forWho: "If teammates still need the SSM foundation you already have.",
      },
    ],
  },
  "safe-for-teams": {
    summary:
      "This class is how a whole team learns to sit on an Agile Release Train together. You write stories, split features, plan and run iterations, and line that work up to the PI. Completing the course is what makes you eligible for the SAFe Practitioner exam.",
    lede: "Once the team shares the language, the usual next certs are the role seats: Scrum Master or POPM.",
    next: [
      {
        href: "/courses/scrum-master",
        name: "SAFe Scrum Master",
        forWho: "If you facilitate the team after this class.",
      },
      {
        href: "/courses/product-owner-manager",
        name: "SAFe POPM",
        forWho: "If you own the backlog for that same ART.",
      },
    ],
  },
  devops: {
    summary:
      "This class is how people who build and run the system get a working Continuous Delivery Pipeline. You map the value stream, find the delays, and practice continuous exploration, integration, and deployment. Completing the course is what makes you eligible for the SAFe DevOps exam.",
    lede: "DevOps usually sits next to the team and architecture classes, not instead of them.",
    next: [
      {
        href: "/courses/scrum-master",
        name: "SAFe Scrum Master",
        forWho: "If you also facilitate delivery on the ART.",
      },
      {
        href: "/courses/safe-for-architects",
        name: "SAFe for Architects",
        forWho: "If your next problem is runway and Solution Intent, not only the pipeline.",
      },
    ],
  },
  "safe-for-architects": {
    summary:
      "This class is for system, solution, and enterprise architects who have to keep architecture pointed at the same outcomes as the business. You plan architectural runway, work Solution Intent, and lead architecture through PI Planning and Lean-Agile transformation. Completing the course is what makes you eligible for the SAFe Architect exam.",
    lede: "Architects often pair this with LPM when architecture and funding have to move on the same portfolio.",
    next: [
      {
        href: "/courses/lean-portfolio-management",
        name: "SAFe LPM",
        forWho: "If you now sit with portfolio on epics, enablers, and lean budgets.",
      },
      {
        href: "/courses/leading-safe",
        name: "Leading SAFe",
        forWho: "If you still need the Agilist foundation before architecture depth.",
      },
    ],
  },
  "release-train-engineer": {
    summary:
      "This class is how you run an Agile Release Train after the planning weekend: servant leadership, coaching, and the operating cadence of the ART. You facilitate PI Planning, manage dependencies and risks, and keep leaders, teams, and Scrum Masters aligned through the PI. Completing the course is what makes you eligible for the RTE exam.",
    lede: "After RTE, the usual next step is either portfolio funding or making sure ART leaders share the same SAFe foundation.",
    next: [
      {
        href: "/courses/lean-portfolio-management",
        name: "SAFe LPM",
        forWho: "If you now sit with the PMO on lean budgets, epics, and portfolio flow.",
      },
      {
        href: "/courses/leading-safe",
        name: "Leading SAFe",
        forWho: "If leaders on the ART still need the Agilist foundation.",
      },
    ],
  },
  "ai-driven-scrum-master": {
    summary:
      "This class rebuilds the Scrum Master week with AI. Day 1 is skills: judgment, prompting, sprint intelligence, every event, backlog quality, and coaching. Day 2 is reusable skills, automated workflows, and a capstone — you leave with a working AI Scrum Master system and the AI-Driven Scrum Master™ certification, issued through Accredible. There is no exam.",
    lede: "After this class, the next step is either official SAFe Scrum Master or taking the automations further.",
    next: [
      {
        href: "/courses/scrum-master",
        name: "SAFe Scrum Master",
        forWho: "If you still need the official SSM credential for an Agile Release Train.",
      },
      {
        href: "/courses/ai-workflow-automation",
        name: "AI Workflow Automation",
        forWho: "If you want to push the automations from class into a full business workflow.",
      },
      {
        href: "/courses/advanced-scrum-master",
        name: "SAFe Advanced Scrum Master",
        forWho: "If you already coach multiple teams and want the SASM credential next.",
      },
    ],
  },
  ...AI_CAREER,
};

export const CATALOG_LANDING: Record<string, CatalogLandingContent> = {
  "product-owner-manager": popm,
  "leading-safe": leadingSafe,
  "scrum-master": scrumMaster,
  "lean-portfolio-management": lpm,
  "agile-product-management": apm,
  "safe-for-architects": architects,
  "safe-for-teams": safeForTeams,
  devops,
  "advanced-scrum-master": sasm,
  "release-train-engineer": rte,
  "value-stream-mapping": vsm,
  "responsible-ai": responsibleAi,
  "ai-driven-scrum-master": aiDrivenScrumMaster,
  ...AI_CATALOG_LANDING,
};

const EXAM_DETAILS: Record<string, NonNullable<CatalogLandingContent["examDetails"]>> = {
  "leading-safe": {
    prerequisites:
      "There are no formal prerequisites or eligibility requirements to become a SAFe® Agilist. However, familiarity and experience with Agile concepts and environments are recommended.",
    format: safeExamFormat({ durationMinutes: 90, questions: 45, passingScore: "80%" }),
  },
  "product-owner-manager": {
    prerequisites:
      "There are no formal prerequisites. A working knowledge of Agile or Scrum, and experience with product backlogs or customer requirements, is recommended but not required.",
    format: safeExamFormat({ durationMinutes: 90, questions: 45, passingScore: "82%" }),
  },
  "scrum-master": {
    prerequisites:
      "There are no formal prerequisites. A basic understanding of Scrum or Agile, and familiarity with iteration-based delivery, is recommended but not required.",
    format: safeExamFormat({ durationMinutes: 90, questions: 45, passingScore: "80%" }),
  },
  "lean-portfolio-management": {
    prerequisites:
      "There are no formal prerequisites. Familiarity with Agile and experience in product, program, or portfolio work is recommended. Leading SAFe is helpful before this class.",
    format: safeExamFormat({ questions: 45 }),
  },
  "agile-product-management": {
    prerequisites:
      "There are no formal prerequisites. A basic understanding of Agile and experience in product management or software delivery is recommended.",
    format: safeExamFormat(),
  },
  "safe-for-architects": {
    prerequisites:
      "There are no formal prerequisites. Architecture experience is recommended. Leading SAFe is helpful.",
    format: safeExamFormat(),
  },
  "safe-for-teams": {
    prerequisites:
      "There are no formal prerequisites. A basic understanding of Agile and experience on a software or delivery team is recommended.",
    format: safeExamFormat({ durationMinutes: 90, questions: 45, passingScore: "76%" }),
  },
  devops: {
    prerequisites:
      "There are no formal prerequisites. Experience in software development, testing, or IT operations is recommended.",
    format: safeExamFormat({ questions: 45 }),
  },
  "advanced-scrum-master": {
    prerequisites:
      "Experience as a Scrum Master or Agile Coach is recommended. Familiarity with SAFe and team-level delivery is expected, and SAFe Scrum Master (SSM) certification is often preferred.",
    format: safeExamFormat({ passingScore: "82%" }),
  },
  "release-train-engineer": {
    prerequisites:
      "Leading SAFe (SA) or SAFe Scrum Master (SSM) certification is recommended. Experience with Agile teams and PI Planning is helpful.",
    format: safeExamFormat({ passingScore: "82%" }),
  },
  "ai-driven-scrum-master": {
    prerequisites:
      "There are no formal prerequisites. Scrum Master or Agile facilitation experience helps. No prior AI experience is assumed.",
    format: [
      {
        highlight: "AI-Driven Scrum Master™ certification",
        after: " issued through Accredible",
      },
      {
        highlight: "No exam",
        after: ". Complete the live class and capstone",
      },
      {
        highlight: "Shareable credential",
        after: " you can add to LinkedIn",
      },
      {
        highlight: "8 PDUs",
        after: " for the 8-hour live class",
      },
    ],
  },
  ...AI_EXAM_DETAILS,
};

export function getCatalogLanding(slug: string): CatalogLandingContent {
  const content = CATALOG_LANDING[slug];
  if (!content) {
    throw new Error(`Missing catalog landing content for ${slug}`);
  }
  const career = CAREER[slug];
  const examDetails = EXAM_DETAILS[slug];
  // TODO: set lastUpdated when the page copy is confirmed.
  // Banner end lives in site-promo.ts (midnight EST, Nov 30, 2026). promoEndsAt is a separate per-course date.
  const page: CatalogLandingContent = {
    ...content,
    ...(career
      ? { summary: career.summary, careerPath: { lede: career.lede, next: career.next } }
      : {}),
    ...(examDetails ? { examDetails } : {}),
    discountStacks: true,
  };
  return { ...page, faqs: buildAeoFaqs(page) };
}
