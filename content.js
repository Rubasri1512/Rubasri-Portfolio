/* ============================================================
   RUBASRI S — Portfolio Content Data
   ============================================================ */
const heroContent = {
  nav: [
    { label: "HOME", href: "#top", active: true },
    { label: "ABOUT", href: "#about" },
    { label: "EDUCATION", href: "#education" },
    { label: "PROJECTS", href: "#projects" },
    { label: "EXPERIENCE", href: "#experience" },
    { label: "SKILLS", href: "#skills" },
    { label: "LEADERSHIP", href: "#leadership" },
    { label: "CERTIFICATIONS", href: "#certifications" },
    { label: "CONTACT", href: "#contact" },
  ],

  cta: { label: "Let’s Talk", href: "#contact" },

  headline: "RUBASRI S",
  role: ["COMPUTER SCIENCE", "ENGINEERING STUDENT"],
  meta: ["JAVA", "PYTHON", "JAVASCRIPT", "REACT.JS", "MYSQL"],

  notification: {
    name: "RUBASRI S",
    time: "now",
    lead: "Computer Science Engineering Student",
    message: "Building intelligent applications and practical software solutions.",
  },

  section2: {
    sideLeft: ["SOFTWARE", "DEVELOPER."],
    sideRight: ["CODE.", "CURIOSITY."],
  },

  /* My Works — Selected Works / Projects */
  works: {
    brand: "RUBASRI S — PORTFOLIO",
    projects: [
      {
        key: "fraud-detection",
        name: "Financial Fraud Detection System",
        img: "assets/work-fraud.jpg",
        w: 600,
        h: 400,
        cat: "AI · MACHINE LEARNING · FULL-STACK",
        year: "2025",
        accent: "#ff5a1f",
        title: "Full-stack AI fraud detection platform that flags suspicious transactions in real time using machine learning models (Random Forest, Isolation Forest, XGBoost) with an analytics dashboard & explainable AI insights.",
        tech: ["React.js", "Flask (Python)", "MySQL", "Random Forest", "Isolation Forest", "XGBoost"],
        highlights: ["AI", "Machine Learning", "Fraud Detection", "Real-Time Analysis", "Analytics Dashboard", "Explainable AI"]
      },
      {
        key: "ai-partner",
        name: "AI Personal Partner for Work and Emotional Wellness",
        img: "assets/work-aipartner.jpg",
        w: 600,
        h: 400,
        cat: "AI · COMPUTER VISION · WEB APP",
        year: "2025",
        accent: "#4da3ff",
        title: "Interactive AI web application with assistant features for work and wellness support, using TensorFlow.js and webcam-based computer vision interaction.",
        tech: ["JavaScript", "TensorFlow.js", "Webcam API"],
        highlights: ["AI", "TensorFlow.js", "Webcam API", "Interactive Assistant", "Web Application"]
      },
      {
        key: "bus-booking",
        name: "BUS BOOKING SYSTEM",
        img: "assets/work-busbooking.jpg",
        w: 600,
        h: 400,
        cat: "JAVA · DESKTOP APPLICATION · DATABASE",
        year: "2025",
        accent: "#a8e063",
        title: "Developed a Java Swing desktop application for bus ticket booking, route search, and real-time seat availability checking. Built an admin panel for passenger and booking management backed by MySQL via JDBC.",
        tech: ["Java", "Java Swing", "JDBC", "MySQL"],
        highlights: ["BUS BOOKING", "ROUTE SEARCH", "SEAT AVAILABILITY", "ADMIN PANEL", "DATABASE MANAGEMENT"]
      }
    ],
  },

  /* BIG ROBOT Section */
  bigRobot: {
    labels: { left: "Computer Science Student", right: "Software & Intelligent Systems" },
    eyebrow: "The Mind",
    titleLines: ["Building software that is", "intelligent, efficient & impactful."],
    description: "Driven by curiosity to understand core concepts, build systems from scratch, and solve practical real-world problems.",
    hint: "Scroll to explore project philosophies.",

    techIdeas: [
      {
        no: "01",
        title: "Financial Fraud Detection",
        description: "Built a full-stack AI fraud detection platform flagging suspicious transactions in real time using ML models with analytics dashboard and explainable AI insights.",
        tags: ["React.js", "Flask", "MySQL", "Random Forest", "Isolation Forest", "XGBoost"],
      },
      {
        no: "02",
        title: "AI Personal Partner",
        description: "Built an AI web app with an interactive assistant for work and wellness support, leveraging TensorFlow.js and webcam interaction.",
        tags: ["JavaScript", "TensorFlow.js", "Webcam API", "AI/ML", "Web App"],
      },
      {
        no: "03",
        title: "Bus Booking System",
        description: "Developed a Java Swing desktop app with real-time seat availability checking, route search, and an admin management panel backed by MySQL.",
        tags: ["Java", "Java Swing", "JDBC", "MySQL", "Desktop App"],
      }
    ],
  },

  /* EDITORIAL / SKILLS section */
  editorial: {
    eyebrow: "Technical Stack",
    statement: ["Code is my medium.", "Curiosity is my engine."],
    note: "Focused on building robust software, intelligent applications, and clean user experiences.",
   skills: {
  title: "TECHNICAL SKILLS",

  groups: [
    {
      name: "CORE JAVA",
      description: "Core Java, OOP, logic building and software development fundamentals.",
      items: ["Java", "Python", "JavaScript"],
    },

    {
      name: "FRONTEND",
      description: "Front-end development, responsive interfaces and modern web technologies.",
      items: ["HTML", "CSS", "React.js"],
    },

    {
      name: "DATABASE",
      description: "Relational databases, SQL queries and data modeling.",
      items: ["MySQL"],
    },

    {
      name: "DEVELOPER TOOLS",
      description: "Version control, API testing and modern developer tools.",
      items: ["Git", "GitHub", "Postman"],
    },

    {
      name: "PROFESSIONAL SKILLS",
      description: "Leadership, communication, teamwork and problem solving.",
      items: [
        "Leadership",
        "Communication",
        "Teamwork",
        "Problem Solving",
        "Time Management",
        "Adaptability"
      ],
    }
  ],
},
    mindset: {
      title: "LEARN → BUILD → IMPROVE",
      lines: [
        "I learn by building.",
        "I build by experimenting.",
        "I improve by understanding what works and what doesn't.",
      ],
    },
    exploring: {
      title: "Currently Exploring",
      items: [
        "Building better web experiences",
        "Exploring AI and machine learning",
        "Learning full-stack development",
        "Improving Java programming",
        "Understanding software architecture",
        "Creating practical applications",
      ],
    },
    ending: {
      lines: ["STILL LEARNING.", "STILL BUILDING.", "STILL CURIOUS."],
      note: "Continuously growing as a software engineer."
    },
  },

  /* SMALL ROBOT section */
  smallRobot: {
    eyebrow: "Growth Mindset",
    titleLines: ["Always exploring,", "always learning."],
    description: "A driven computer science student constantly refining technical capabilities and engineering concepts.",
    note: "Move your cursor to interact",
  },

  /* FOOTER */
  footer: {
    eyebrow: "07 \u00A0 LET'S CONNECT",
    headline: ["LET'S BUILD", "SOMETHING GREAT."],
    line: "I'm interested in software development opportunities, internships, collaborations, and building meaningful technology solutions.",
    email: "srubasri2006@gmail.com",
    emailLabel: "Get In Touch",
    columns: [
      {
        title: "Navigation",
        items: [
          { label: "HOME", href: "#top" },
          { label: "ABOUT", href: "#about" },
          { label: "EDUCATION", href: "#education" },
          { label: "PROJECTS", href: "#projects" },
          { label: "EXPERIENCE", href: "#experience" },
        ],
      },
      {
        title: "Details",
        items: [
          { label: "SKILLS", href: "#skills" },
          { label: "LEADERSHIP", href: "#leadership" },
          { label: "CERTIFICATIONS", href: "#certifications" },
          { label: "CONTACT", href: "#contact" },
        ],
      },
    ],
    social: [
      { label: "LinkedIn", href: "https://linkedin.com/in/rubasris" },
      { label: "GitHub", href: "https://github.com/Rubasri1512" },
      { label: "View Resume", href: "assets/RUBASRI_RESUME.pdf" },
    ],
    legal: "© 2026 RUBASRI S",
    note: "Computer Science Engineering Student • Building with code and curiosity.",
    backToTop: "Back to top",
  },

  /* ABOUT ME */
  about: {
    boxes: {
      who:   { title: "Who I Am",   sub: "RUBASRI S — CS Engineering Student" },
      what:  { title: "What I Do",  sub: "Java · Python · React.js · MySQL" },
      think: { title: "How I Think", sub: "LEARN → BUILD → IMPROVE" },
    },
    views: {
      who: {
        eyebrow: "Who I Am",
        head: "RUBASRI S",
        text: "A curious and driven engineering student who enjoys building things from the ground up and learning by doing. I like taking on new challenges, working well with others, and constantly growing both personally and professionally.",
      },
      what: {
        eyebrow: "What I Do",
        head: "Building Intelligent Applications.",
        text: "Building intelligent applications and practical software solutions using Java, Python, JavaScript, React.js, and MySQL.",
      },
      think: {
        eyebrow: "How I Think",
        head: "LEARN → BUILD → IMPROVE",
        text: "I learn by building. I build by experimenting. I improve by understanding what works and what doesn't.",
      },
    },
  },
};
