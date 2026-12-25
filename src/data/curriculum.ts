import type { AiTool, CertRecord, ModuleItem, QuizQuestion } from '../types/study';

export const SHEET_WEB_APP_URL =
  'https://script.google.com/macros/s/AKfycbz-Hxwx5KgKDZgCOmE7MCZpQeCAZWnHMRe2My9aH3x7D6pvW4QAT6FdUeMrbLo4_fYG/exec';

export const LESSON_TIMER_SECONDS = 300; // 5 minutes per lesson
export const EXAM_PASS_SCORE = 8; // 8 / 10 required to pass

export const MODULES: ModuleItem[] = [
  {
    id: 'm1',
    number: '01',
    title: 'Module 1: AI Tools & Basics',
    subtitle: 'தொடக்கநிலையாளர்களுக்கான முக்கிய AI கருவிகள் மற்றும் பயன்பாடு',
    badge: '4 Lessons',
    lessons: [
      {
        id: 'l1',
        title: '1. AI என்றால் என்ன? (Beginners Guide)',
        def: 'AI (Artificial Intelligence) என்பது மனிதனைப் போல யோசித்து, கற்றுக்கொண்டு, கேள்விகளுக்குப் பதிலளிக்கும் திறன் கொண்ட மென்பொருள்.',
        detail:
          'நீங்கள் கொடுக்கும் உள்ளீட்டை (Prompt / Input) அடிப்படையாகக் கொண்டு கட்டுரை எழுதுவது, மொழிபெயர்ப்பது, கோட் உருவாக்குவது, மற்றும் படங்களை வடிவமைப்பது போன்ற வேலைகளை AI நொடிகளில் செய்யும். 2027-இல் ஒவ்வொரு துறையிலும் AI ஒரு அடிப்படைத் திறனாக இருக்கும்.',
        prompt:
          'Explain Artificial Intelligence to a complete beginner in simple Tamil with 2 everyday examples.',
      },
      {
        id: 'l2',
        title: '2. ChatGPT, Gemini & Claude ஒப்பீடு',
        def: 'ஒவ்வொரு AI மாடலுக்கும் தனித்துவமான பலமும் சிறந்த பயன்பாட்டுத் தளமும் உண்டு.',
        detail:
          'ChatGPT பொதுவான எழுத்து மற்றும் brainstorming-க்கு சிறந்தது; Google Gemini Google Workspace, YouTube மற்றும் multimodal தேடல்களுக்கு மிகச் சிறந்தது; Claude நீண்ட ஆவணங்கள் மற்றும் நுணுக்கமான எழுத்துக்குச் சிறந்தது.',
        prompt:
          'Compare ChatGPT, Google Gemini, and Claude in a simple table for a beginner student in 2027.',
      },
      {
        id: 'l3',
        title: '3. AI Design & Image Generation Tools',
        def: 'Canva Magic Studio, Midjourney, Leonardo AI போன்றவை காட்சிகளை உருவாக்க உதவுகின்றன.',
        detail:
          'நீங்கள் விரும்பும் poster, YouTube thumbnail, logo அல்லது social media வடிவமைப்பை சில தெளிவான ஆங்கில வரிகளில் விவரித்தால் AI அதை உடனே உருவாக்கித் தரும்.',
        prompt:
          'Write 3 eye-catching poster headline ideas in Tamil for a beginner AI workshop.',
      },
      {
        id: 'l4',
        title: '4. AI Video, Audio & Research Assistants',
        def: 'நீண்ட தகவல்களைச் சுருக்கவும், வீடியோ/ஆடியோ எடிட்டிங்கை வேகப்படுத்தவும் உதவும் கருவிகள்.',
        detail:
          'Perplexity, NotebookLM போன்ற கருவிகள் PDF குறிப்புகள் மற்றும் ஆராய்ச்சியை எளிதாக்கும். CapCut மற்றும் Runway போன்றவை captions மற்றும் short video edits-ஐ நொடிகளில் முடிக்கும்.',
        prompt:
          'Summarize these 5 study notes into 3 bullet points with clear action steps in Tamil.',
      },
    ],
  },
  {
    id: 'm2',
    number: '02',
    title: 'Module 2: Effective 4-Part Prompting',
    subtitle: 'சரியான கேள்வி கேட்டு துல்லியமான பதில் பெறுவது எப்படி',
    badge: '4 Lessons',
    lessons: [
      {
        id: 'l5',
        title: '5. 4-Part Prompt Formula (Role + Task + Context + Format)',
        def: 'Role, Task, Context, Format ஆகிய 4 பகுதிகளையும் சேர்த்து எழுதும் Prompt மிகச் சிறந்த பதிலைத் தரும்.',
        detail:
          'வெறும் "Resume எழுது" என்பதற்குப் பதிலாக யாருக்காக (Role), என்ன வேலை (Task), எந்தச் சூழல் (Context), எந்த வடிவம் (Format) எனத் தெளிவாகக் கூறினால் AI தொழில்முறை தரத்தில் பதிலளிக்கும்.',
        prompt:
          'Act as a career coach (Role). Write a 3-line LinkedIn headline (Task) for a fresh IT graduate applying for AI support roles (Context). Give 3 options as bullet points (Format).',
      },
      {
        id: 'l6',
        title: '6. Few-Shot Examples (உதாரணம் காட்டிப் பழக்குதல்)',
        def: 'AI-க்கு 1 அல்லது 2 உதாரணங்களைக் கொடுத்து அதே பாணியில் பதிலளிக்க வைக்கும் முறை.',
        detail:
          'உங்களுக்குத் தேவையான மொழிநடை, நீளம் அல்லது வடிவமைப்பை ஒரு சிறிய உதாரணமாகக் கொடுத்தால் AI அதைத் துல்லியமாகப் பின்பற்றி அடுத்து வரும் கேள்விகளுக்குப் பதிலளிக்கும்.',
        prompt:
          'Translate tech words to simple Tamil like this:\nPrompt -> கட்டளை\nModel -> மாதிரி\nNow translate: Workflow -> ?',
      },
      {
        id: 'l7',
        title: '7. Iterative Refinement (மேம்படுத்தி கேட்பது)',
        def: 'முதல் பதிலிலேயே நிறுத்தாமல், தொடர்ச்சியான கேள்விகள் மூலம் பதிலை மெరుగుப்படுத்தும் முறை.',
        detail:
          '"இன்னும் எளிமையாகச் சொல்", "உதாரணம் சேர்", "5 புள்ளிகளில் சுருக்கு" போன்ற follow-up கட்டளைகளைப் பயன்படுத்தினால் உங்கள் தேவைக்கு ஏற்ற இறுதி வடிவம் கிடைக்கும்.',
        prompt:
          'Rewrite your previous answer in simpler Tamil suitable for a school student, using 4 short bullet points.',
      },
      {
        id: 'l8',
        title: '8. Fact-Checking & Hallucination Control',
        def: 'AI சில நேரங்களில் நம்பிக்கையுடன் தவறான தகவலை (Hallucination) தருவதைக் கண்டறிந்து சரிபார்த்தல்.',
        detail:
          'முக்கியமான தேதிகள், மருத்துவம், சட்டம், மற்றும் நிதி தொடர்பான தகவல்களை எப்போதும் அதிகாரப்பூர்வ மூல ஆதாரங்களில் (official sources) சரிபார்க்க வேண்டும்.',
        prompt:
          'List 3 assumptions in your answer above and tell me which exact facts I should double-check.',
      },
    ],
  },
  {
    id: 'm3',
    number: '03',
    title: 'Module 3: Daily AI Workflows',
    subtitle: 'தினசரி வாழ்க்கை மற்றும் படிப்பை வேகப்படுத்தும் அமைப்புகள்',
    badge: '3 Lessons',
    lessons: [
      {
        id: 'l9',
        title: '9. Morning Planning & Smart Study System',
        def: 'தினமும் காலை 5 நிமிடங்களில் உங்கள் நாளைத் திட்டமிடவும் பாடங்களைப் பிரிக்கவும் AI உதவும்.',
        detail:
          'உங்களிடம் உள்ள வேலைகளின் பட்டியலை AI-இடம் கொடுத்து, முன்னுரிமை (priority) வாரியாக 2 மணி நேரப் படிப்பு அட்டவணையாக மாற்றலாம். Exam revision-க்கு Flashcards & Quiz உருவாக்கலாம்.',
        prompt:
          'Turn these 5 tasks into a realistic 90-minute evening study plan with one 5-minute break.',
      },
      {
        id: 'l10',
        title: '10. Email, WhatsApp & Content Drafting',
        def: 'தொழில்முறை மின்னஞ்சல்கள் மற்றும் மரியாதையான பதில்களை நொடிகளில் உருவாக்குதல்.',
        detail:
          'வாடிக்கையாளர்களுக்குப் பதிலளிக்க, leave letter எழுத, அல்லது சமூக வலைத்தளப் பதிவுகளைத் திட்டமிட AI உங்கள் எழுத்து உதவியாளராகச் செயல்படும்.',
        prompt:
          'Rewrite this message politely and concisely for a client follow-up in professional English.',
      },
      {
        id: 'l11',
        title: '11. Privacy & Safe AI Usage Rules',
        def: 'தனிப்பட்ட மற்றும் முக்கியமான தகவல்களைப் பாதுகாக்கும் அடிப்படை விதிகள்.',
        detail:
          'Passwords, OTP, Bank details, NIC/ID எண்கள் மற்றும் ரகசிய நிறுவனத் தகவல்களை எந்த பொது AI தளத்திலும் ஒருபோதும் உள்ளிட வேண்டாம்.',
        prompt:
          'Give me a 4-point safety checklist for beginners using free AI tools on a smartphone.',
      },
    ],
  },
  {
    id: 'm4',
    number: '04',
    title: 'Module 4: Future-Proofing & Career Boost for 2027',
    subtitle: 'AI காலத்தில் உங்கள் வேலை, தொழில் மற்றும் எதிர்காலத்தை உயர்த்துதல்',
    badge: '3 Lessons',
    lessons: [
      {
        id: 'l12',
        title: '12. AI Agents & Automation Basics',
        def: 'ஒரே ஒரு கட்டளையில் பல படிகளைத் திட்டமிட்டு முடிக்கும் தானியங்கி அமைப்புகள்.',
        detail:
          'எதிர்காலத்தில் AI வெறும் பதில் சொல்பவராக இல்லாமல், ஆராய்ச்சி → எழுத்து → வடிவமைப்பு என முழு workflow-ஐயும் இணைக்கும் AI Agent-ஆகச் செயல்படும்.',
        prompt:
          'Design a simple weekly content workflow combining research, drafting, design, and final review.',
      },
      {
        id: 'l13',
        title: '13. Portfolio & Proof of Work',
        def: 'சான்றிதழை விட நீங்கள் உருவாக்கிய 3 நிஜமான திட்டங்கள் (Projects) அதிக மதிப்பு கொண்டவை.',
        detail:
          'நீங்கள் கற்றுக்கொண்ட Prompts, Templates, Mini Case Studies ஆகியவற்றை LinkedIn அல்லது Portfolio-வில் வெளியிட்டால் வேலை வாய்ப்புகள் விரைவில் தேடி வரும்.',
        prompt:
          'Suggest 3 beginner AI portfolio projects I can build without coding in one weekend.',
      },
      {
        id: 'l14',
        title: '14. 90-Day AI Career Roadmap',
        def: 'தொடர்ச்சியான 15 நிமிட தினசரி பயிற்சியே 2027-இல் உங்களை முன்னிலையில் வைக்கும்.',
        detail:
          'முதல் 30 நாட்கள் அடிப்படை கருவிகள், அடுத்த 30 நாட்கள் Prompt & Workflows, கடைசி 30 நாட்கள் நிஜத் திட்டம் (Real Project) எனப் பிரித்து முன்னேறுங்கள்.',
        prompt:
          'Create a 90-day AI skill growth roadmap in Tamil for a beginner spending 15 minutes daily.',
      },
    ],
  },
];

