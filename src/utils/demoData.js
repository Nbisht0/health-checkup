export const HERO_IMAGE = '/src/assets/images/hero_neuroaid_care_1795728900676.jpg';

export const DEMO_PATIENTS = [
  {
    id: 'demo-margaret-01',
    fullName: 'Margaret Holloway',
    preferredName: 'Margaret',
    age: 76,
    relationship: 'Mother',
    careNotes: 'Enjoys afternoon garden walks, crossword clues, and family photo albums.',
    dailyScheduleSummary: 'Morning tea at 8:00 AM · Afternoon walk at 4:00 PM',
    engagementStatus: 'Active daily routine',
    familyCircleCount: 4,
    upcomingReminderCount: 3,
  },
  {
    id: 'demo-arthur-02',
    fullName: 'Arthur Bennett',
    preferredName: 'Arthur',
    age: 81,
    relationship: 'Grandfather',
    careNotes: 'Prefers large-text audio prompts and classic music memory sessions.',
    dailyScheduleSummary: 'Breakfast & hydration at 8:30 AM · Evening reading at 7:00 PM',
    engagementStatus: 'Consistent morning check-ins',
    familyCircleCount: 3,
    upcomingReminderCount: 2,
  },
];

export const DEMO_REMINDERS = [
  {
    id: 'rem-1',
    patientId: 'demo-margaret-01',
    time: '08:00 AM',
    title: 'Morning Medication & Warm Tea',
    category: 'Medication',
    instructions: 'Take prescribed morning tablets with a full glass of water.',
    stateLabel: 'Scheduled',
  },
  {
    id: 'rem-2',
    patientId: 'demo-margaret-01',
    time: '12:30 PM',
    title: 'Midday Meal & Hydration',
    category: 'Hydration',
    instructions: 'Have a light lunch and drink one glass of water.',
    stateLabel: 'Upcoming',
  },
  {
    id: 'rem-3',
    patientId: 'demo-margaret-01',
    time: '04:00 PM',
    title: 'Afternoon Garden Walk',
    category: 'Routine',
    instructions: 'Enjoy 15 minutes outdoors on the shaded patio path.',
    stateLabel: 'Upcoming',
  },
  {
    id: 'rem-4',
    patientId: 'demo-arthur-02',
    time: '07:00 PM',
    title: 'Evening Reading & Wind-Down',
    category: 'Routine',
    instructions: 'Listen to an audiobook chapter before rest.',
    stateLabel: 'Scheduled',
  },
];

export const DEMO_ACTIVITIES = [
  {
    id: 'act-1',
    time: '09:15 AM',
    title: 'Morning Orientation Check-In',
    category: 'Daily Activity',
    summary: 'Reviewed date, weather, and morning plan (Shell Preview).',
  },
  {
    id: 'act-2',
    time: '11:00 AM',
    title: 'Word & Name Recall Session',
    category: 'Cognitive Game',
    summary: 'Planned interactive word association module (Stage 4).',
  },
  {
    id: 'act-3',
    time: '02:30 PM',
    title: 'Family Album Story Prompt',
    category: 'Family Memory',
    summary: 'Guided viewing of familiar family photographs (Stage 3).',
  },
];

export const DEMO_GAME_CATALOG = [
  {
    id: 'memory-match',
    title: 'Memory Pair Match',
    focusArea: 'Visual Recall',
    difficulty: 'Gentle',
    duration: '5–8 min',
    description: 'Match familiar everyday objects and botanical illustrations at an unhurried pace.',
    targetStage: 'Stage 4',
  },
  {
    id: 'word-recall',
    title: 'Everyday Word Recall',
    focusArea: 'Language & Naming',
    difficulty: 'Gentle',
    duration: '5 min',
    description: 'Complete warm, familiar phrases and recognize common household words.',
    targetStage: 'Stage 4',
  },
  {
    id: 'pattern-sequence',
    title: 'Calm Pattern Sequence',
    focusArea: 'Attention & Ordering',
    difficulty: 'Moderate',
    duration: '6–10 min',
    description: 'Follow gentle visual rhythms with clear shapes and high-contrast cards.',
    targetStage: 'Stage 4',
  },
  {
    id: 'daily-sequencing',
    title: 'Daily Routine Steps',
    focusArea: 'Everyday Planning',
    difficulty: 'Gentle',
    duration: '5 min',
    description: 'Arrange simple morning or tea-time steps in a familiar sequence.',
    targetStage: 'Stage 4',
  },
  {
    id: 'sound-memory',
    title: 'Gentle Sound & Melody Match',
    focusArea: 'Auditory Recognition',
    difficulty: 'Gentle',
    duration: '5–7 min',
    description: 'Recognize comforting everyday sounds paired with large visual cards.',
    targetStage: 'Stage 4',
  },
];

export const DEMO_MEMORIES = [
  {
    id: 'mem-1',
    title: 'Hydrangeas Along the Garden Path',
    personOrPlace: 'Botanical Garden · Clara & Margaret',
    yearLabel: 'Spring 2024',
    caption: 'Our favorite Saturday morning walk past the blue hydrangeas and cedar bench.',
    imageUrl: '/src/assets/images/memory_garden_walk_1795728901735.jpg',
    alt: 'Stone garden path lined with blue and white hydrangeas beside a wooden bench in warm sunlight',
  },
  {
    id: 'mem-2',
    title: 'Sunday Afternoon Family Lunch',
    personOrPlace: 'Holloway Family Table',
    yearLabel: 'Autumn 2024',
    caption: 'Everyone gathered around the oak dining table for roast chicken and warm stories.',
    imageUrl: '/src/assets/images/memory_family_dinner_1795728902216.jpg',
    alt: 'Multi-generational family laughing together around a sunlit oak dining table',
  },
];
