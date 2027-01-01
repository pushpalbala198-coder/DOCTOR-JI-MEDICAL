export interface SampleDoctor {
  id: string;
  name: string;
  specialty: string;
  qualifications: string;
  experienceYears: number;
  fee: number;
  status: 'online' | 'offline';
  nextAvailable: string;
  languages: string[];
  location: string;
  image?: string;
  initials: string;
  accentColor: string;
  bio: string;
  focusAreas: string[];
  availableSlots: string[];
}

export interface MedicineProduct {
  id: string;
  name: string;
  manufacturer: string;
  category: string;
  form: string;
  packSize: string;
  price: number;
  requiresPrescription: boolean;
  description: string;
  accentHex: string;
  shortCode: string;
}

export interface HealthTipItem {
  id: string;
  title: string;
  category:
    | 'General Health'
    | 'Nutrition'
    | 'Fitness'
    | 'Mental Wellness'
    | 'Sleep'
    | 'Hydration'
    | 'Preventive Healthcare';
  summary: string;
  details: string;
  keyTakeaway: string;
  source: 'curated' | 'ai';
}

export interface FirstAidGuide {
  id: string;
  title: string;
  urgency: string;
  steps: string[];
  avoid: string;
}

export const HEALTH_CATEGORIES: HealthTipItem['category'][] = [
  'General Health',
  'Nutrition',
  'Fitness',
  'Mental Wellness',
  'Sleep',
  'Hydration',
  'Preventive Healthcare',
];