export const TOTAL_LESSONS = MODULES.reduce((acc, m) => acc + m.lessons.length, 0);

export const AI_TOOLS: AiTool[] = [
  {
    name: 'ChatGPT',
    cat: 'writing',
    desc: 'Drafting emails, brainstorming ideas, and clear step-by-step writing.',
    url: 'chatgpt.com',
  },
  {
    name: 'Claude',
    cat: 'writing',
    desc: 'Long document summaries, polished essays, and nuanced editing.',
    url: 'claude.ai',
  },
  {
    name: 'Canva Magic Studio',
    cat: 'image',
    desc: 'Fast social media graphics, posters, and presentation slides.',
    url: 'canva.com',
  },
  {
    name: 'Leonardo AI',
    cat: 'image',
    desc: 'Creative illustrations, thumbnails, and concept visuals.',
    url: 'leonardo.ai',
  },
  {
    name: 'GitHub Copilot',
    cat: 'coding',
    desc: 'Smart code autocomplete and inline explanations inside editors.',
    url: 'github.com/features/copilot',
  },
  {
    name: 'Cursor AI',
    cat: 'coding',
    desc: 'AI-first code editor for building web apps faster.',
    url: 'cursor.com',
  },
  {
    name: 'Notion AI',
    cat: 'productivity',
    desc: 'Organizing tasks, meeting notes, and personal workflows.',
    url: 'notion.so',
  },
  {
    name: 'Google Gemini',
    cat: 'productivity',
    desc: 'Workspace help, multimodal reasoning, and quick research.',
    url: 'gemini.google.com',
  },
  {
    name: 'NotebookLM',
    cat: 'study',
    desc: 'Upload PDFs/notes and study with grounded AI summaries.',
    url: 'notebooklm.google',
  },
  {
    name: 'Perplexity',
    cat: 'study',
    desc: 'Source-cited research answers for faster learning.',
    url: 'perplexity.ai',
  },
];

