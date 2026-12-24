const navLinks = [
    {
        id: 1,
        name: "Projects",
        type: "finder",
    },
    {
        id: 2,
        name: "Experience",
        type: "experience",
    },
    {
        id: 3,
        name: "Contact",
        type: "contact",
    },
    {
        id: 4,
        name: "Resume",
        type: "resume",
    },
    {
        id: 5,
        name: "Certifications",
        type: "certifications",
    },
];

const navIcons = [
    {
        id: 1,
        img: "/icons/wifi.svg",
    },
    {
        id: 2,
        img: "/icons/search.svg",
    },
    {
        id: 3,
        img: "/icons/user.svg",
    },
    {
        id: 4,
        img: "/icons/mode.svg",
    },
];

const dockApps = [
    {
        id: "finder",
        name: "Portfolio", // was "Finder"
        icon: "finder.png",
        canOpen: true,
    },
    {
        id: "experience",
        name: "Experience", // Time Machine
        icon: "experience.png",
        canOpen: true,
    },
    {
        id: "safari",
        name: "Articles", // was "Safari"
        icon: "safari.png",
        canOpen: true,
    },
    {
        id: "photos",
        name: "Gallery", // was "Photos"
        icon: "photos.png",
        canOpen: true,
    },
    {
        id: "contact",
        name: "Contact", // or "Get in touch"
        icon: "contact.png",
        canOpen: true,
    },
    {
        id: "terminal",
        name: "Skills", // was "Terminal"
        icon: "terminal.png",
        canOpen: true,
    },
    {
        id: "trash",
        name: "Archive", // was "Trash"
        icon: "trash.png",
        canOpen: false,
    },
];

const blogPosts = [
    {
        id: "architecture-lab",
        title: "Architecture Lab",
        url: "architectdiaries.hashnode.dev/series/architecture-lab",
        seriesLink: "https://architectdiaries.hashnode.dev/series/architecture-lab",
        accent: "#8b88ff",
        image: "/images/architecture-lab.jpg",
        description:
            "Explore the engineering behind production-grade cloud and AI systems. Detailed architecture breakdowns, greenfield deployments, reference architectures, design decisions, infrastructure patterns and enterprise AI implementations.",
        posts: [
            {
                id: 1,
                title: "Greenfield AI-Native Architecture on AWS: Designing Multi-Tenant Agent Platforms Without Vendor Lock-In",
                brief: "Build a multi-tenant, framework-agnostic agentic AI platform on AWS using Bedrock, SageMaker AI, IAM session tags, and decoupled control planes.",
                date: "Dec 20, 2026",
                readTime: "7 min",
                image: "https://cdn.hashnode.com/uploads/covers/6b262ec9eef7b602a7d95a93/8de45321-4aa7-4fd2-b72b-c67bc76063c5.png",
                link: "https://architectdiaries.hashnode.dev/greenfield-ai-native-architecture-on-aws-designing-multi-tenant-agent-platforms-without-vendor-lock-in",
            },
        ],
    },
    {
        id: "tech-radar",
        title: "Tech Radar",
        url: "architectdiaries.hashnode.dev/series/tech-radar",
        seriesLink: "https://architectdiaries.hashnode.dev/series/tech-radar",
        accent: "#38bdf8",
        image: "/images/tech-radar.jpg",
        description:
            "Discover the latest developments in Cloud Computing and AI. From product launches, model releases and emerging tools to beginner-friendly introductions, Tech Radar keeps you informed about what's new and what matters in modern technology.",
        posts: [
            {
                id: 1,
                title: "10 Battle-Tested Prompts Google Cloud Engineers Actually Use to Ship Faster",
                brief: "Discover the 10 reusable prompts Google Cloud engineering leaders rely on for PRDs, code reviews, DAG testing, and security audits.",
                date: "Dec 22, 2026",
                readTime: "7 min",
                image: "https://cdn.hashnode.com/uploads/covers/6b262ec9eef7b602a7d95a93/6ebc0d61-2207-47ef-ac77-7063aa4d789e.png",
                link: "https://architectdiaries.hashnode.dev/10-battle-tested-prompts-google-cloud-engineers-actually-use-to-ship-faster",
            },
        ],
    },
    {
        id: "tech-decoded",
        title: "Tech Decoded",
        url: "architectdiaries.hashnode.dev/series/tech-decoded",
        seriesLink: "https://architectdiaries.hashnode.dev/series/tech-decoded",
        accent: "#2dd4bf",
        image: "/images/tech-decoded.jpg",
        description:
            "Go beyond the headlines and understand how technology works. Explore clear, practical explanations of Cloud Computing, Agentic AI, LLMs, distributed systems, infrastructure and modern engineering concepts.",
        posts: [
            {
                id: 1,
                title: "Shipping AI-Generated Code Safely: Decoding Harness Guardrails, AI Evals & Human-in-the-Loop Pipelines",
                brief: "Learn how modern engineering teams use CI/CD harness guardrails, automated AI evals, and human-in-the-loop gates to ship AI-generated code safely.",
                date: "Dec 23, 2026",
                readTime: "7 min",
                image: "https://cdn.hashnode.com/uploads/covers/6b262ec9eef7b602a7d95a93/f0fc5ec3-5290-480b-8804-5653e0818148.png",
                link: "https://architectdiaries.hashnode.dev/shipping-ai-generated-code-safely-decoding-harness-guardrails-ai-evals-human-in-the-loop-pipelines",
            },
        ],
    },
];