export const SAMPLE_DOCTORS: SampleDoctor[] = [
  {
    id: 'doc-ananya-sharma',
    name: 'Dr. Ananya Sharma',
    specialty: 'General Physician',
    qualifications: 'MBBS, MD (Internal Medicine)',
    experienceYears: 11,
    fee: 399,
    status: 'online',
    nextAvailable: 'Today, 10:30 AM',
    languages: ['English', 'Hindi'],
    location: 'New Delhi',
    image: '/src/assets/images/doctor_ananya_sharma_1797942230526.jpg',
    initials: 'AS',
    accentColor: '#1557B8',
    bio: 'Focuses on preventive primary care, seasonal fevers, lifestyle conditions, and helping patients understand lab reports in plain language.',
    focusAreas: ['Seasonal illness', 'Diabetes & thyroid guidance', 'Preventive checkups', 'Blood pressure care'],
    availableSlots: ['10:30 AM', '11:15 AM', '02:00 PM', '04:30 PM', '06:00 PM'],
  },
  {
    id: 'doc-rajesh-khanna',
    name: 'Dr. Rajesh Khanna',
    specialty: 'Cardiology',
    qualifications: 'MBBS, MD, DM (Cardiology)',
    experienceYears: 18,
    fee: 799,
    status: 'online',
    nextAvailable: 'Today, 11:45 AM',
    languages: ['English', 'Hindi', 'Punjabi'],
    location: 'Gurugram',
    image: '/src/assets/images/doctor_rajesh_verma_1797942230131.jpg',
    initials: 'RK',
    accentColor: '#1557B8',
    bio: 'Experienced senior physician concentrating on heart-health screening, hypertension management, cholesterol education, and recovery follow-ups.',
    focusAreas: ['Heart-risk screening', 'Hypertension follow-up', 'ECG review discussion', 'Lipid management'],
    availableSlots: ['11:45 AM', '01:00 PM', '03:30 PM', '05:15 PM'],
  },
  {
    id: 'doc-priya-nair',
    name: 'Dr. Priya Nair',
    specialty: 'Pediatrics',
    qualifications: 'MBBS, MD (Pediatrics)',
    experienceYears: 9,
    fee: 499,
    status: 'online',
    nextAvailable: 'Today, 12:15 PM',
    languages: ['English', 'Hindi', 'Malayalam'],
    location: 'Bengaluru',
    image: '/src/assets/images/doctor_priya_nair_1797942230009.jpg',
    initials: 'PN',
    accentColor: '#65B83D',
    bio: 'Supports parents with child nutrition, growth tracking, vaccination schedules, and gentle guidance for common childhood coughs and fevers.',
    focusAreas: ['Child nutrition', 'Vaccination guidance', 'Newborn wellness', 'Common infections'],
    availableSlots: ['12:15 PM', '02:45 PM', '04:00 PM', '06:30 PM'],
  },
  {
    id: 'doc-vikram-singh',
    name: 'Dr. Vikram Singh',
    specialty: 'Dermatology',
    qualifications: 'MBBS, MD (Dermatology)',
    experienceYears: 10,
    fee: 599,
    status: 'offline',
    nextAvailable: 'Tomorrow, 09:30 AM',
    languages: ['English', 'Hindi'],
    location: 'Jaipur',
    image: '/src/assets/images/doctor_vikram_singh_1797942230810.jpg',
    initials: 'VS',
    accentColor: '#2563EB',
    bio: 'Addresses everyday skin rashes, acne care, sun protection habits, scalp concerns, and allergy-related skin irritation.',
    focusAreas: ['Acne & skincare', 'Fungal & rash queries', 'Hair & scalp health', 'Eczema management'],
    availableSlots: ['09:30 AM', '11:00 AM', '03:00 PM', '05:00 PM'],
  },
  {
    id: 'doc-meera-kulkarni',
    name: 'Dr. Meera Kulkarni',
    specialty: 'Gynecology',
    qualifications: 'MBBS, MS (OB-GYN)',
    experienceYears: 14,
    fee: 649,
    status: 'online',
    nextAvailable: 'Today, 03:00 PM',
    languages: ['English', 'Hindi', 'Marathi'],
    location: 'Pune',
    initials: 'MK',
    accentColor: '#1557B8',
    bio: 'Provides compassionate women’s health guidance covering menstrual wellness, prenatal nutrition, PCOS education, and preventive screenings.',
    focusAreas: ['Menstrual wellness', 'PCOS lifestyle support', 'Prenatal care', 'Preventive health'],
    availableSlots: ['03:00 PM', '04:15 PM', '05:30 PM', '07:00 PM'],
  },
  {
    id: 'doc-arjun-banerjee',
    name: 'Dr. Arjun Banerjee',
    specialty: 'Orthopedics',
    qualifications: 'MBBS, MS (Orthopedics)',
    experienceYears: 13,
    fee: 549,
    status: 'offline',
    nextAvailable: 'Tomorrow, 11:00 AM',
    languages: ['English', 'Hindi', 'Bengali'],
    location: 'Kolkata',
    initials: 'AB',
    accentColor: '#65B83D',
    bio: 'Helps patients manage posture-related back pain, joint mobility, minor sports strains, and safe ergonomic habits at home and work.',
    focusAreas: ['Back & neck pain', 'Joint mobility', 'Sports injury triage', 'Bone density basics'],
    availableSlots: ['11:00 AM', '12:30 PM', '04:00 PM'],
  },
];