export const QUIZZES: QuizQuestion[] = [
  {
    id: 'q1',
    q: '4-Part Prompt Formula-வில் மிகச் சிறந்தது எது?',
    options: [
      'Role + Task + Context + Format',
      'ஒரே ஒரு வார்த்தை மட்டும்',
      'Random emojis',
      'Password சேர்ப்பது',
    ],
    answer: 0,
    explain: 'Role, Task, Context, Format ஆகிய 4 பகுதிகளும் தெளிவான, துல்லியமான பதிலைத் தரும்.',
  },
  {
    id: 'q2',
    q: 'AI கருவிகளில் எதை ஒருபோதும் பகிரக் கூடாது?',
    options: [
      'பொதுவான படிப்புத் தலைப்புகள்',
      'OTP, Passwords & Bank details',
      'Sample project ideas',
      'Study goals',
    ],
    answer: 1,
    explain: 'தனிப்பட்ட மற்றும் நிதி சார்ந்த ரகசியத் தகவல்களை எப்போதும் பாதுகாக்க வேண்டும்.',
  },
  {
    id: 'q3',
    q: 'AI சில நேரங்களில் தவறான தகவலைத் தருவதற்கு என்ன பெயர்?',
    options: ['Hallucination', 'Automation', 'Formatting', 'Portfolio'],
    answer: 0,
    explain: 'AI தவறான தகவலை நம்பிக்கையுடன் உருவாக்குவது Hallucination எனப்படும்.',
  },
  {
    id: 'q4',
    q: '2027-இல் உங்கள் career-ஐ உயர்த்த எது மிக முக்கியம்?',
    options: [
      'Proof of Work & daily practice',
      'மனப்பாடம் மட்டும்',
      'Tool-ஐ திறக்காமல் இருப்பது',
      'Copy-paste மட்டும்',
    ],
    answer: 0,
    explain: 'நிஜமான திட்டங்களும் தொடர்ச்சியான பயிற்சியும் உங்களைத் தனித்து அடையாளம் காட்டும்.',
  },
];