const publications = {
    publisher: "Searce on Medium",
    series: "Beyond the GPU Default",
    posts: [
        {
            part: 1,
            title: "Running LLMs on Google TPUs",
            date: "Oct 21, 2026",
            readTime: "5 min",
            image: "https://miro.medium.com/v2/resize:fill:1200:632/g:fp:0.5:0.71/1*jhrZUDQFvqN6wbNe1jhjmA.png",
            link: "https://medium.com/searce/part-1-beyond-the-gpu-default-running-llms-on-google-tpus-8e5716c63066",
        },
        {
            part: 2,
            title: "Choosing the Right TPU Simplified",
            date: "Nov 4, 2026",
            readTime: "5 min",
            image: "https://miro.medium.com/v2/resize:fill:1200:632/g:fp:0.5:1/1*7sSZpMZ8pka2w6KKFxlSCA.png",
            link: "https://medium.com/searce/part-2-beyond-the-gpu-default-choosing-the-right-tpu-simplified-a23d2c85702c",
        },
        {
            part: 3,
            title: "Find your right chip with ChipScout",
            date: "Nov 20, 2026",
            readTime: "6 min",
            image: "https://miro.medium.com/v2/resize:fit:1200/1*9EfF-UIwaNjiJgBVuT6TzQ.png",
            link: "https://medium.com/searce/part-3-beyond-the-gpu-default-find-your-right-chip-with-chipscout-09d98b769dc6",
        },
        {
            part: 4,
            title: "Which Open Models Run on TPUs",
            date: "Dec 7, 2026",
            readTime: "6 min",
            image: "https://miro.medium.com/v2/resize:fit:1200/1*L1ak5Mau7Bq6Dcvz5TCgtg.png",
            link: "https://medium.com/searce/part-4-beyond-the-gpu-default-which-open-models-run-on-tpus-bea68321a068",
        },
    ],
};

const techStack = [
    {
        category: "Cloud",
        items: ["Azure(⭐)", "AWS(⭐⭐)", "GCP(⭐⭐⭐)"],
    },
    {
        category: "Deployment",
        items: ["Docker","GitHub", "Kubernetes", "Terraform"],
    },
    {
        category: "Agentic AI",
        items: ["GEP", "GEAP",  "Google ADK"],
    },
    {
        category: "AI Tools",
        items: ["Antigravity CLI", "Claude Code", "Harness"]
    },
    {
        category: "Agentic Workflows",
        items: ["Dynamic", "Graph", "Multi Agent"]
    }
];

// Terminal "architect" tab
const architect = {
    useCase: "your business problem",
    stages: [
        {
            stage: "Discover",
            items: ["Goal", "Users", "Constraints", "Success metric"],
        },
        {
            stage: "Design",
            items: ["Agent pattern", "Tools", "Data", "Human approval"],
        },
        {
            stage: "Build",
            items: ["Google ADK", "Gemini Enterprise"],
        },
        {
            stage: "Harden",
            items: ["Evals", "Guardrails", "IAM", "Tracing", "Cost caps"],
        },
        {
            stage: "Ship",
            items: ["Terraform", "CI/CD", "Rollback"],
        },
    ],
    output: "single, graph or multi-agent design that fits it",
    role: "AI Cloud Engineer (Forward Deployed Engineer) @ Searce",
};

