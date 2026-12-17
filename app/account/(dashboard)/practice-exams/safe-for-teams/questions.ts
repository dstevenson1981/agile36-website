export type SafeForTeamsQuestion = {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
};

/**
 * AI-Empowered SAFe Practitioner (SAFe for Teams) Pro practice exam.
 * 45 questions from the study guide. correctIndex follows the quick answer key.
 */
export const SAFE_FOR_TEAMS_QUESTIONS: SafeForTeamsQuestion[] = [
  {
    id: 1,
    question:
      "Which of the following statements describes the balance between emergent design and intentional architecture when building in quality?",
    options: [
      "It is required for speed of value delivery and Solution Intent",
      "It is required for implementation speed and maturity",
      "It is required for speed of development and maintainability",
      "It is required for backlog speed and designed refinement",
    ],
    correctIndex: 2,
  },
  {
    id: 2,
    question: "Which of the following events does SAFe recommend running regularly throughout the PI?",
    options: ["Design Sync", "ART Sync", "Product Sync", "Business Owner Sync"],
    correctIndex: 1,
  },
  {
    id: 3,
    question: "You have a complex request (e.g., build a project plan with multiple constraints). Which technique is most appropriate?",
    options: ["Use Examples", "Critique Reasoning", "Add Data", "Divide into Steps"],
    correctIndex: 3,
  },
  {
    id: 4,
    question: 'Which ART event is part of the "Adjust" phase of Plan-Do-Check-Adjust?',
    options: ["Coach Sync", "PO Sync", "Inspect and Adapt", "System Demo"],
    correctIndex: 2,
  },
  {
    id: 5,
    question:
      "The Scrum Master/Team Coach wants to establish a team's initial capacity. The team has two testers, three developers, one full-time Scrum Master/Team Coach, and a Product Owner split between two teams. What is their capacity before calculating for time off?",
    options: ["52", "40", "32", "48"],
    correctIndex: 1,
  },
  {
    id: 6,
    question: "Which of the following types of work is found within the Agile Team Backlog?",
    options: ["User Stories", "Capabilities", "Epics", "Features"],
    correctIndex: 0,
  },
  {
    id: 7,
    question: "What is the purpose of SAFe Discipline Assessments?",
    options: [
      "Improve areas of teamwork and quality practices",
      "Score and improve organization and alignment",
      "Identify specific practices for potential improvement",
      "Evaluate the Agile Teams delivery execution",
    ],
    correctIndex: 2,
  },
  {
    id: 8,
    question: "What is one of the two specialized roles on an Agile Team?",
    options: ["Release Train Engineer", "Product Owner", "Architect", "Product Manager"],
    correctIndex: 1,
  },
  {
    id: 9,
    question: "What is the purpose of building a continuous delivery pipeline?",
    options: [
      "To deliver new functionality more frequently than with traditional processes",
      "To identify key stakeholders within the system architecture",
      "To prioritize system stability over development speed",
      "To prioritize development speed over system stability",
    ],
    correctIndex: 0,
  },
  {
    id: 10,
    question: "Which statement best describes Generative AI?",
    options: [
      "It creates new content based on learned patterns",
      "It predicts numeric outcomes",
      "It classifies existing data",
      "It encrypts information",
    ],
    correctIndex: 0,
  },
  {
    id: 11,
    question:
      "Which of the following SAFe Lean-Agile principles involves delivering a continuous flow of value to customers in the shortest sustainable lead time?",
    options: [
      "Apply systems thinking",
      "Take an economic view",
      "Make value flow without interruptions",
      "Decentralized decision-making",
    ],
    correctIndex: 2,
  },
  {
    id: 12,
    question: "Which data should not be entered into public AI tools?",
    options: [
      "Open-source code",
      "Public marketing copy",
      "Personally identifiable information (PII)",
      "Product descriptions",
    ],
    correctIndex: 2,
  },
  {
    id: 13,
    question: "During which of the following PI Planning activities are Business Owners asked to accept the plans?",
    options: [
      "The final plan review",
      "The draft plan review",
      "The second team breakout session",
      "The Management Review and Problem-Solving workshop",
    ],
    correctIndex: 0,
  },
  {
    id: 14,
    question: "Which of the following statements describes the Release Train Engineer role?",
    options: [
      "To serve as the coach for the ART",
      "To ensure technical integrity of all development within the ART",
      "To serve as the ART-level content authority",
      "To maintain Team Backlogs",
    ],
    correctIndex: 0,
  },
  {
    id: 15,
    question: "Who are the ART stakeholders that own, define, and prioritize the backlog?",
    options: ["Product Management", "Business Owners", "System Team", "Shared Services"],
    correctIndex: 0,
  },
  {
    id: 16,
    question: "What is one element teams present during the draft plan review?",
    options: ["ART PI risks", "Iteration goals", "Milestones", "Planned business value"],
    correctIndex: 0,
  },
  {
    id: 17,
    question: "What are the quantitative and qualitative measurements and the problem-solving workshops a part of?",
    options: ["Inspect and Adapt Event", "Iteration Retrospective", "PI System Demo", "PI Planning"],
    correctIndex: 0,
  },
  {
    id: 18,
    question:
      "Which of the following promotes design thinking and enables the broader thinking with the intent of delighting users?",
    options: ["Release planning", "System Demos", "Story maps", "Kanban boards"],
    correctIndex: 2,
  },
  {
    id: 19,
    question:
      "Team A is writing a Story enabling book shoppers to access their shopping cart from any page on the website. Which of the following examples represents the recommended user voice format for the Story?",
    options: [
      "I am a book shopper that wants to access my shopping cart anywhere on the website",
      "As a book shopper, I want access to my shopping cart from any page, so that I can review what I am purchasing",
      "As a book shopper, I want to access my shopping cart from any page",
      "I want to view my shopping cart so I can review what I am purchasing",
    ],
    correctIndex: 1,
  },
  {
    id: 20,
    question:
      "Team A is a maintenance team that cannot always predictably plan their work. They like to meet daily to review the needs of the system and plan for how they can quickly address those needs during the workday. Which of the following SAFe Lean-Agile methods should Team A use to plan and execute their work?",
    options: ["SAFe Enabling Team", "SAFe Team Kanban", "SAFe XP Team", "SAFe Platform Team"],
    correctIndex: 1,
  },
  {
    id: 21,
    question: "What role does a human-in-the-loop play?",
    options: [
      "Replaces AI decisions",
      "Reviews and validates AI outputs",
      "Provides training data to improve the AI model",
      "Eliminates bias completely",
    ],
    correctIndex: 1,
  },
  {
    id: 22,
    question: "What improves prompt reliability across teams?",
    options: ["Model tuning", "Longer prompts", "Prompt template and standards", "Vendor tools"],
    correctIndex: 2,
  },
  {
    id: 23,
    question: "Which of the following is an output of the PI Planning process?",
    options: ["PI Vision", "PI Goals", "Actual PI Business Value", "PI Objectives"],
    correctIndex: 3,
  },
  {
    id: 24,
    question: "What does RAG add to an LLM solution?",
    options: [
      "Faster speed and inference",
      "Access to external sources of information",
      "Enhanced creativity",
      "Exclusive training data",
    ],
    correctIndex: 1,
  },
  {
    id: 25,
    question: "Which type of flow measures the amount of each type of work in the system?",
    options: ["Velocity", "Distribution", "Load", "Time"],
    correctIndex: 1,
  },
  {
    id: 26,
    question: "What is the purpose of an empathy map?",
    options: [
      "To identify the customer's short term performance indicators",
      "To help develop a deeper understanding of the customer",
      "To facilitate collaboration with other team members",
      "To gain deeper insight to the members of an Agile Team",
    ],
    correctIndex: 1,
  },
  {
    id: 27,
    question: 'Which of the following statements describes the concept of "shift-left"?',
    options: [
      "Run two nearly identical production environments, moving users between the two to make small changes to one or the other",
      "Move testing and validation activities earlier in the work cycle to get faster or continuous feedback",
      "Perform testing and validation activities in the production environment under real-world conditions",
      "Write tests at the end of development to capture potential failures discovered throughout the development process",
    ],
    correctIndex: 1,
  },
  {
    id: 28,
    question: "What is an example of an ART event?",
    options: ["Iteration Review", "Iteration Planning", "Coach Sync", "Backlog Refinement"],
    correctIndex: 2,
  },
  {
    id: 29,
    question: "When are System Demos generally recommended to be held?",
    options: ["At the end of the PI", "After the Iteration Review", "At the beginning of the PI", "Before the Team Demos"],
    correctIndex: 1,
  },
  {
    id: 30,
    question: "What is one common trait of Agile Teams?",
    options: [
      "They use the same iteration dates",
      "They push past delays",
      "They visualize flow",
      "They participate in weekly demos",
    ],
    correctIndex: 2,
  },
  {
    id: 31,
    question: "Agile Teams, Roadmaps, and backlogs are elements of which SAFe Discipline?",
    options: [
      "Large Solution Integration and Delivery",
      "Leadership and Culture",
      "Team and Technical Agility",
      "Lean Portfolio Management",
    ],
    correctIndex: 2,
  },
  {
    id: 32,
    question:
      "Which of the following continuous delivery pipeline aspects focuses on enabling the organization to deliver value aligned with business needs?",
    options: ["Continuous Ideation", "Release on Demand", "Continuous Integration", "Continuous Deployment"],
    correctIndex: 1,
  },
  {
    id: 33,
    question: "What is one of the Lean Thinking Principles?",
    options: [
      "Make value flow without interruptions",
      "Working software over comprehensive documentation",
      "Individuals and Iterations over processes and tools",
      "Responding to change over following a plan",
    ],
    correctIndex: 0,
  },
  {
    id: 34,
    question: "What can you build into products and solutions to enable feedback?",
    options: ["Telemetry", "AI tools", "Personas", "Predictive Analytics"],
    correctIndex: 0,
  },
  {
    id: 35,
    question: "Which of the following roles act as proxies for the customer in representing their needs to the teams?",
    options: ["Product roles", "Executive roles", "Developer roles", "Architecture roles"],
    correctIndex: 0,
  },
  {
    id: 36,
    question: "What is one of the Product Owner's responsibilities?",
    options: [
      "To manage and prioritize the Team Backlog",
      "To facilitate team meetings and drive Agile behavior",
      "To foster adoption of Agile technical practices",
      "To foster normalized estimating within the team",
    ],
    correctIndex: 0,
  },
  {
    id: 37,
    question:
      'Which of the following work types is defined as "a short description of a small piece of desired functionality written in the user\'s language"?',
    options: ["User Feature", "User Story", "User Criteria", "User Requirement"],
    correctIndex: 1,
  },
  {
    id: 38,
    question: "Which of the following basic quality practices applies to all teams?",
    options: ["Rapid prototyping", "Modeling and simulation", "Agile architecture", "Collective ownership"],
    correctIndex: 3,
  },
  {
    id: 39,
    question: "What is one key component of a Feature?",
    options: ["Release plan", "Benefit hypothesis", "Business plan", "Key stakeholders"],
    correctIndex: 1,
  },
  {
    id: 40,
    question: "Why is it important to include context within an AI prompt?",
    options: [
      "It provides the AI with clear goals",
      "It gives the AI information it may not already know",
      "It controls response length",
      "It puts guardrails on the AI's creativity",
    ],
    correctIndex: 1,
  },
  {
    id: 41,
    question: 'Which of the following principles includes "working software is the primary measure of progress"?',
    options: ["Lean Thinking", "Lean Portfolio Management", "Agile Product Delivery", "Agile Manifesto"],
    correctIndex: 3,
  },
  {
    id: 42,
    question: 'Why is it important to spend time "in the zone"?',
    options: [
      "To reduce queue lengths",
      "To maximize ideal productivity time",
      "To make work in process visible",
      "To refine productive collaboration",
    ],
    correctIndex: 1,
  },
  {
    id: 43,
    question: "Which action best reduces risk when introducing AI into a workflow?",
    options: ["Increasing autonomy", "Fully automating tasks", "Structuring prompts", "Ensuring there is a human-in-the-loop"],
    correctIndex: 3,
  },
  {
    id: 44,
    question:
      "Which of the following team-level events does SAFe recommend running on a cadence during the PI for SAFe Scrum Teams?",
    options: ["Portfolio Review", "Iteration Review", "Portfolio Demo", "Iteration Demo"],
    correctIndex: 1,
  },
  {
    id: 45,
    question: "What is the purpose of the Iteration review?",
    options: [
      "To forecast where work is estimated for the upcoming PIs",
      "To identify where there is too much work in the system",
      "To work on solutions for backlog items",
      "To measure the team's progress",
    ],
    correctIndex: 3,
  },
];