export const MEDICINE_CATALOG: MedicineProduct[] = [
  {
    id: 'med-ors-electrolyte',
    name: 'Oral Rehydration Salts (ORS) Sachets',
    manufacturer: 'CarePlus Formulations (Demo)',
    category: 'Hydration & Recovery',
    form: 'Oral Powder Sachet',
    packSize: 'Pack of 5 sachets (21.8 g each)',
    price: 110,
    requiresPrescription: false,
    description: 'WHO-formula balanced electrolytes and glucose powder to help replenish fluids during mild dehydration.',
    accentHex: '#2563EB',
    shortCode: 'ORS',
  },
  {
    id: 'med-paracetamol-500',
    name: 'Paracetamol 500 mg Tablets',
    manufacturer: 'BharatMed Labs (Demo)',
    category: 'Fever & Mild Pain',
    form: 'Tablets',
    packSize: 'Strip of 15 tablets',
    price: 38,
    requiresPrescription: false,
    description: 'Over-the-counter analgesic and antipyretic strip for temporary relief from mild fever or headache. Follow pack directions.',
    accentHex: '#1557B8',
    shortCode: 'PCM',
  },
  {
    id: 'med-vitamin-d3',
    name: 'Vitamin D3 60,000 IU Chewable',
    manufacturer: 'VitalCare Nutrition (Demo)',
    category: 'Vitamins & Supplements',
    form: 'Chewable Tablets',
    packSize: 'Pack of 4 tablets',
    price: 165,
    requiresPrescription: false,
    description: 'Cholecalciferol supplement intended for adults advised by a clinician for low vitamin D levels.',
    accentHex: '#65B83D',
    shortCode: 'D3',
  },
  {
    id: 'med-antiseptic-kit',
    name: 'First-Aid Antiseptic & Dressing Kit',
    manufacturer: 'SafeAid Medical (Demo)',
    category: 'First Aid',
    form: 'Assorted Box',
    packSize: '12-piece home kit',
    price: 295,
    requiresPrescription: false,
    description: 'Compact home kit with sterile gauze pads, adhesive bandages, medical tape, and gentle antiseptic wipes.',
    accentHex: '#65B83D',
    shortCode: 'FA',
  },
  {
    id: 'med-digital-thermo',
    name: 'Digital Flex-Tip Thermometer',
    manufacturer: 'ClearPulse Devices (Demo)',
    category: 'Home Monitoring',
    form: 'Device',
    packSize: '1 unit with storage case',
    price: 340,
    requiresPrescription: false,
    description: 'Easy-to-read LCD digital thermometer with memory recall for last reading and gentle flexible tip.',
    accentHex: '#1557B8',
    shortCode: 'DT',
  },
  {
    id: 'med-amoxicillin-rx',
    name: 'Amoxicillin 500 mg Capsules',
    manufacturer: 'MedTrust Pharma (Demo)',
    category: 'Prescription Antibiotics',
    form: 'Capsules',
    packSize: 'Strip of 10 capsules',
    price: 128,
    requiresPrescription: true,
    description: 'Prescription-only antibiotic. A valid doctor prescription upload is mandatory before pharmacy verification.',
    accentHex: '#B45309',
    shortCode: 'Rx',
  },
  {
    id: 'med-metformin-rx',
    name: 'Metformin 500 mg SR Tablets',
    manufacturer: 'Arogya LifeSciences (Demo)',
    category: 'Diabetes Care (Rx)',
    form: 'Sustained-Release Tablets',
    packSize: 'Strip of 15 tablets',
    price: 94,
    requiresPrescription: true,
    description: 'Prescription-only blood glucose management tablet. Requires verified prescription attachment at checkout.',
    accentHex: '#B45309',
    shortCode: 'Rx',
  },
  {
    id: 'med-saline-nasal',
    name: 'Isotonic Saline Nasal Spray',
    manufacturer: 'BreatheEasy Health (Demo)',
    category: 'Respiratory Care',
    form: 'Nasal Spray',
    packSize: '20 ml metered bottle',
    price: 145,
    requiresPrescription: false,
    description: 'Drug-free saline mist to soothe dry nasal passages and support gentle clearing of dust or mild congestion.',
    accentHex: '#2563EB',
    shortCode: 'NS',
  },
];