const credlyBadge = (id) => `https://www.credly.com/badges/${id}`;
const credlyImage = (id, file = "image.png") =>
    `https://images.credly.com/size/340x340/images/${id}/${file}`;

// Grouped by provider; the Certifications window builds its sidebar from this
const certifications = [
    {
        id: "gcp",
        provider: "Google Cloud",
        dot: "#4285f4",
        items: [
            {
                name: "Professional Cloud Architect",
                level: "Professional",
                issued: "Oct 2026",
                expires: "Oct 2028",
                image: credlyImage("71c579e0-51fd-4247-b493-d2fa8167157a"),
                link: credlyBadge("7da6de8f-f3ae-4d76-8e65-6b1796ae023d"),
            },
            {
                name: "Generative AI Leader",
                level: "Foundational",
                issued: "May 2026",
                expires: "May 2029",
                image: credlyImage("ec23e41a-0f32-4a98-9c00-28925621b281", "blob"),
                link: credlyBadge("82960594-a1ec-400e-a68c-a927a60b1db7"),
            },
        ],
    },
    {
        id: "aws",
        provider: "AWS",
        dot: "#ff9900",
        items: [
            {
                name: "Solutions Architect – Associate",
                level: "Associate",
                issued: "Aug 2025",
                expires: "Aug 2028",
                image: credlyImage("0e284c3f-5164-4b21-8660-0d84737941bc"),
                link: credlyBadge("cbf1e721-9875-4411-84db-66365b6e2122"),
            },
            {
                name: "AI Practitioner",
                level: "Foundational",
                issued: "Jun 2025",
                expires: "Jun 2028",
                image: credlyImage("4d4693bb-530e-4bca-9327-de07f3aa2348"),
                link: credlyBadge("a73da11b-9abe-4261-b580-2e15b30b8e96"),
            },
            {
                name: "Cloud Practitioner",
                level: "Foundational",
                issued: "Aug 2024",
                expires: "Aug 2028",
                image: credlyImage("00634f82-b07f-4bbd-a6bb-53de397fc3a6"),
                link: credlyBadge("06e076c0-f4e8-4046-b079-02479f36fa06"),
            },
        ],
    },
    {
        id: "anthropic",
        provider: "Anthropic",
        dot: "#d97757",
        items: [
            {
                name: "Claude Certified Associate – Foundations",
                level: "Foundational",
                issued: "Dec 2026",
                expires: "Dec 2027",
                image: credlyImage("a6387cbd-5ac1-4894-833a-da2cbc28587e", "blob"),
                link: credlyBadge("f4a35555-1869-4870-af18-bbf7590682f4"),
            },
        ],
    },
];

const socials = [
    {
        id: 1,
        text: "GitHub",
        icon: "/icons/github.svg",
        bg: "#f4656b",
        link: "https://github.com/ShreyasLadhe",
    },
    {
        id: 2,
        text: "Blog",
        icon: "/icons/atom.svg",
        bg: "#4bcb63",
        link: "https://hashnode.com/@architectdiaries",
    },
    {
        id: 3,
        text: "LinkedIn",
        icon: "/icons/linkedin.svg",
        bg: "#05b6f6",
        link: "https://www.linkedin.com/in/shreyasladhe",
    },
];

const photosLinks = [
    {
        id: 1,
        icon: "/icons/gicon1.svg",
        title: "Library",
    },
    {
        id: 2,
        icon: "/icons/gicon2.svg",
        title: "Memories",
    },
    {
        id: 3,
        icon: "/icons/file.svg",
        title: "Places",
    },
    {
        id: 4,
        icon: "/icons/gicon4.svg",
        title: "People",
    },
    {
        id: 5,
        icon: "/icons/gicon5.svg",
        title: "Favorites",
    },
];

// Order matters: the collage in index.css places these big, tall, wide, small
const gallery = [
    {
        id: 1,
        img: "/images/shreyas1.jpeg",
        alt: "Shreyas, black and white studio portrait",
    },
    {
        id: 2,
        img: "/images/shreyas2.jpeg",
        alt: "Shreyas in a navy blazer, arms crossed",
    },
    {
        id: 3,
        img: "/images/chipscout.png",
        alt: "ChipScout availability map",
    },
    {
        id: 4,
        img: "/images/shreyas3.jpeg",
        alt: "Shreyas smiling",
    },
];