export const FINAL_EXAM_QUESTIONS: QuizQuestion[] = [
  {
    id: 'fe1',
    q: '1. Artificial Intelligence (AI) என்றால் என்ன? (What is AI?)',
    options: [
      'மனிதனைப் போல யோசித்து, கற்றுக்கொண்டு பதிலளிக்கும் மென்பொருள்',
      'வெறும் கால்குலேட்டர் மட்டும்',
      'இணைய இணைப்பு இல்லாத வன்பொருள்',
      'பழைய புத்தகக் காப்பகம்',
    ],
    answer: 0,
    explain: 'AI என்பது உள்ளீட்டை (Prompt) அடிப்படையாகக் கொண்டு கற்றுக்கொண்டு செயல்படும் மென்பொருள்.',
  },
  {
    id: 'fe2',
    q: '2. Google Workspace மற்றும் Multimodal தேடல்களுக்கு மிகச் சிறந்த AI கருவி எது?',
    options: ['Google Gemini', 'Notepad', 'Paint', 'File Manager'],
    answer: 0,
    explain: 'Google Gemini Google Workspace மற்றும் multimodal பணிகளுக்கு மிகவும் சிறந்தது.',
  },
  {
    id: 'fe3',
    q: '3. AI Image & Poster Design உருவாக்கப் பயன்படும் கருவிகள் எவை?',
    options: [
      'Canva Magic Studio & Leonardo AI',
      'Excel & Calculator',
      'WinRAR & VLC',
      'Control Panel',
    ],
    answer: 0,
    explain: 'Canva Magic Studio, Midjourney மற்றும் Leonardo AI படங்களை உருவாக்க உதவுகின்றன.',
  },
  {
    id: 'fe4',
    q: '4. 4-Part Prompt Formula-இன் சரியான நான்கு பகுதிகள் எவை?',
    options: [
      'Role + Task + Context + Format',
      'Name + Age + City + Phone',
      'Copy + Paste + Save + Delete',
      'Title + Link + Emoji + Tag',
    ],
    answer: 0,
    explain: 'Role, Task, Context, Format ஆகிய நான்கையும் சேர்த்தால் துல்லியமான பதில் கிடைக்கும்.',
  },
  {
    id: 'fe5',
    q: '5. AI-க்கு 1 அல்லது 2 உதாரணங்களைக் கொடுத்து அதே பாணியில் பதிலளிக்க வைக்கும் முறை எது?',
    options: ['Few-Shot Prompting', 'Zero-Data Mode', 'Silent Mode', 'Hard Reset'],
    answer: 0,
    explain: 'உதாரணம் காட்டிப் பழக்குவது Few-Shot Prompting எனப்படும்.',
  },
  {
    id: 'fe6',
    q: '6. AI நம்பிக்கையுடன் தவறான தகவலைத் தருவதற்கு என்ன பெயர்?',
    options: ['Hallucination', 'Encryption', 'Compression', 'Navigation'],
    answer: 0,
    explain: 'AI தவறான தகவலை உருவாக்குவதை Hallucination என்கிறோம்; எப்போதும் சரிபார்க்க வேண்டும்.',
  },
  {
    id: 'fe7',
    q: '7. முதல் பதிலிலேயே நிறுத்தாமல் follow-up கேள்விகள் கேட்டு மேம்படுத்துவது எது?',
    options: [
      'Iterative Refinement',
      'Random Guessing',
      'Blind Copy',
      'Data Deletion',
    ],
    answer: 0,
    explain: 'Iterative Refinement மூலம் நமக்குத் தேவையான இறுதி வடிவத்தைப் பெறலாம்.',
  },
  {
    id: 'fe8',
    q: '8. PDF குறிப்புகள் மற்றும் ஆராய்ச்சிக்கு உதவும் AI கருவிகள் எவை?',
    options: [
      'NotebookLM & Perplexity',
      'Bluetooth & GPS',
      'Camera & Gallery',
      'Clock & Alarm',
    ],
    answer: 0,
    explain: 'NotebookLM மற்றும் Perplexity நீண்ட ஆவணங்களைச் சுருக்கவும் ஆதாரத்துடன் பதில் தரவும் உதவுகின்றன.',
  },
  {
    id: 'fe9',
    q: '9. இலவச AI கருவிகளில் ஒருபோதும் உள்ளிடக் கூடாதவை எவை?',
    options: [
      'Passwords, OTP, Bank details & NIC எண்கள்',
      'பொதுவான படிப்புத் தலைப்புகள்',
      'Sample prompt ideas',
      'Morning study plans',
    ],
    answer: 0,
    explain: 'தனிப்பட்ட மற்றும் நிதி சார்ந்த ரகசியத் தகவல்களை எப்போதும் பாதுகாக்க வேண்டும்.',
  },
  {
    id: 'fe10',
    q: '10. 2027-இல் உங்கள் career-ஐ உயர்த்த எது மிக அதிக மதிப்பு கொண்டது?',
    options: [
      'Proof of Work (3 நிஜமான AI Projects) & தினசரி பயிற்சி',
      'Prompt-ஐ ஒருபோதும் முயற்சி செய்யாதிருப்பது',
      'ரகசியத் தரவுகளைப் பகிர்வது',
      'மனப்பாடம் மட்டும்',
    ],
    answer: 0,
    explain: 'சான்றிதழுடன் சேர்த்து நீங்கள் உருவாக்கிய நிஜமான AI திட்டங்களே வேலை வாய்ப்புகளைத் தரும்.',
  },
];

export const SAMPLE_PROMPT_PARTS = {
  role: 'Senior Tamil AI Mentor',
  task: 'Create a 5-day beginner study plan for ChatGPT and Gemini',
  context: 'I have 15 minutes per day and zero coding background',
  format: 'Clean table with Tamil tips and one daily practice prompt',
};

export const DEFAULT_CERTS: Record<string, CertRecord> = {
  'AI2K27-TMP-1001': {
    studentName: 'Demo Scholar',
    date: 'December 25, 2026',
    issuer: 'tutor_manzeerpro',
    founder: 'MHD_MANZEER',
  },
  'AI2K27-TMP-2026': {
    studentName: 'AI 2K27 Graduate',
    date: 'December 25, 2026',
    issuer: 'tutor_manzeerpro',
    founder: 'MHD_MANZEER',
  },
};
