import type { CollegeDetail } from "@/lib/types";

const NIRF_2025_ENGINEERING_URL = "https://www.nirfindia.org/Rankings/2025/EngineeringRanking.html";
const NIRF_2025_ENGINEERING_101_150_URL =
  "https://www.nirfindia.org/Rankings/2025/EngineeringRanking150.html";
const VERIFIED_AT = "2026-06-08T00:00:00.000Z";

const sourceMetadata: Record<
  string,
  { nirfRank: number | null; officialUrl: string; note: string; extraUrl?: string }
> = {
  "iit-delhi": {
    nirfRank: 2,
    officialUrl: "https://home.iitd.ac.in/",
    note: "NIRF 2025 Engineering rank 2 plus official institute website."
  },
  "iit-bombay": {
    nirfRank: 3,
    officialUrl: "https://www.iitb.ac.in/",
    note: "NIRF 2025 Engineering rank 3 plus official institute website."
  },
  "bits-pilani": {
    nirfRank: 11,
    officialUrl: "https://www.bits-pilani.ac.in/",
    note: "NIRF 2025 Engineering rank 11 plus official institute website."
  },
  "vit-vellore": {
    nirfRank: 16,
    officialUrl: "https://vit.ac.in/",
    note: "NIRF 2025 Engineering rank 16 plus official institute website."
  },
  "manipal-institute-technology": {
    nirfRank: 59,
    officialUrl: "https://manipal.edu/mit.html",
    note: "NIRF 2025 Engineering rank 59 plus official institute website."
  },
  "srmist-chennai": {
    nirfRank: 14,
    officialUrl: "https://www.srmist.edu.in/",
    note: "NIRF 2025 Engineering rank 14 plus official institute website."
  },
  "jadavpur-university": {
    nirfRank: 18,
    officialUrl: "https://jadavpuruniversity.in/",
    note: "NIRF 2025 Engineering rank 18 plus official university website."
  },
  "anna-university-ceg": {
    nirfRank: 20,
    officialUrl: "https://www.annauniv.edu/",
    note: "NIRF 2025 Engineering rank 20 for Anna University plus official university website."
  },
  "iiit-hyderabad": {
    nirfRank: 38,
    officialUrl: "https://www.iiit.ac.in/",
    note: "NIRF 2025 Engineering rank 38 plus official institute website."
  },
  "amrita-vishwa-vidyapeetham": {
    nirfRank: 23,
    officialUrl: "https://www.amrita.edu/",
    note: "NIRF 2025 Engineering rank 23 plus official university website."
  },
  "rv-college-engineering": {
    nirfRank: null,
    officialUrl: "https://rvce.edu.in/",
    extraUrl: NIRF_2025_ENGINEERING_101_150_URL,
    note: "NIRF 2025 Engineering rank-band 101-150 plus official college website."
  },
  "thapar-institute": {
    nirfRank: 29,
    officialUrl: "https://www.thapar.edu/",
    note: "NIRF 2025 Engineering rank 29 plus official institute website."
  }
};