const experiences = [
    {
        id: "searce-ai",
        company: "Searce Inc",
        companyGroup: "searce",
        role: "AI Cloud Engineer",
        subtitle: "Forward Deployed Engineer",
        employmentType: "Full-Time",
        period: "Jun 2026 – Present",
        shortPeriod: "Jun '26 – Now",
        duration: "Current",
        current: true,
        accent: "#0f766e",
        progressionNote: "Promoted from Associate Cloud Engineer internship",
        summary:
            "Designing multi-region enterprise Google Cloud infrastructure and production Agentic AI workflows with human-in-the-loop governance.",
        metrics: [
            { value: "Global", label: "Enterprise GCP Deployments" },
            { value: "ADK + GEP", label: "Agentic AI Workflows" },
            { value: "HITL + IAM", label: "Governance & Guardrails" },
        ],
        highlights: [
            "Design and manage cloud infrastructure across multiple global enterprise deployments on Google Cloud.",
            "Build agentic AI workflows with Google ADK and Gemini Enterprise, with human-in-the-loop review before production release.",
            "Harden and secure enterprise cloud environments, including IAM boundaries and governance controls.",
        ],
        skills: ["Google Cloud", "Google ADK", "Gemini Enterprise", "IAM", "Terraform", "Kubernetes", "Guardrails"],
        links: [
            { label: "ChipScout in Finder", target: "finder-chipscout" },
            { label: "Searce Publications", target: "safari" },
            { label: "Certifications", target: "certifications" },
        ],
    },
    {
        id: "searce-ace",
        company: "Searce Inc",
        companyGroup: "searce",
        role: "Associate Cloud Engineer",
        subtitle: "Cloud Modernization & Hardening",
        employmentType: "Internship → Full-Time",
        period: "Dec 2025 – May 2026",
        shortPeriod: "Dec '25 – May '26",
        duration: "6 mos",
        current: false,
        accent: "#4285f4",
        progressionNote: "Converted to full-time AI Cloud Engineer",
        summary:
            "6-month enterprise Google Cloud internship focused on cloud modernization, infrastructure design, deployment, and security hardening.",
        metrics: [
            { value: "6 Months", label: "Enterprise GCP Track" },
            { value: "Full-Time", label: "Pre-Placement Conversion" },
            { value: "Security", label: "Hardening & Modernization" },
        ],
        highlights: [
            "Completed a 6-month internship on enterprise Google Cloud projects, then converted to a full-time role.",
            "Contributed to cloud modernization work covering infrastructure design, deployment, and security hardening.",
        ],
        skills: ["Google Cloud", "Cloud Architecture", "Docker", "Terraform", "Security Hardening"],
        links: [
            { label: "Certifications", target: "certifications" },
            { label: "Open Resume.pdf", target: "resume" },
        ],
    },
    {
        id: "zero-to-cloud",
        company: "Zero To Cloud",
        companyGroup: "zero-to-cloud",
        role: "Cloud Engineer Intern",
        subtitle: "AWS Well-Architected & Web Delivery",
        employmentType: "Internship",
        period: "Aug 2025 – Dec 2025",
        shortPeriod: "Aug – Dec '25",
        duration: "5 mos",
        current: false,
        accent: "#ff9900",
        summary:
            "Delivered fault-tolerant, high-availability AWS infrastructure and responsive cloud computing course platforms.",
        metrics: [
            { value: "+40%", label: "System Uptime Improved" },
            { value: "AWS WAF", label: "Well-Architected Design" },
            { value: "SEO + Mobile", label: "Responsive Course Platforms" },
        ],
        highlights: [
            "Designed and deployed responsive websites for cloud computing courses, with a focus on performance, SEO, and mobile compatibility.",
            "Delivered highly available, fault-tolerant AWS deployments aligned with the AWS Well-Architected Framework, improving uptime by 40%.",
        ],
        skills: ["AWS", "Well-Architected", "High Availability", "SEO", "Responsive Web"],
        links: [
            { label: "Tech Stack", target: "terminal" },
            { label: "Open Resume.pdf", target: "resume" },
        ],
    },
    {
        id: "f13-technologies",
        company: "F13 Technologies",
        companyGroup: "f13",
        role: "AWS Cloud Engineer",
        subtitle: "CI/CD Modernization & Intern Mentorship",
        employmentType: "Internship",
        period: "Jan 2025 – Aug 2025",
        shortPeriod: "Jan – Aug '25",
        duration: "8 mos",
        current: false,
        accent: "#f97316",
        summary:
            "Modernized AWS infrastructure and CI/CD pipelines for EmployeeOS and 2Doo while mentoring fellow intern engineering teams.",
        metrics: [
            { value: "-60%", label: "Deployment Time Cut" },
            { value: "2 Apps", label: "EmployeeOS & 2Doo" },
            { value: "Mentor", label: "Intern Sprint Evaluations" },
        ],
        highlights: [
            "Reduced deployment times by over 60% by modernizing AWS infrastructure and streamlining CI/CD pipelines.",
            "Led cloud infrastructure and application development for EmployeeOS and 2Doo, improving deployment scalability and performance.",
            "Mentored and managed fellow intern teams, running project evaluations and sprint-aligned knowledge-sharing sessions.",
        ],
        skills: ["AWS", "CI/CD", "Cloud Infrastructure", "Scalability", "Mentorship"],
        links: [
            { label: "Tech Stack", target: "terminal" },
            { label: "Open Resume.pdf", target: "resume" },
        ],
    },
];