export const CURATED_HEALTH_TIPS: HealthTipItem[] = [
  {
    id: 'tip-hydration-morning',
    title: 'Start Your Morning with Plain Water',
    category: 'Hydration',
    summary: 'Drinking a glass of water shortly after waking helps gently rehydrate your body after overnight rest.',
    details: 'Overnight breathing and perspiration gradually lower hydration levels. Keeping a clean glass or bottle of plain water by your bedside makes it easy to drink 250–300 ml before tea or coffee, supporting alertness and comfortable digestion throughout the morning.',
    keyTakeaway: 'Pair your morning routine with one glass of clean water before caffeine.',
    source: 'curated',
  },
  {
    id: 'tip-balanced-plate',
    title: 'Build a Colorful Balanced Thali',
    category: 'Nutrition',
    summary: 'Fill half your plate with seasonal vegetables and fruit, a quarter with protein, and a quarter with whole grains.',
    details: 'Everyday home-cooked meals become noticeably more nourishing when you include dal, eggs, paneer, sprouts, or curd alongside varied seasonal vegetables and whole grains such as roti, brown rice, or millets. Steady portions help maintain balanced energy without heavy afternoon crashes.',
    keyTakeaway: 'Aim for color, fiber, and a source of protein at each main meal.',
    source: 'curated',
  },
  {
    id: 'tip-walk-breaks',
    title: 'Take 10-Minute Walks After Meals',
    category: 'Fitness',
    summary: 'A relaxed ten-minute stroll after lunch or dinner supports digestion and steadier afternoon energy.',
    details: 'You do not need an intense gym session to build consistent movement. Gentle walking around your home, corridor, or neighborhood after meals encourages circulation, loosens stiff joints from desk work, and helps accumulate healthy weekly activity minutes effortlessly.',
    keyTakeaway: 'Short, consistent walks after meals add up faster than occasional intense workouts.',
    source: 'curated',
  },
  {
    id: 'tip-sleep-screens',
    title: 'Dim Bright Screens Before Bedtime',
    category: 'Sleep',
    summary: 'Stepping away from phones 45 minutes before sleep helps your mind wind down naturally.',
    details: 'Bright evening screens and rapid scrolling keep the brain alert when it should be preparing for rest. Try reading a few paper pages, doing light stretching, or setting your phone to charge across the room while keeping a consistent sleep and wake schedule.',
    keyTakeaway: 'Protect the last 45 minutes before bed as a quiet, low-light wind-down window.',
    source: 'curated',
  },
  {
    id: 'tip-box-breathing',
    title: 'Reset Stress with Slow Box Breathing',
    category: 'Mental Wellness',
    summary: 'Four gentle counts in, hold, out, and pause can help lower momentary tension in under two minutes.',
    details: 'When feeling overwhelmed during work or caregiving, sit comfortably with relaxed shoulders. Breathe in through your nose for 4 seconds, pause for 4 seconds, exhale softly for 4 seconds, and rest for 4 seconds. Repeat four rounds to signal calm to your nervous system.',
    keyTakeaway: 'Even one minute of slow breathing creates space before reacting to stress.',
    source: 'curated',
  },
  {
    id: 'tip-hand-hygiene',
    title: 'Wash Hands Properly for 20 Seconds',
    category: 'Preventive Healthcare',
    summary: 'Thorough handwashing with soap before meals and after returning home sharply lowers everyday infections.',
    details: 'Lather soap across palms, backs of hands, between fingers, and around fingernails for about twenty seconds before rinsing under running water. This simple habit remains one of the most dependable ways to protect children and elders from seasonal colds and stomach bugs.',
    keyTakeaway: 'Soap, running water, and 20 full seconds form a strong daily health barrier.',
    source: 'curated',
  },
  {
    id: 'tip-annual-checkup',
    title: 'Keep a Simple Personal Health Folder',
    category: 'General Health',
    summary: 'Organizing prescriptions, allergy notes, and blood pressure readings saves crucial time during doctor visits.',
    details: 'Maintain a neat folder or digital backup with current medicines, past reports, vaccination dates, and family health history. Bringing accurate records to consultations—especially in urgent situations—helps clinicians give safer, more tailored guidance.',
    keyTakeaway: 'Clear health records make every doctor conversation safer and faster.',
    source: 'curated',
  },
];