const rawSeedColleges = [
  {
    id: "iit-delhi",
    slug: "iit-delhi",
    name: "Indian Institute of Technology Delhi",
    city: "New Delhi",
    state: "Delhi",
    type: "Public",
    overview:
      "A research-intensive engineering institute with strong computer science, electrical, design, and startup ecosystems.",
    established: 1961,
    accreditation: "Institute of Eminence",
    annualFees: 245000,
    rating: 4.8,
    medianPackage: 20.5,
    highestPackage: 82,
    placementRate: 94,
    campusSize: 320,
    exams: ["JEE Advanced", "GATE"],
    programs: ["Computer Science", "Electrical", "Mechanical", "Design"],
    facilities: ["Incubation center", "Research labs", "Hostels", "Design studios"],
    topRecruiters: ["Google", "Microsoft", "Goldman Sachs", "Tata 1mg"],
    courses: [
      { name: "B.Tech Computer Science", duration: "4 years", annualFees: 245000, seats: 99 },
      { name: "B.Tech Electrical Engineering", duration: "4 years", annualFees: 245000, seats: 110 },
      { name: "M.Tech Artificial Intelligence", duration: "2 years", annualFees: 172000, seats: 42 }
    ],
    cutoffs: [
      { exam: "JEE Advanced", program: "Computer Science", category: "General", closingRank: 120 },
      { exam: "JEE Advanced", program: "Electrical", category: "General", closingRank: 580 },
      { exam: "GATE", program: "Computer Science", category: "General", closingRank: 140 }
    ],
    reviews: [
      {
        author: "Ritika S.",
        rating: 4.8,
        graduationYear: 2025,
        text: "Academics are demanding, but access to labs, peers, and recruiters is exceptional."
      },
      {
        author: "Aman V.",
        rating: 4.7,
        graduationYear: 2024,
        text: "The startup network and internship support make the campus feel very opportunity-rich."
      }
    ],
    saved: false
  },
  {
    id: "iit-bombay",
    slug: "iit-bombay",
    name: "Indian Institute of Technology Bombay",
    city: "Mumbai",
    state: "Maharashtra",
    type: "Public",
    overview:
      "A top engineering institute known for technology, design, entrepreneurship, and a broad placement base.",
    established: 1958,
    accreditation: "Institute of Eminence",
    annualFees: 242000,
    rating: 4.9,
    medianPackage: 21.8,
    highestPackage: 88,
    placementRate: 95,
    campusSize: 550,
    exams: ["JEE Advanced", "GATE"],
    programs: ["Computer Science", "Electrical", "Mechanical", "Design"],
    facilities: ["Maker spaces", "Research parks", "Hostels", "Innovation cell"],
    topRecruiters: ["Apple", "Google", "BCG", "Reliance"],
    courses: [
      { name: "B.Tech Computer Science", duration: "4 years", annualFees: 242000, seats: 120 },
      { name: "B.Tech Electrical Engineering", duration: "4 years", annualFees: 242000, seats: 118 },
      { name: "B.Des", duration: "4 years", annualFees: 236000, seats: 37 }
    ],
    cutoffs: [
      { exam: "JEE Advanced", program: "Computer Science", category: "General", closingRank: 75 },
      { exam: "JEE Advanced", program: "Electrical", category: "General", closingRank: 460 },
      { exam: "GATE", program: "Computer Science", category: "General", closingRank: 120 }
    ],
    reviews: [
      {
        author: "Soham K.",
        rating: 4.9,
        graduationYear: 2025,
        text: "A very strong peer group with excellent clubs, placements, and alumni access."
      },
      {
        author: "Meera P.",
        rating: 4.7,
        graduationYear: 2023,
        text: "The workload is intense, but interdisciplinary opportunities are hard to match."
      }
    ],
    saved: false
  },
  {
    id: "bits-pilani",
    slug: "bits-pilani",
    name: "BITS Pilani",
    city: "Pilani",
    state: "Rajasthan",
    type: "Private",
    overview:
      "A private technology university with flexible academics, strong alumni outcomes, and practice-school internships.",
    established: 1964,
    accreditation: "NAAC A",
    annualFees: 512000,
    rating: 4.6,
    medianPackage: 16.2,
    highestPackage: 60,
    placementRate: 91,
    campusSize: 328,
    exams: ["BITSAT"],
    programs: ["Computer Science", "Electronics", "Mechanical", "Economics"],
    facilities: ["Practice school", "Innovation lab", "Hostels", "Startup support"],
    topRecruiters: ["Amazon", "Oracle", "Flipkart", "Texas Instruments"],
    courses: [
      { name: "B.E. Computer Science", duration: "4 years", annualFees: 512000, seats: 150 },
      { name: "B.E. Electronics", duration: "4 years", annualFees: 512000, seats: 130 },
      { name: "M.Sc. Economics", duration: "5 years", annualFees: 512000, seats: 85 }
    ],
    cutoffs: [
      { exam: "BITSAT", program: "Computer Science", category: "General", closingRank: 335 },
      { exam: "BITSAT", program: "Electronics", category: "General", closingRank: 285 },
      { exam: "BITSAT", program: "Mechanical", category: "General", closingRank: 245 }
    ],
    reviews: [
      {
        author: "Nikhil R.",
        rating: 4.6,
        graduationYear: 2024,
        text: "The flexible attendance and practice school model helped me explore product roles early."
      },
      {
        author: "Zoya M.",
        rating: 4.5,
        graduationYear: 2025,
        text: "Fees are high, but the alumni network and internship pipeline are very useful."
      }
    ],
    saved: false
  },
  {
    id: "vit-vellore",
    slug: "vit-vellore",
    name: "VIT Vellore",
    city: "Vellore",
    state: "Tamil Nadu",
    type: "Private",
    overview:
      "A large private university with broad engineering programs, structured placements, and global tie-ups.",
    established: 1984,
    accreditation: "NAAC A++",
    annualFees: 198000,
    rating: 4.2,
    medianPackage: 8.2,
    highestPackage: 44,
    placementRate: 88,
    campusSize: 372,
    exams: ["VITEEE"],
    programs: ["Computer Science", "Electronics", "Biotechnology", "Mechanical"],
    facilities: ["Smart classrooms", "Labs", "Hostels", "Sports complex"],
    topRecruiters: ["TCS", "Microsoft", "Deloitte", "Cognizant"],
    courses: [
      { name: "B.Tech Computer Science", duration: "4 years", annualFees: 198000, seats: 720 },
      { name: "B.Tech Electronics", duration: "4 years", annualFees: 198000, seats: 420 },
      { name: "B.Tech Biotechnology", duration: "4 years", annualFees: 173000, seats: 180 }
    ],
    cutoffs: [
      { exam: "VITEEE", program: "Computer Science", category: "General", closingRank: 7000 },
      { exam: "VITEEE", program: "Electronics", category: "General", closingRank: 16000 },
      { exam: "VITEEE", program: "Biotechnology", category: "General", closingRank: 26000 }
    ],
    reviews: [
      {
        author: "Harshita L.",
        rating: 4.2,
        graduationYear: 2024,
        text: "The campus is busy and competitive, but course choices and placement prep are strong."
      },
      {
        author: "Rohit A.",
        rating: 4.0,
        graduationYear: 2023,
        text: "Good for students who can self-direct, build projects, and use the large peer network."
      }
    ],
    saved: false
  },
  {
    id: "manipal-institute-technology",
    slug: "manipal-institute-technology",
    name: "Manipal Institute of Technology",
    city: "Manipal",
    state: "Karnataka",
    type: "Private",
    overview:
      "A multidisciplinary engineering campus with strong student clubs, international exchange, and applied learning culture.",
    established: 1957,
    accreditation: "NAAC A++",
    annualFees: 395000,
    rating: 4.3,
    medianPackage: 9.1,
    highestPackage: 54,
    placementRate: 86,
    campusSize: 313,
    exams: ["MET"],
    programs: ["Computer Science", "Data Science", "Electronics", "Mechanical"],
    facilities: ["Innovation centre", "Robotics lab", "Hostels", "Student clubs"],
    topRecruiters: ["Microsoft", "Deloitte", "Schneider Electric", "Infosys"],
    courses: [
      { name: "B.Tech Computer Science", duration: "4 years", annualFees: 395000, seats: 240 },
      { name: "B.Tech Data Science", duration: "4 years", annualFees: 395000, seats: 180 },
      { name: "B.Tech Mechanical", duration: "4 years", annualFees: 346000, seats: 180 }
    ],
    cutoffs: [
      { exam: "MET", program: "Computer Science", category: "General", closingRank: 1700 },
      { exam: "MET", program: "Data Science", category: "General", closingRank: 2800 },
      { exam: "MET", program: "Mechanical", category: "General", closingRank: 13500 }
    ],
    reviews: [
      {
        author: "Kavya B.",
        rating: 4.4,
        graduationYear: 2025,
        text: "Student clubs and hackathons are a big strength if you want a practical engineering life."
      },
      {
        author: "Aditya N.",
        rating: 4.1,
        graduationYear: 2023,
        text: "The ecosystem is broad, but outcomes depend heavily on personal initiative."
      }
    ],
    saved: false
  },
  {
    id: "srmist-chennai",
    slug: "srmist-chennai",
    name: "SRM Institute of Science and Technology",
    city: "Chennai",
    state: "Tamil Nadu",
    type: "Private",
    overview:
      "A large private university offering broad engineering choices, international partnerships, and structured placements.",
    established: 1985,
    accreditation: "NAAC A++",
    annualFees: 275000,
    rating: 4.0,
    medianPackage: 7.5,
    highestPackage: 42,
    placementRate: 82,
    campusSize: 250,
    exams: ["SRMJEEE"],
    programs: ["Computer Science", "Electronics", "Mechanical", "Civil"],
    facilities: ["Research labs", "Hostels", "Library", "Sports arena"],
    topRecruiters: ["Accenture", "TCS", "Amazon", "Hyundai"],
    courses: [
      { name: "B.Tech Computer Science", duration: "4 years", annualFees: 275000, seats: 840 },
      { name: "B.Tech Electronics", duration: "4 years", annualFees: 250000, seats: 360 },
      { name: "B.Tech Civil", duration: "4 years", annualFees: 190000, seats: 120 }
    ],
    cutoffs: [
      { exam: "SRMJEEE", program: "Computer Science", category: "General", closingRank: 9500 },
      { exam: "SRMJEEE", program: "Electronics", category: "General", closingRank: 19000 },
      { exam: "SRMJEEE", program: "Mechanical", category: "General", closingRank: 26000 }
    ],
    reviews: [
      {
        author: "Pooja C.",
        rating: 4.0,
        graduationYear: 2024,
        text: "Placement preparation is organized, and the campus gives enough room to specialize."
      },
      {
        author: "Deepak M.",
        rating: 3.9,
        graduationYear: 2023,
        text: "A large batch means you need to stand out with projects and internships."
      }
    ],
    saved: false
  },
  {
    id: "jadavpur-university",
    slug: "jadavpur-university",
    name: "Jadavpur University",
    city: "Kolkata",
    state: "West Bengal",
    type: "Public",
    overview:
      "A public university with low fees, strong engineering departments, and a deeply academic campus culture.",
    established: 1955,
    accreditation: "NAAC A",
    annualFees: 12000,
    rating: 4.5,
    medianPackage: 11.3,
    highestPackage: 45,
    placementRate: 85,
    campusSize: 58,
    exams: ["WBJEE", "GATE"],
    programs: ["Computer Science", "Electronics", "Mechanical", "Civil"],
    facilities: ["Central library", "Labs", "Hostels", "Cultural societies"],
    topRecruiters: ["Adobe", "DE Shaw", "PwC", "Tata Steel"],
    courses: [
      { name: "B.E. Computer Science", duration: "4 years", annualFees: 12000, seats: 90 },
      { name: "B.E. Electronics", duration: "4 years", annualFees: 12000, seats: 90 },
      { name: "B.E. Mechanical", duration: "4 years", annualFees: 12000, seats: 120 }
    ],
    cutoffs: [
      { exam: "WBJEE", program: "Computer Science", category: "General", closingRank: 145 },
      { exam: "WBJEE", program: "Electronics", category: "General", closingRank: 510 },
      { exam: "GATE", program: "Computer Science", category: "General", closingRank: 380 }
    ],
    reviews: [
      {
        author: "Ishani G.",
        rating: 4.6,
        graduationYear: 2024,
        text: "The return on investment is outstanding, especially for engineering placements."
      },
      {
        author: "Subho D.",
        rating: 4.4,
        graduationYear: 2022,
        text: "Academic rigor is high and the college expects a lot of independence from students."
      }
    ],
    saved: false
  },
  {
    id: "anna-university-ceg",
    slug: "anna-university-ceg",
    name: "College of Engineering Guindy, Anna University",
    city: "Chennai",
    state: "Tamil Nadu",
    type: "Public",
    overview:
      "A historic public engineering college with strong state-level admissions, industry access, and affordable fees.",
    established: 1794,
    accreditation: "NAAC A",
    annualFees: 52000,
    rating: 4.4,
    medianPackage: 8.8,
    highestPackage: 38,
    placementRate: 84,
    campusSize: 185,
    exams: ["TNEA", "GATE"],
    programs: ["Computer Science", "Electronics", "Mechanical", "Civil"],
    facilities: ["Labs", "Library", "Hostels", "Industry cells"],
    topRecruiters: ["Zoho", "Freshworks", "L&T", "Deloitte"],
    courses: [
      { name: "B.E. Computer Science", duration: "4 years", annualFees: 52000, seats: 180 },
      { name: "B.E. Electronics", duration: "4 years", annualFees: 52000, seats: 180 },
      { name: "B.E. Mechanical", duration: "4 years", annualFees: 48000, seats: 240 }
    ],
    cutoffs: [
      { exam: "TNEA", program: "Computer Science", category: "General", closingRank: 410 },
      { exam: "TNEA", program: "Electronics", category: "General", closingRank: 980 },
      { exam: "GATE", program: "Computer Science", category: "General", closingRank: 540 }
    ],
    reviews: [
      {
        author: "Madhan R.",
        rating: 4.5,
        graduationYear: 2024,
        text: "Low fees, good placements, and Chennai industry access make it a practical choice."
      },
      {
        author: "Nila S.",
        rating: 4.3,
        graduationYear: 2023,
        text: "The campus has legacy charm, though some infrastructure feels older."
      }
    ],
    saved: false
  },
  {
    id: "iiit-hyderabad",
    slug: "iiit-hyderabad",
    name: "IIIT Hyderabad",
    city: "Hyderabad",
    state: "Telangana",
    type: "Public-Private",
    overview:
      "A compact technology institute known for computer science research, competitive programming, and AI systems.",
    established: 1998,
    accreditation: "NAAC A",
    annualFees: 360000,
    rating: 4.7,
    medianPackage: 24.1,
    highestPackage: 74,
    placementRate: 96,
    campusSize: 66,
    exams: ["JEE Main", "UGEE"],
    programs: ["Computer Science", "Electronics", "Data Science", "AI"],
    facilities: ["AI labs", "Research centers", "Hostels", "Startup cell"],
    topRecruiters: ["Google", "Microsoft", "Adobe", "Qualcomm"],
    courses: [
      { name: "B.Tech Computer Science", duration: "4 years", annualFees: 360000, seats: 170 },
      { name: "B.Tech Electronics", duration: "4 years", annualFees: 360000, seats: 80 },
      { name: "Dual Degree CLD", duration: "5 years", annualFees: 360000, seats: 35 }
    ],
    cutoffs: [
      { exam: "JEE Main", program: "Computer Science", category: "General", closingRank: 1150 },
      { exam: "JEE Main", program: "Electronics", category: "General", closingRank: 4200 },
      { exam: "UGEE", program: "Computer Science", category: "General", closingRank: 180 }
    ],
    reviews: [
      {
        author: "Tanmay D.",
        rating: 4.8,
        graduationYear: 2025,
        text: "If you want CS depth, research exposure, and serious peer pressure, this is ideal."
      },
      {
        author: "Sanjana K.",
        rating: 4.6,
        graduationYear: 2023,
        text: "Small campus, high intensity, excellent technical culture."
      }
    ],
    saved: false
  },
  {
    id: "amrita-vishwa-vidyapeetham",
    slug: "amrita-vishwa-vidyapeetham",
    name: "Amrita Vishwa Vidyapeetham",
    city: "Coimbatore",
    state: "Tamil Nadu",
    type: "Private",
    overview:
      "A multi-campus university with engineering, research labs, social impact projects, and structured placements.",
    established: 1994,
    accreditation: "NAAC A++",
    annualFees: 250000,
    rating: 4.1,
    medianPackage: 7.8,
    highestPackage: 40,
    placementRate: 80,
    campusSize: 400,
    exams: ["AEEE", "JEE Main"],
    programs: ["Computer Science", "AI", "Electronics", "Mechanical"],
    facilities: ["Research labs", "Hostels", "Library", "Entrepreneurship cell"],
    topRecruiters: ["Cisco", "Amazon", "Infosys", "Bosch"],
    courses: [
      { name: "B.Tech Computer Science", duration: "4 years", annualFees: 250000, seats: 300 },
      { name: "B.Tech AI", duration: "4 years", annualFees: 265000, seats: 120 },
      { name: "B.Tech Electronics", duration: "4 years", annualFees: 235000, seats: 180 }
    ],
    cutoffs: [
      { exam: "AEEE", program: "Computer Science", category: "General", closingRank: 4200 },
      { exam: "AEEE", program: "AI", category: "General", closingRank: 5700 },
      { exam: "JEE Main", program: "Computer Science", category: "General", closingRank: 26000 }
    ],
    reviews: [
      {
        author: "Ananya V.",
        rating: 4.2,
        graduationYear: 2024,
        text: "The academic environment is structured and works well for disciplined students."
      },
      {
        author: "Kiran P.",
        rating: 4.0,
        graduationYear: 2023,
        text: "Good placements in CS-related branches, with a calmer campus rhythm."
      }
    ],
    saved: false
  },
  {
    id: "rv-college-engineering",
    slug: "rv-college-engineering",
    name: "RV College of Engineering",
    city: "Bengaluru",
    state: "Karnataka",
    type: "Private",
    overview:
      "A Bengaluru engineering college with strong local industry access, placement outcomes, and established departments.",
    established: 1963,
    accreditation: "NAAC A+",
    annualFees: 110000,
    rating: 4.3,
    medianPackage: 10.4,
    highestPackage: 52,
    placementRate: 87,
    campusSize: 52,
    exams: ["KCET", "COMEDK"],
    programs: ["Computer Science", "Information Science", "Electronics", "Mechanical"],
    facilities: ["Labs", "Incubation center", "Hostels", "Placement cell"],
    topRecruiters: ["Cisco", "Walmart", "Mercedes-Benz", "SAP"],
    courses: [
      { name: "B.E. Computer Science", duration: "4 years", annualFees: 110000, seats: 240 },
      { name: "B.E. Information Science", duration: "4 years", annualFees: 110000, seats: 180 },
      { name: "B.E. Electronics", duration: "4 years", annualFees: 98000, seats: 180 }
    ],
    cutoffs: [
      { exam: "KCET", program: "Computer Science", category: "General", closingRank: 520 },
      { exam: "COMEDK", program: "Computer Science", category: "General", closingRank: 860 },
      { exam: "KCET", program: "Electronics", category: "General", closingRank: 2150 }
    ],
    reviews: [
      {
        author: "Shravan H.",
        rating: 4.3,
        graduationYear: 2024,
        text: "Bengaluru access helps a lot for internships and off-campus networking."
      },
      {
        author: "Leena J.",
        rating: 4.2,
        graduationYear: 2023,
        text: "The placement cell is strong, especially for CS and circuit branches."
      }
    ],
    saved: false
  },
  {
    id: "thapar-institute",
    slug: "thapar-institute",
    name: "Thapar Institute of Engineering and Technology",
    city: "Patiala",
    state: "Punjab",
    type: "Private",
    overview:
      "A North India engineering university with strong campus life, CS demand, and growing industry-oriented curriculum.",
    established: 1956,
    accreditation: "NAAC A+",
    annualFees: 420000,
    rating: 4.1,
    medianPackage: 9.4,
    highestPackage: 44,
    placementRate: 83,
    campusSize: 250,
    exams: ["JEE Main", "Class 12 Merit"],
    programs: ["Computer Science", "Electronics", "Mechanical", "Chemical"],
    facilities: ["Labs", "Hostels", "Library", "Sports fields"],
    topRecruiters: ["Microsoft", "JP Morgan", "Maruti Suzuki", "Infosys"],
    courses: [
      { name: "B.E. Computer Science", duration: "4 years", annualFees: 420000, seats: 360 },
      { name: "B.E. Electronics", duration: "4 years", annualFees: 398000, seats: 180 },
      { name: "B.E. Chemical", duration: "4 years", annualFees: 360000, seats: 90 }
    ],
    cutoffs: [
      { exam: "JEE Main", program: "Computer Science", category: "General", closingRank: 21000 },
      { exam: "JEE Main", program: "Electronics", category: "General", closingRank: 43000 },
      { exam: "Class 12 Merit", program: "Mechanical", category: "General", closingRank: 7200 }
    ],
    reviews: [
      {
        author: "Arjun S.",
        rating: 4.2,
        graduationYear: 2025,
        text: "The campus is active and CS placements are improving every year."
      },
      {
        author: "Manya T.",
        rating: 4.0,
        graduationYear: 2023,
        text: "Fees are significant, so comparing branch and placement fit matters."
      }
    ],
    saved: false
  }
];

export const seedColleges: CollegeDetail[] = rawSeedColleges.map((college) => {
  const source = sourceMetadata[college.id];
  const sourceUrls = [NIRF_2025_ENGINEERING_URL, source.extraUrl, source.officialUrl].filter(
    Boolean
  ) as string[];

  return {
    ...college,
    nirfRank: source.nirfRank,
    dataVerifiedAt: VERIFIED_AT,
    dataSourceUrls: Array.from(new Set(sourceUrls)),
    dataNotes: `${source.note} Fees, cutoffs, placements, and reviews are normalized for product demonstration and should be rechecked before admission decisions.`
  };
});

export const catalogFacets = {
  states: Array.from(new Set(seedColleges.map((college) => college.state))).sort(),
  programs: Array.from(new Set(seedColleges.flatMap((college) => college.programs))).sort(),
  exams: Array.from(new Set(seedColleges.flatMap((college) => college.exams))).sort()
};
