export interface Task {
  id: string;
  task_name: string;
  duration: string;
  status: "Completed" | "Pending" | "In Progress";
  risk_flag: boolean;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  team_size: number;
  predicted_duration: string;
  risk_level: "Low" | "Medium" | "High";
  risk_probability: number;
  status: "On Track" | "Delayed";
  created_date: string;
  tasks: Task[];
}

let uid = 0;
const id = () => `proj-${++uid}`;
const tid = () => `task-${++uid}`;

export const mockProjects: Project[] = [
  {
    id: id(), title: "E-Commerce Platform v2",
    description: "Complete rebuild with microservices architecture and modern React frontend, with real-time inventory and AI recommendations",
    team_size: 7, predicted_duration: "16 weeks", risk_level: "Medium", risk_probability: 55, status: "On Track", created_date: "2025-01-15",
    tasks: [
      { id: tid(), task_name: "UI/UX Research & Design System", duration: "2 weeks", status: "Completed", risk_flag: false },
      { id: tid(), task_name: "System Architecture & DB Design", duration: "2 weeks", status: "Completed", risk_flag: false },
      { id: tid(), task_name: "Frontend Development (React)", duration: "5 weeks", status: "In Progress", risk_flag: true },
      { id: tid(), task_name: "Backend API Development", duration: "4 weeks", status: "Pending", risk_flag: false },
      { id: tid(), task_name: "Integration & QA Testing", duration: "2 weeks", status: "Pending", risk_flag: true },
      { id: tid(), task_name: "CI/CD & Production Deployment", duration: "1 week", status: "Pending", risk_flag: false },
    ],
  },
  {
    id: id(), title: "AI Analytics Dashboard",
    description: "Machine learning powered analytics platform with predictive insights and real-time data visualization for enterprise clients",
    team_size: 5, predicted_duration: "12 weeks", risk_level: "High", risk_probability: 72, status: "Delayed", created_date: "2025-02-10",
    tasks: [
      { id: tid(), task_name: "Data Pipeline Architecture", duration: "2 weeks", status: "Completed", risk_flag: false },
      { id: tid(), task_name: "ML Model Development", duration: "4 weeks", status: "In Progress", risk_flag: true },
      { id: tid(), task_name: "Dashboard UI/UX", duration: "2 weeks", status: "Pending", risk_flag: true },
      { id: tid(), task_name: "API Integration Layer", duration: "2 weeks", status: "Pending", risk_flag: false },
      { id: tid(), task_name: "Testing & Validation", duration: "1 week", status: "Pending", risk_flag: true },
      { id: tid(), task_name: "Deployment & Monitoring", duration: "1 week", status: "Pending", risk_flag: false },
    ],
  },
  {
    id: id(), title: "Mobile Banking App",
    description: "Secure cross-platform mobile banking application with biometric authentication and instant transfers",
    team_size: 4, predicted_duration: "10 weeks", risk_level: "Low", risk_probability: 28, status: "On Track", created_date: "2025-03-05",
    tasks: [
      { id: tid(), task_name: "Security Architecture", duration: "1 week", status: "Completed", risk_flag: false },
      { id: tid(), task_name: "UX Design & Prototyping", duration: "2 weeks", status: "Completed", risk_flag: false },
      { id: tid(), task_name: "React Native Development", duration: "4 weeks", status: "Completed", risk_flag: false },
      { id: tid(), task_name: "Backend & Auth Services", duration: "2 weeks", status: "In Progress", risk_flag: false },
      { id: tid(), task_name: "Security Audit & Testing", duration: "1 week", status: "Pending", risk_flag: false },
    ],
  },
  {
    id: id(), title: "Healthcare Patient Portal",
    description: "HIPAA-compliant patient management system with telehealth integration, appointment scheduling, and medical records",
    team_size: 6, predicted_duration: "14 weeks", risk_level: "High", risk_probability: 68, status: "Delayed", created_date: "2025-01-22",
    tasks: [
      { id: tid(), task_name: "Compliance & Security Audit", duration: "2 weeks", status: "Completed", risk_flag: true },
      { id: tid(), task_name: "Database Schema Design", duration: "1 week", status: "Completed", risk_flag: false },
      { id: tid(), task_name: "Patient Dashboard UI", duration: "3 weeks", status: "In Progress", risk_flag: false },
      { id: tid(), task_name: "Telehealth Video Integration", duration: "3 weeks", status: "Pending", risk_flag: true },
      { id: tid(), task_name: "API & Data Layer", duration: "3 weeks", status: "Pending", risk_flag: false },
      { id: tid(), task_name: "UAT & HIPAA Certification", duration: "2 weeks", status: "Pending", risk_flag: true },
    ],
  },
  {
    id: id(), title: "Supply Chain Optimizer",
    description: "AI-driven supply chain management tool with demand forecasting, route optimization, and real-time tracking",
    team_size: 8, predicted_duration: "18 weeks", risk_level: "Medium", risk_probability: 48, status: "On Track", created_date: "2025-02-28",
    tasks: [
      { id: tid(), task_name: "Requirements & Data Modeling", duration: "2 weeks", status: "Completed", risk_flag: false },
      { id: tid(), task_name: "Forecasting ML Models", duration: "4 weeks", status: "Completed", risk_flag: true },
      { id: tid(), task_name: "Route Optimization Engine", duration: "3 weeks", status: "In Progress", risk_flag: true },
      { id: tid(), task_name: "Dashboard & Reporting UI", duration: "4 weeks", status: "Pending", risk_flag: false },
      { id: tid(), task_name: "Third-party Integrations", duration: "3 weeks", status: "Pending", risk_flag: false },
      { id: tid(), task_name: "Load Testing & Deployment", duration: "2 weeks", status: "Pending", risk_flag: false },
    ],
  },
  {
    id: id(), title: "EdTech Learning Platform",
    description: "Interactive online learning platform with video courses, quizzes, progress tracking, and AI-powered tutoring",
    team_size: 5, predicted_duration: "13 weeks", risk_level: "Low", risk_probability: 32, status: "On Track", created_date: "2025-03-12",
    tasks: [
      { id: tid(), task_name: "Platform Architecture", duration: "1 week", status: "Completed", risk_flag: false },
      { id: tid(), task_name: "Content Management System", duration: "3 weeks", status: "Completed", risk_flag: false },
      { id: tid(), task_name: "Video Player & Streaming", duration: "2 weeks", status: "Completed", risk_flag: false },
      { id: tid(), task_name: "Quiz & Assessment Engine", duration: "3 weeks", status: "In Progress", risk_flag: false },
      { id: tid(), task_name: "AI Tutor Chatbot", duration: "2 weeks", status: "Pending", risk_flag: true },
      { id: tid(), task_name: "Analytics & Deployment", duration: "2 weeks", status: "Pending", risk_flag: false },
    ],
  },
  {
    id: id(), title: "Real Estate Marketplace",
    description: "Property listing platform with virtual tours, mortgage calculator, and AI-powered price predictions",
    team_size: 6, predicted_duration: "15 weeks", risk_level: "Medium", risk_probability: 50, status: "On Track", created_date: "2025-01-30",
    tasks: [
      { id: tid(), task_name: "UI/UX & Branding", duration: "2 weeks", status: "Completed", risk_flag: false },
      { id: tid(), task_name: "Listing & Search Backend", duration: "3 weeks", status: "Completed", risk_flag: false },
      { id: tid(), task_name: "Virtual Tour Integration", duration: "3 weeks", status: "In Progress", risk_flag: true },
      { id: tid(), task_name: "Price Prediction ML", duration: "3 weeks", status: "Pending", risk_flag: true },
      { id: tid(), task_name: "Payment & Verification", duration: "2 weeks", status: "Pending", risk_flag: false },
      { id: tid(), task_name: "QA & Launch", duration: "2 weeks", status: "Pending", risk_flag: false },
    ],
  },
  {
    id: id(), title: "Fleet Management System",
    description: "GPS-enabled fleet tracking with driver management, fuel analytics, maintenance scheduling, and compliance reporting",
    team_size: 4, predicted_duration: "11 weeks", risk_level: "Low", risk_probability: 25, status: "On Track", created_date: "2025-03-18",
    tasks: [
      { id: tid(), task_name: "GPS Integration & Maps", duration: "2 weeks", status: "Completed", risk_flag: false },
      { id: tid(), task_name: "Driver & Vehicle Database", duration: "1 week", status: "Completed", risk_flag: false },
      { id: tid(), task_name: "Real-time Tracking UI", duration: "3 weeks", status: "Completed", risk_flag: false },
      { id: tid(), task_name: "Fuel & Maintenance Module", duration: "3 weeks", status: "Completed", risk_flag: false },
      { id: tid(), task_name: "Reporting & Compliance", duration: "2 weeks", status: "In Progress", risk_flag: false },
    ],
  },
  {
    id: id(), title: "Social Media Scheduler",
    description: "Multi-platform social media management tool with AI content suggestions, scheduling, and engagement analytics",
    team_size: 3, predicted_duration: "9 weeks", risk_level: "Medium", risk_probability: 42, status: "Delayed", created_date: "2025-02-15",
    tasks: [
      { id: tid(), task_name: "Platform API Integrations", duration: "2 weeks", status: "Completed", risk_flag: true },
      { id: tid(), task_name: "Scheduling Engine", duration: "2 weeks", status: "Completed", risk_flag: false },
      { id: tid(), task_name: "AI Content Suggestions", duration: "2 weeks", status: "In Progress", risk_flag: true },
      { id: tid(), task_name: "Analytics Dashboard", duration: "2 weeks", status: "Pending", risk_flag: false },
      { id: tid(), task_name: "Testing & Release", duration: "1 week", status: "Pending", risk_flag: false },
    ],
  },
  {
    id: id(), title: "Cybersecurity Monitoring Tool",
    description: "Real-time threat detection platform with automated incident response, vulnerability scanning, and compliance dashboards",
    team_size: 9, predicted_duration: "20 weeks", risk_level: "High", risk_probability: 78, status: "Delayed", created_date: "2025-01-08",
    tasks: [
      { id: tid(), task_name: "Threat Intelligence Framework", duration: "3 weeks", status: "Completed", risk_flag: true },
      { id: tid(), task_name: "Real-time Event Processing", duration: "4 weeks", status: "Completed", risk_flag: true },
      { id: tid(), task_name: "Automated Response Engine", duration: "4 weeks", status: "In Progress", risk_flag: true },
      { id: tid(), task_name: "Vulnerability Scanner", duration: "3 weeks", status: "Pending", risk_flag: true },
      { id: tid(), task_name: "Compliance Dashboard", duration: "3 weeks", status: "Pending", risk_flag: false },
      { id: tid(), task_name: "Pen Testing & Hardening", duration: "3 weeks", status: "Pending", risk_flag: true },
    ],
  },
];
