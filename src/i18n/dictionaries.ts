/**
 * All user-facing copy. English is the source of truth for the shape:
 * `vi` must satisfy the same type, so a missing key is a compile error.
 * CV-derived text follows CV_En.pdf / CV_Vi.pdf (2026-12-04).
 */

const en = {
  meta: {
    title: "Tran Nguyen Vu Phong — Software Developer",
    description:
      "Portfolio of Tran Nguyen Vu Phong, a Software Developer in Ho Chi Minh City building and supporting admin, ERP and customer-facing web platforms.",
  },
  nav: {
    home: "Home",
    about: "About",
    projects: "Projects",
    skills: "Skills",
    contact: "Contact",
    cta: "Let's Work Together",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    switchLanguage: "Switch language",
    mainNav: "Main navigation",
    stickyNav: "Quick navigation",
    mobileNav: "Mobile navigation",
  },
  hero: {
    greeting: "HELLO, I'M TRAN NGUYEN VU PHONG",
    titleLine1: "Software",
    titleLine2: "Developer",
    subtitle: "I build web products that real users rely on.",
    description:
      "Final-year Software Engineering student with 9 months of hands-on experience at 2 companies — building features, fixing user-reported issues and shipping internal admin, ERP and customer-facing web platforms.",
    viewWork: "View My Work",
    downloadCv: "Download CV",
    scroll: "Scroll",
    stats: [
      { value: "9", label: ["Months", "Experience"] },
      { value: "2", label: ["Companies", "Worked At"] },
      { value: "10+", label: ["Issues", "Resolved"] },
    ],
    status: "Open to full-time roles",
    statusText: "Based in Ho Chi Minh City. Let's talk about how I can help your team ship.",
  },
  about: {
    eyebrow: "About Me",
    title: "A developer who speaks both business and code.",
    paragraphs: [
      "I'm a final-year Software Engineering student at Sai Gon University with 9 months of hands-on experience at 2 companies, supporting and building internal admin systems, ERP and customer-facing web platforms.",
      "My strength is the space between users and engineering: clarifying requirements, reproducing and fixing reported issues, running UAT before release and writing guides so people can use new features on their own.",
    ],
    facts: [
      { label: "Location", value: "Ho Chi Minh City" },
      { label: "Education", value: "Software Engineering, Sai Gon University" },
      { label: "Experience", value: "9 months · 2 companies" },
      { label: "Languages", value: "English — technical reading & writing" },
    ],
    strengthsTitle: "What I bring",
    strengths: [
      "Requirement clarification",
      "Bug reproduction & root-cause analysis",
      "UAT on staging",
      "User guide writing",
    ],
    experienceTitle: "Experience",
    experience: [
      {
        role: "Full-Stack Developer",
        company: "ACTA",
        period: "Sep 2026 – Nov 2026",
        location: "Ho Chi Minh City",
        points: [
          "Resolved 10+ issues reported by operations staff and end users: reproduced each case, traced the root cause and shipped the fix.",
          "Clarified requirements with stakeholders and turned them into features on the company's web platforms and internal admin system, across 5 backend and frontend repositories.",
          "Ran UAT on the staging environment before release, verifying features against business rules and updating test cases when requirements changed.",
          "Wrote 3+ step-by-step user guides with annotated screenshots so internal staff could use new features on their own.",
          "Managed tasks in Trello and Google Sheets, used internal tools to look up data when investigating issues, and followed the team's GitLab code review and release process.",
        ],
      },
      {
        role: "Frontend Developer Intern",
        company: "Chips",
        period: "Mar 2026 – Aug 2026",
        location: "Ho Chi Minh City",
        points: [
          "Developed and improved features for 2 enterprise systems: an internal admin platform and an ERP system.",
          "Learned the underlying business processes and verified each feature against requirements before handover.",
          "Collaborated with the development team through code review and source control workflows.",
        ],
      },
    ],
    educationTitle: "Education",
    education: {
      school: "Sai Gon University",
      degree: "Engineering Degree in Software Engineering",
      period: "Sep 2022 – Mar 2027",
    },
  },
  projects: {
    eyebrow: "Selected Work",
    title: "Projects I've built.",
    intro: "A capstone built with a team and a full-stack app built end to end on my own.",
    roleLabel: "Role",
    teamLabel: "Team",
    techLabel: "Technologies",
    highlightsLabel: "Highlights",
    viewCode: "View Code",
    privateRepo: "Team project · source not public",
    items: [
      {
        id: "unirag",
        name: "UniRAG",
        tag: "Capstone Project",
        year: "2026",
        role: "Frontend Developer",
        team: "Team project",
        summary:
          "RAG application for academic advisory, supporting document management and question answering over Vietnamese academic documents.",
        points: [
          "Built the React and TypeScript frontend for document management and the question-answering interface.",
          "Integrated the UI with the team's backend services.",
        ],
        metrics: ["RAG pipeline", "Vietnamese documents", "Q&A interface"],
        tech: ["React", "TypeScript", "Spring Boot", "Python", "gRPC", "PostgreSQL", "Qdrant", "Gemini", "Docker"],
      },
      {
        id: "music-app",
        name: "Music App",
        tag: "Full-stack Platform",
        year: "May 2025 – Apr 2026",
        role: "Full-stack Developer",
        team: "Solo · 1 person",
        summary:
          "Full-stack music streaming platform with a custom audio player, playlists, authentication and an admin analytics dashboard.",
        points: [
          "Built 12+ RESTful API endpoints covering songs, albums, playlists, authentication and admin analytics, plus a custom audio player with queue management.",
          "Migrated the data layer from MongoDB to PostgreSQL, modeling 4 relational entities with Prisma ORM; integrated Clerk role-based authorization and Cloudinary uploads for admin content management.",
          "Containerized 3 services (frontend, backend, PostgreSQL) with Docker Compose for consistent local development.",
        ],
        metrics: ["12+ API endpoints", "4 relational entities", "3 Docker services"],
        tech: ["React", "TypeScript", "Node.js", "Express.js", "PostgreSQL", "Prisma ORM", "Tailwind CSS", "Zustand", "Clerk", "Cloudinary", "Docker"],
      },
    ],
  },
  skills: {
    eyebrow: "Skills",
    title: "My technical toolkit.",
    groups: [
      {
        id: "proficient",
        title: "Proficient",
        items: ["JavaScript", "TypeScript", "React", "Next.js", "Node.js", "RESTful API", "PostgreSQL", "Git"],
      },
      {
        id: "familiar",
        title: "Familiar",
        items: ["Angular", "NestJS", "Express.js", "Prisma ORM", "MySQL", "Tailwind CSS"],
      },
      {
        id: "support",
        title: "Support & Testing",
        items: ["UAT", "Requirement Clarification", "Bug Reproduction & Reporting", "User Guide Writing"],
      },
      {
        id: "tools",
        title: "Tools",
        items: ["Trello", "Google Sheets", "Postman", "GitLab", "GitHub", "Docker"],
      },
      {
        id: "soft",
        title: "Soft Skills",
        items: ["Communication", "Problem-solving", "Collaboration", "Time Management", "Fast Learning"],
      },
      {
        id: "languages",
        title: "Languages",
        items: ["English — reading and writing technical documentation"],
      },
    ],
  },
  contact: {
    eyebrow: "Contact",
    title: "Let's build something together.",
    intro:
      "I'm open to full-time roles. Send me a message and I'll get back to you as soon as I can.",
    emailLabel: "Email",
    githubLabel: "GitHub",
    locationLabel: "Location",
    location: "Ho Chi Minh City, Vietnam",
    copy: "Copy email",
    copied: "Copied!",
    form: {
      name: "Your name",
      email: "Your email",
      message: "Message",
      namePlaceholder: "Jane Doe",
      emailPlaceholder: "jane@company.com",
      messagePlaceholder: "Tell me about the role or project…",
      submit: "Send Message",
      sending: "Sending…",
      success: "Thanks! Your message has been sent. I'll reply soon.",
      errors: {
        name: "Please enter your name.",
        email: "Please enter a valid email address.",
        message: "Please write at least 10 characters.",
        generic: "Something went wrong. Please try again or email me directly.",
        unavailable: "The form is not available right now. Please email me directly.",
        rateLimited: "Too many messages in a short time. Please wait a few minutes or email me directly.",
      },
    },
  },
  footer: {
    rights: "All rights reserved.",
    builtWith: "Built with Next.js",
    backToTop: "Back to top",
  },
};