const education = {
    institution: "IIIT Vadodara",
    degree: "BTech in Computer Science Engineering",
    period: "Dec 2022 – May 2026",
    accent: "#6366f1",
};

export {
    navLinks,
    navIcons,
    dockApps,
    blogPosts,
    publications,
    techStack,
    architect,
    certifications,
    experiences,
    education,
    socials,
    photosLinks,
    gallery,
};

const WORK_LOCATION = {
    id: 1,
    type: "work",
    name: "Work",
    icon: "/icons/work.svg",
    kind: "folder",
    children: [
        // ▶ Project 1
        {
            id: 5,
            name: "ChipScout",
            icon: "/images/folder.png",
            kind: "folder",
            position: "top-10 left-5", // icon position inside Finder
            windowPosition: "top-[5vh] left-5", // optional: Finder window position
            children: [
                {
                    id: 1,
                    name: "ChipScout Project.txt",
                    icon: "/images/txt.png",
                    kind: "file",
                    fileType: "txt",
                    position: "top-5 left-10",
                    subtitle: "Where can you run your LLM, and what will it cost?",
                    description: [
                        "ChipScout is a tool we built at Searce to compare the AI chips that Google and Amazon design themselves: Google Cloud TPUs, AWS Trainium and AWS Inferentia.",
                        "Why use it: pricing chips by hand gets slow once the question covers several regions, two clouds and a model that hasn't been chosen yet.",
                        "The Availability tab shows which regions offer each chip and the ways you can pay for it. The Cost Estimator takes your model size, payment plan and usage, then compares hourly and monthly list prices.",
                        "Prices and availability come from official public AWS and Google Cloud sources, synced weekly. No cloud account or API key needed.",
                    ],
                },
                {
                    id: 2,
                    name: "chipscout.searceinc.net",
                    icon: "/images/safari.png",
                    kind: "file",
                    fileType: "url",
                    href: "https://chipscout.searceinc.net/",
                    position: "top-10 right-20",
                },
                {
                    id: 3,
                    name: "ChipScout article",
                    icon: "/images/safari.png",
                    kind: "file",
                    fileType: "url",
                    href: "https://blog.searce.com/part-3-beyond-the-gpu-default-find-your-right-chip-with-chipscout-09d98b769dc6",
                    position: "top-60 right-20",
                },
                {
                    id: 4,
                    name: "chipscout.png",
                    icon: "/images/image.png",
                    kind: "file",
                    fileType: "img",
                    position: "top-52 right-80",
                    imageUrl: "/images/chipscout.png",
                },
            ],
        },
    ],
};

