require('dotenv').config();
const { connectDB } = require('./config/db');
const CareerJob = require('./models/CareerJob');

const careerJobs = [
  {
    slug: 'senior-project-architect-design-lead',
    title: 'Senior Project Architect & Design Lead',
    department: 'Architecture & Design',
    location: 'Head Office – Balewadi, Pune',
    type: 'Full Time',
    experience: '5 - 8 Years',
    description:
      "Lead architectural concept detailing, master planning coordination, and aesthetic refinement across Jhamtani's premium residential and commercial developments.",
    responsibilities: [
      'Lead architectural concept detailing and working drawings across residential and commercial projects.',
      'Coordinate with structural, MEP, landscape, and facade consultants for seamless execution.',
      'Review design deliverables to uphold Jhamtani quality and aesthetic benchmarks.',
    ],
    requirements: [
      'B.Arch / M.Arch from a recognized institute with COA registration.',
      '5 - 8 years of experience in residential and commercial real estate projects.',
      'Proficiency in AutoCAD, Revit, SketchUp, and coordination workflows.',
    ],
    isActive: true,
    order: 1,
  },
  {
    slug: 'assistant-manager-sales-business-development',
    title: 'Assistant Manager – Sales & Business Development',
    department: 'Sales & Marketing',
    location: 'Baner / Koregaon Park NX, Pune',
    type: 'Full Time',
    experience: '3 - 6 Years',
    description:
      'Drive sales engagement for premium residential & commercial projects, nurturing customer relationships and driving high-value closures.',
    responsibilities: [
      'Manage end-to-end client walk-ins, site visits, and consultative sales presentations.',
      'Build and nurture strong channel partner and direct customer relationships.',
      'Achieve monthly booking and revenue targets while maintaining CRM hygiene.',
    ],
    requirements: [
      'Graduate / MBA in Marketing or Sales with 3 - 6 years in Pune real estate.',
      'Strong communication, negotiation, and client relationship skills.',
      'Proven track record in residential or commercial property closures.',
    ],
    isActive: true,
    order: 2,
  },
  {
    slug: 'site-execution-engineer-civil-quality',
    title: 'Site Execution Engineer (Civil & Quality)',
    department: 'Engineering & Construction',
    location: 'Thergaon / Ravet / Mundhwa, Pune',
    type: 'Full Time',
    experience: '4 - 7 Years',
    description:
      'Oversee day-to-day site execution, structural quality enforcement, and timeline milestones on-ground with zero compromise on safety.',
    responsibilities: [
      'Supervise daily civil construction activities, RCC, masonry, and finishing works.',
      'Enforce QA/QC checklists, material testing, and EHS safety standards on site.',
      'Track contractor progress and coordinate resources to meet project milestones.',
    ],
    requirements: [
      'B.E. / B.Tech or Diploma in Civil Engineering.',
      '4 - 7 years of hands-on high-rise residential or commercial site execution experience.',
      'Strong knowledge of IS codes, structural drawings, and quality audit protocols.',
    ],
    isActive: true,
    order: 3,
  },
  {
    slug: 'customer-relationship-manager-hamesha-aapke-saath',
    title: 'Customer Relationship Manager (Hamesha Aapke Saath)',
    department: 'Customer Experience',
    location: 'Head Office – Balewadi, Pune',
    type: 'Full Time',
    experience: '3 - 5 Years',
    description:
      'Champion customer delight through every milestone — from booking, demand letters, and site visits to handover and post-possession care.',
    responsibilities: [
      'Serve as the primary point of contact for customers from booking through possession.',
      'Manage demand letters, payment follow-ups, agreement registrations, and bank loan coordination.',
      'Resolve customer queries promptly and deliver seamless handover experiences.',
    ],
    requirements: [
      'Graduate / Post-Graduate with 3 - 5 years in real estate CRM / customer experience.',
      'Empathetic communication, conflict resolution, and documentation accuracy.',
      'Familiarity with RERA timelines, ERP/CRM tools, and homebuyer processes.',
    ],
    isActive: true,
    order: 4,
  },
  {
    slug: 'digital-marketing-brand-communications-specialist',
    title: 'Digital Marketing & Brand Communications Specialist',
    department: 'Sales & Marketing',
    location: 'Head Office – Balewadi, Pune',
    type: 'Full Time',
    experience: '2 - 5 Years',
    description:
      'Build brand resonance through digital campaigns, performance marketing, content storytelling, and high-impact real estate brand activations.',
    responsibilities: [
      'Plan and optimize performance marketing campaigns across Meta, Google, and LinkedIn.',
      'Craft compelling brand storytelling, social content calendars, and campaign collateral.',
      'Track lead quality, CPL/ROI metrics, and coordinate with creative and sales teams.',
    ],
    requirements: [
      'Bachelor’s degree in Marketing, Mass Communication, or related discipline.',
      '2 - 5 years of experience in digital marketing, ideally in real estate or lifestyle brands.',
      'Hands-on expertise with Meta Ads Manager, Google Ads, GA4, and content strategy.',
    ],
    isActive: true,
    order: 5,
  },
  {
    slug: 'talent-development-hr-executive-shakti-edge',
    title: 'Talent Development & HR Executive (Shakti Edge)',
    department: 'Human Resources',
    location: 'Head Office – Balewadi, Pune',
    type: 'Full Time',
    experience: '2 - 4 Years',
    description:
      'Power people development, employee engagement initiatives, and the Shakti Edge learning academy to nurture talent across every department.',
    responsibilities: [
      'Coordinate end-to-end talent acquisition, onboarding, and induction programs.',
      'Design and execute Shakti Edge training calendars and capability-building workshops.',
      'Drive employee engagement activities, HR operations, and performance review cycles.',
    ],
    requirements: [
      'MBA / PGDM in HR or equivalent qualification.',
      '2 - 4 years of HR generalist and learning & development experience.',
      'Strong interpersonal skills, structured coordination, and people-first mindset.',
    ],
    isActive: true,
    order: 6,
  },
];

(async () => {
  await connectDB();
  for (const job of careerJobs) {
    const existingBySlug = await CareerJob.findOne({ slug: job.slug });
    const existingByTitle = await CareerJob.findOne({ title: job.title });
    if (existingBySlug || existingByTitle) {
      console.log('Already exists:', job.title);
      continue;
    }
    await CareerJob.create(job);
    console.log('Added:', job.title);
  }
  console.log('Career jobs are synced in the database.');
  process.exit(0);
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