export type Dictionary = typeof en;

const vi: Dictionary = {
  meta: {
    title: "Trần Nguyễn Vũ Phong — Software Developer",
    description:
      "Portfolio của Trần Nguyễn Vũ Phong, Software Developer tại TP. Hồ Chí Minh, xây dựng và hỗ trợ hệ thống quản trị, ERP và nền tảng web cho khách hàng.",
  },
  nav: {
    home: "Trang chủ",
    about: "Giới thiệu",
    projects: "Dự án",
    skills: "Kỹ năng",
    contact: "Liên hệ",
    cta: "Hợp tác cùng tôi",
    openMenu: "Mở menu",
    closeMenu: "Đóng menu",
    switchLanguage: "Đổi ngôn ngữ",
    mainNav: "Điều hướng chính",
    stickyNav: "Điều hướng nhanh",
    mobileNav: "Điều hướng trên di động",
  },
  hero: {
    greeting: "XIN CHÀO, TÔI LÀ TRẦN NGUYỄN VŨ PHONG",
    titleLine1: "Software",
    titleLine2: "Developer",
    subtitle: "Tôi xây dựng sản phẩm web mà người dùng thật tin dùng.",
    description:
      "Sinh viên năm cuối ngành Kỹ thuật Phần mềm, có 9 tháng kinh nghiệm thực tế tại 2 công ty — phát triển tính năng, xử lý lỗi người dùng báo và triển khai hệ thống quản trị nội bộ, ERP cùng nền tảng web cho khách hàng.",
    viewWork: "Xem dự án",
    downloadCv: "Tải CV",
    scroll: "Cuộn",
    stats: [
      { value: "9", label: ["Tháng", "Kinh nghiệm"] },
      { value: "2", label: ["Công ty", "Đã làm việc"] },
      { value: "10+", label: ["Lỗi", "Đã xử lý"] },
    ],
    status: "Sẵn sàng cho vị trí full-time",
    statusText: "Hiện ở TP. Hồ Chí Minh. Hãy trao đổi để xem tôi có thể giúp đội ngũ của bạn thế nào.",
  },
  about: {
    eyebrow: "Giới thiệu",
    title: "Lập trình viên hiểu cả nghiệp vụ lẫn kỹ thuật.",
    paragraphs: [
      "Tôi là sinh viên năm cuối ngành Kỹ thuật Phần mềm tại Trường Đại học Sài Gòn, có 9 tháng kinh nghiệm thực tế tại 2 công ty, hỗ trợ và xây dựng hệ thống quản trị nội bộ, ERP và nền tảng web cho khách hàng.",
      "Thế mạnh của tôi là làm cầu nối giữa người dùng và đội kỹ thuật: làm rõ yêu cầu, tái hiện và xử lý lỗi, thực hiện UAT trước khi phát hành và viết tài liệu hướng dẫn để mọi người tự dùng được tính năng mới.",
    ],
    facts: [
      { label: "Nơi ở", value: "TP. Hồ Chí Minh" },
      { label: "Học vấn", value: "Kỹ thuật Phần mềm, ĐH Sài Gòn" },
      { label: "Kinh nghiệm", value: "9 tháng · 2 công ty" },
      { label: "Ngoại ngữ", value: "Tiếng Anh — đọc và viết tài liệu kỹ thuật" },
    ],
    strengthsTitle: "Điểm mạnh",
    strengths: [
      "Làm rõ yêu cầu",
      "Tái hiện lỗi & tìm nguyên nhân gốc",
      "UAT trên môi trường staging",
      "Viết tài liệu hướng dẫn",
    ],
    experienceTitle: "Kinh nghiệm làm việc",
    experience: [
      {
        role: "Full-Stack Developer",
        company: "ACTA",
        period: "09/2026 – 11/2026",
        location: "TP. Hồ Chí Minh",
        points: [
          "Xử lý 10+ lỗi và yêu cầu từ bộ phận vận hành và người dùng: tái hiện lỗi, tìm nguyên nhân gốc và triển khai bản sửa.",
          "Làm rõ yêu cầu với các bên liên quan và triển khai thành tính năng trên nền tảng web và hệ thống quản trị nội bộ, trên 5 kho mã nguồn backend và frontend.",
          "Thực hiện UAT trên môi trường staging trước khi phát hành: kiểm tra tính năng theo quy tắc nghiệp vụ, cập nhật kịch bản kiểm thử khi yêu cầu thay đổi.",
          "Viết 3+ tài liệu hướng dẫn thao tác từng bước, kèm ảnh chụp màn hình có chú thích, giúp nhân viên nội bộ tự sử dụng tính năng mới.",
          "Quản lý công việc trên Trello và Google Sheets, dùng công cụ nội bộ để tra cứu dữ liệu khi điều tra lỗi, tuân thủ quy trình review code và phát hành trên GitLab của đội kỹ thuật.",
        ],
      },
      {
        role: "Thực tập sinh Frontend Developer",
        company: "Chips",
        period: "03/2026 – 08/2026",
        location: "TP. Hồ Chí Minh",
        points: [
          "Phát triển và hoàn thiện tính năng cho 2 hệ thống doanh nghiệp: hệ thống quản trị nội bộ và hệ thống ERP.",
          "Tìm hiểu quy trình nghiệp vụ, kiểm tra từng tính năng theo yêu cầu trước khi bàn giao.",
          "Phối hợp cùng đội phát triển trong quy trình review code và quản lý mã nguồn.",
        ],
      },
    ],
    educationTitle: "Học vấn",
    education: {
      school: "Trường Đại học Sài Gòn",
      degree: "Kỹ sư Kỹ thuật Phần mềm",
      period: "09/2022 – 03/2027",
    },
  },
  projects: {
    eyebrow: "Dự án tiêu biểu",
    title: "Những dự án tôi đã xây dựng.",
    intro: "Một đồ án tốt nghiệp làm cùng nhóm và một ứng dụng full-stack tôi tự làm từ đầu đến cuối.",
    roleLabel: "Vai trò",
    teamLabel: "Quy mô",
    techLabel: "Công nghệ",
    highlightsLabel: "Điểm nổi bật",
    viewCode: "Xem mã nguồn",
    privateRepo: "Dự án nhóm · mã nguồn không công khai",
    items: [
      {
        id: "unirag",
        name: "UniRAG",
        tag: "Đồ án tốt nghiệp",
        year: "2026",
        role: "Frontend Developer",
        team: "Dự án nhóm",
        summary:
          "Ứng dụng RAG tư vấn học vụ: quản lý tài liệu và hỏi đáp trên tài liệu học vụ tiếng Việt.",
        points: [
          "Xây dựng giao diện React và TypeScript cho phần quản lý tài liệu và màn hình hỏi đáp.",
          "Kết nối giao diện với các dịch vụ backend của nhóm.",
        ],
        metrics: ["Pipeline RAG", "Tài liệu tiếng Việt", "Giao diện hỏi đáp"],
        tech: ["React", "TypeScript", "Spring Boot", "Python", "gRPC", "PostgreSQL", "Qdrant", "Gemini", "Docker"],
      },
      {
        id: "music-app",
        name: "Music App",
        tag: "Nền tảng full-stack",
        year: "05/2025 – 04/2026",
        role: "Full-stack Developer",
        team: "1 người",
        summary:
          "Nền tảng nghe nhạc trực tuyến full-stack với trình phát nhạc tự xây dựng, playlist, xác thực và trang thống kê quản trị.",
        points: [
          "Xây dựng 12+ RESTful API cho bài hát, album, playlist, xác thực và thống kê quản trị, kèm trình phát nhạc tự xây dựng có hàng chờ phát.",
          "Chuyển tầng dữ liệu từ MongoDB sang PostgreSQL, mô hình hóa 4 thực thể quan hệ bằng Prisma ORM; tích hợp phân quyền theo vai trò bằng Clerk và tải tệp lên Cloudinary cho trang quản trị nội dung.",
          "Đóng gói 3 dịch vụ (frontend, backend, PostgreSQL) bằng Docker Compose để môi trường phát triển luôn đồng nhất.",
        ],
        metrics: ["12+ API", "4 thực thể quan hệ", "3 dịch vụ Docker"],
        tech: ["React", "TypeScript", "Node.js", "Express.js", "PostgreSQL", "Prisma ORM", "Tailwind CSS", "Zustand", "Clerk", "Cloudinary", "Docker"],
      },
    ],
  },
  skills: {
    eyebrow: "Kỹ năng",
    title: "Bộ kỹ năng kỹ thuật của tôi.",
    groups: [
      {
        id: "proficient",
        title: "Thành thạo",
        items: ["JavaScript", "TypeScript", "React", "Next.js", "Node.js", "RESTful API", "PostgreSQL", "Git"],
      },
      {
        id: "familiar",
        title: "Đã sử dụng",
        items: ["Angular", "NestJS", "Express.js", "Prisma ORM", "MySQL", "Tailwind CSS"],
      },
      {
        id: "support",
        title: "Hỗ trợ & Kiểm thử",
        items: ["UAT", "Làm rõ yêu cầu", "Tái hiện & báo cáo lỗi", "Viết tài liệu hướng dẫn"],
      },
      {
        id: "tools",
        title: "Công cụ",
        items: ["Trello", "Google Sheets", "Postman", "GitLab", "GitHub", "Docker"],
      },
      {
        id: "soft",
        title: "Kỹ năng mềm",
        items: ["Giao tiếp", "Giải quyết vấn đề", "Làm việc nhóm", "Quản lý thời gian", "Học hỏi nhanh"],
      },
      {
        id: "languages",
        title: "Ngoại ngữ",
        items: ["Tiếng Anh — đọc và viết tài liệu kỹ thuật"],
      },
    ],
  },
  contact: {
    eyebrow: "Liên hệ",
    title: "Cùng nhau xây dựng điều gì đó.",
    intro:
      "Tôi đang tìm vị trí full-time. Hãy gửi tin nhắn, tôi sẽ phản hồi sớm nhất có thể.",
    emailLabel: "Email",
    githubLabel: "GitHub",
    locationLabel: "Địa điểm",
    location: "TP. Hồ Chí Minh, Việt Nam",
    copy: "Sao chép email",
    copied: "Đã sao chép!",
    form: {
      name: "Họ tên",
      email: "Email của bạn",
      message: "Nội dung",
      namePlaceholder: "Nguyễn Văn A",
      emailPlaceholder: "ban@congty.com",
      messagePlaceholder: "Chia sẻ về vị trí hoặc dự án…",
      submit: "Gửi tin nhắn",
      sending: "Đang gửi…",
      success: "Cảm ơn bạn! Tin nhắn đã được gửi, tôi sẽ phản hồi sớm.",
      errors: {
        name: "Vui lòng nhập họ tên.",
        email: "Vui lòng nhập email hợp lệ.",
        message: "Vui lòng viết ít nhất 10 ký tự.",
        generic: "Đã có lỗi xảy ra. Vui lòng thử lại hoặc gửi email trực tiếp cho tôi.",
        unavailable: "Form tạm thời chưa hoạt động. Vui lòng gửi email trực tiếp cho tôi.",
        rateLimited: "Bạn đã gửi quá nhiều tin trong thời gian ngắn. Vui lòng đợi vài phút hoặc gửi email trực tiếp cho tôi.",
      },
    },
  },
  footer: {
    rights: "Bảo lưu mọi quyền.",
    builtWith: "Xây dựng bằng Next.js",
    backToTop: "Lên đầu trang",
  },
};

export const dictionaries = { en, vi } as const;
export type Locale = keyof typeof dictionaries;
export const LOCALES: Locale[] = ["en", "vi"];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_STORAGE_KEY = "portfolio-locale";