const ABOUT_LOCATION = {
    id: 2,
    type: "about",
    name: "About me",
    icon: "/icons/info.svg",
    kind: "folder",
    children: [
        {
            id: 1,
            name: "me.png",
            icon: "/images/image.png",
            kind: "file",
            fileType: "img",
            position: "top-10 left-5",
            imageUrl: "/images/shreyas1.jpeg",
        },
        {
            id: 2,
            name: "smiling-me.png",
            icon: "/images/image.png",
            kind: "file",
            fileType: "img",
            position: "top-28 right-72",
            imageUrl: "/images/shreyas2.jpeg",
        },
        {
            id: 3,
            name: "candid-me.png",
            icon: "/images/image.png",
            kind: "file",
            fileType: "img",
            position: "top-52 left-80",
            imageUrl: "/images/shreyas3.jpeg",
        },
        {
            id: 4,
            name: "about-me.txt",
            icon: "/images/txt.png",
            kind: "file",
            fileType: "txt",
            position: "top-60 left-5",
            subtitle: "Building agentic AI on the cloud",
            image: "/images/shreyas1.jpeg",
            description: [
                "Hey! I’m Shreyas 👋, an AI Cloud Engineer (Forward Deployed Engineer) at Searce.",
                "I start with the business problem, design the agent setup that fits it (single, graph or multi-agent), then build, harden and ship it.",
                "I work mostly on Google Cloud, with Google ADK and Gemini Enterprise for agents, and Docker, Kubernetes and Terraform for deployment. I also use AWS and Azure.",
                "I’m a Google Cloud Professional Cloud Architect and AWS Solutions Architect Associate, with a BTech in Computer Science Engineering from IIIT Vadodara.",
                "I write about what I learn, including the Beyond the GPU Default series on running LLMs on TPUs. At Searce we also built ChipScout, which shows where you can run an LLM on AI chips and what it costs.",
            ],
        },
    ],
};

const RESUME_LOCATION = {
    id: 3,
    type: "resume",
    name: "Resume",
    icon: "/icons/file.svg",
    kind: "folder",
    children: [
        {
            id: 1,
            name: "Resume.pdf",
            icon: "/images/pdf.png",
            kind: "file",
            fileType: "pdf",
            // you can add `href` if you want to open a hosted resume
            // href: "/your/resume/path.pdf",
        },
    ],
};

const TRASH_LOCATION = {
    id: 4,
    type: "trash",
    name: "Trash",
    icon: "/icons/trash.svg",
    kind: "folder",
    children: [],
};

export const locations = {
    work: WORK_LOCATION,
    about: ABOUT_LOCATION,
    resume: RESUME_LOCATION,
    trash: TRASH_LOCATION,
};

const INITIAL_Z_INDEX = 1000;

const createWindowState = () => ({
    isOpen: false,
    isMinimized: false,
    minimizeState: "idle", // "idle" | "minimizing" | "minimized" | "restoring"
    minimizedAt: null,
    thumbnailUrl: null,
    layoutMode: "normal", // "normal" | "tiled" | "fill" | "fullscreen"
    snapZone: null,
    restoreBounds: null,
    zIndex: INITIAL_Z_INDEX,
    data: null,
});

const WINDOW_META = {
    finder: { title: "Portfolio", icon: "/images/finder.png", minWidth: 360, minHeight: 300 },
    experience: { title: "Experience", icon: "/images/experience.png", minWidth: 400, minHeight: 340 },
    contact: { title: "Contact", icon: "/images/contact.png", minWidth: 340, minHeight: 340 },
    resume: { title: "Resume.pdf", icon: "/images/pdf.png", minWidth: 340, minHeight: 360 },
    certifications: { title: "Certifications", icon: null, badge: "award", minWidth: 360, minHeight: 320 },
    safari: { title: "Articles", icon: "/images/safari.png", minWidth: 360, minHeight: 320 },
    photos: { title: "Gallery", icon: "/images/photos.png", minWidth: 340, minHeight: 320 },
    terminal: { title: "Skills", icon: "/images/terminal.png", minWidth: 340, minHeight: 300 },
    txtfile: { title: "Text File", icon: "/images/txt.png", minWidth: 300, minHeight: 240 },
    imgfile: { title: "Image", icon: "/images/image.png", minWidth: 300, minHeight: 240 },
};

const WINDOW_CONFIG = {
    finder: createWindowState(),
    experience: createWindowState(),
    contact: createWindowState(),
    resume: createWindowState(),
    certifications: createWindowState(),
    safari: createWindowState(),
    photos: createWindowState(),
    terminal: createWindowState(),
    txtfile: createWindowState(),
    imgfile: createWindowState(),
};

export { INITIAL_Z_INDEX, WINDOW_CONFIG, WINDOW_META };