export const FIRST_AID_GUIDES: FirstAidGuide[] = [
  {
    id: 'fa-bleeding',
    title: 'Minor Cuts & Heavy Bleeding',
    urgency: 'Call 112 immediately if bleeding does not stop or spurts',
    steps: [
      'Ensure the scene is safe and wash your hands or wear clean gloves if available.',
      'Apply firm, steady direct pressure over the wound using a sterile gauze pad or clean cloth.',
      'If blood soaks through, add another cloth on top without removing the first layer.',
      'Elevate the injured limb gently above heart level if there is no suspected fracture.',
    ],
    avoid: 'Do not apply unsterile home pastes, turmeric, or coffee powder to open deep wounds.',
  },
  {
    id: 'fa-burns',
    title: 'Thermal Burns & Scalds',
    urgency: 'Seek urgent care for large, deep, facial, chemical, or electrical burns',
    steps: [
      'Move the person away from the heat source safely.',
      'Cool the burn under cool (not ice-cold) running water for 15–20 minutes.',
      'Gently remove tight rings or watches near the area before swelling starts.',
      'Cover loosely with a clean non-fluffy cloth or sterile dressing.',
    ],
    avoid: 'Never apply ice, butter, toothpaste, or oil, and do not pop blisters.',
  },
  {
    id: 'fa-choking',
    title: 'Choking (Conscious Adult)',
    urgency: 'Call 112 immediately if the person cannot speak, cough, or breathe',
    steps: [
      'Encourage forceful coughing if the person can still make sound.',
      'If silent or unable to breathe, stand behind them and give up to 5 firm back blows between the shoulder blades.',
      'If still blocked, perform up to 5 abdominal thrusts (inward and upward above the navel).',
      'Alternate 5 back blows and 5 thrusts until cleared or emergency responders take over.',
    ],
    avoid: 'Do not perform blind finger sweeps inside the mouth.',
  },
  {
    id: 'fa-heatstroke',
    title: 'Heat Exhaustion & Heatstroke',
    urgency: 'Confusion, fainting, or hot dry skin is a medical emergency — call 112',
    steps: [
      'Move the person into shade or a cool, ventilated room immediately.',
      'Loosen outer clothing and apply cool damp cloths to the neck, armpits, and wrists.',
      'If fully alert and able to swallow, offer small sips of cool water or ORS.',
      'Monitor alertness continuously until medical help arrives.',
    ],
    avoid: 'Never force fluids into someone who is drowsy, confused, or unconscious.',
  },
  {
    id: 'fa-chest-pain',
    title: 'Suspected Heart Attack / Severe Chest Pain',
    urgency: 'Emergency — call 112 or Ambulance 108 immediately',
    steps: [
      'Help the person stop all activity and sit comfortably in a half-upright position.',
      'Loosen tight clothing around the neck and chest.',
      'Stay calm beside them and arrange immediate emergency transport rather than having them drive.',
      'Share known medical history and current medications with arriving paramedics.',
    ],
    avoid: 'Do not wait to see if crushing chest pain, arm/jaw spread, or breathlessness goes away on its own.',
  },
];

export const SAMPLE_HOSPITALS = [
  {
    id: 'hosp-1',
    name: 'District Government General Hospital (Placeholder)',
    type: 'Public Emergency Care',
    hours: '24/7 Emergency Unit',
    note: 'Replace with your city’s verified nearest public hospital details.',
  },
  {
    id: 'hosp-2',
    name: 'Community Health Centre / Primary Clinic (Placeholder)',
    type: 'Primary & Urgent Care',
    hours: '24/7 On-Call Stabilization',
    note: 'Use the map lookup link below to locate verified hospitals near your live location.',
  },
  {
    id: 'hosp-3',
    name: 'Multi-Speciality Trauma Centre (Placeholder)',
    type: 'Trauma & ICU Facility',
    hours: '24/7 Ambulance Bay',
    note: 'Always dial 112 first for coordinated emergency ambulance dispatch in India.',
  },
];
