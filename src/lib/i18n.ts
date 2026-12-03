"use client";

import { useCallback, useSyncExternalStore } from "react";

export const LANGUAGES = [
  { code: "en", label: "English", native: "English", locale: "en-IN" },
  { code: "hi", label: "Hindi", native: "हिन्दी", locale: "hi-IN" },
] as const;

export type LanguageCode = (typeof LANGUAGES)[number]["code"];

/** Hindi strings keyed by their English source text; a missing key falls back to English. */
const HI: Record<string, string> = {
  // Top bar
  "Search students, staff, classes…": "विद्यार्थी, कर्मचारी, कक्षाएँ खोजें…",
  Search: "खोजें",
  Session: "सत्र",
  UDISE: "यूडाइस",
  Medium: "माध्यम",
  English: "अंग्रेज़ी",
  Hindi: "हिन्दी",
  "English & Hindi": "अंग्रेज़ी और हिन्दी",
  Urdu: "उर्दू",
  "Not Configured": "दर्ज नहीं",
  "Not set": "दर्ज नहीं",
  "Open navigation menu": "नेविगेशन मेनू खोलें",
  "Open calendar": "कैलेंडर खोलें",
  Calendar: "कैलेंडर",
  Today: "आज",
  "Previous month": "पिछला महीना",
  "Next month": "अगला महीना",
  Language: "भाषा",
  "Choose language": "भाषा चुनें",
  "Sign out": "साइन आउट",
  Logout: "लॉग आउट",
  "Full screen": "पूर्ण स्क्रीन",
  "Exit full screen": "पूर्ण स्क्रीन से बाहर निकलें",
  "Signing out": "साइन आउट हो रहा है",
  "Are you sure you want to sign out?": "क्या आप वाकई साइन आउट करना चाहते हैं?",
  Cancel: "रद्द करें",
  "Read Only": "केवल पढ़ने के लिए",
  Photo: "फ़ोटो",
  "My Account": "मेरा खाता",
  "Coming soon": "जल्द आ रहा है",
  // Profile menu
  Account: "खाता",
  "School Management": "विद्यालय प्रबंधन",
  "Leadership details have not been added to the school profile yet.":
    "विद्यालय प्रोफ़ाइल में अभी नेतृत्व का विवरण नहीं जोड़ा गया है।",
  "Not added yet. Fill it in School Profile.":
    "अभी नहीं जोड़ा गया। इसे विद्यालय प्रोफ़ाइल में भरें।",
  Principal: "प्रधानाचार्य",
  "Vice Principal": "उप-प्रधानाचार्य",
  "Platform Console": "प्लेटफ़ॉर्म कंसोल",
  "School Settings": "विद्यालय सेटिंग्स",
  "School Profile": "विद्यालय प्रोफ़ाइल",
  "Take Attendance": "उपस्थिति लें",
  "Fees Management": "शुल्क प्रबंधन",
  "Help & Support": "सहायता",
  "For help with your school workspace, contact your platform administrator and share the details below.":
    "अपने विद्यालय वर्कस्पेस में सहायता के लिए प्लेटफ़ॉर्म व्यवस्थापक से संपर्क करें और नीचे दिया गया विवरण साझा करें।",
  "School code": "विद्यालय कोड",
  Workspace: "वर्कस्पेस",
  Close: "बंद करें",
  // Roles
  "Platform Admin": "प्लेटफ़ॉर्म व्यवस्थापक",
  "School Admin": "विद्यालय व्यवस्थापक",
  Teacher: "शिक्षक",
  Accountant: "लेखाकार",
  "Parent / Guardian": "अभिभावक",
  Student: "विद्यार्थी",
  "Management / Trust": "प्रबंधन / ट्रस्ट",
  "Head of School": "विद्यालय प्रमुख",
  // Sidebar
  Dashboard: "डैशबोर्ड",
  "School Dashboard": "विद्यालय डैशबोर्ड",
  "Academic Session": "शैक्षणिक सत्र",
  "Daily Attendance": "दैनिक उपस्थिति",
  "Student Roster": "विद्यार्थी सूची",
  "Student Billing Roll": "विद्यार्थी बिलिंग सूची",
  "Manage Students": "विद्यार्थी प्रबंधन",
  "Curriculum & Classes": "पाठ्यक्रम और कक्षाएँ",
  "Class & Subjects": "कक्षा और विषय",
  "Staff Directory": "कर्मचारी निर्देशिका",
  "Marks & Exams": "अंक और परीक्षाएँ",
  "Exam & Results": "परीक्षा और परिणाम",
  "Academic Settings": "शैक्षणिक सेटिंग्स",
  "Teaching Desk": "शिक्षण डेस्क",
  "Accounts Desk": "लेखा डेस्क",
  "Main Modules": "मुख्य मॉड्यूल",
  Management: "प्रबंधन",
  "Expand Sidebar": "साइडबार फैलाएँ",
  "Collapse Sidebar": "साइडबार छोटा करें",
  "Close menu": "मेनू बंद करें",
  "Go back": "पीछे जाएँ",
  "Go forward": "आगे जाएँ",
  Back: "पीछे",
  Fwd: "आगे",
  "Choose colour": "रंग चुनें",
  Slate: "स्लेटी",
  Orange: "नारंगी",
  Blue: "नीला",
  Emerald: "पन्ना",
  Rose: "गुलाबी",
  Violet: "बैंगनी",
  Amber: "अंबर",
  Cyan: "फ़िरोज़ी",
  Ink: "स्याही",
  Cream: "क्रीम",
};

const DICTIONARIES: Record<LanguageCode, Record<string, string>> = { en: {}, hi: HI };

const STORAGE_KEY = "cg-language";
const listeners = new Set<() => void>();

function readLanguage(): LanguageCode {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "hi" ? "hi" : "en";
  } catch (err) {
    console.error("Unable to read language preference", err);
    return "en";
  }
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

export function setLanguage(code: LanguageCode) {
  try {
    window.localStorage.setItem(STORAGE_KEY, code);
  } catch (err) {
    console.error("Unable to save language preference", err);
  }
  document.documentElement.lang = code;
  listeners.forEach((l) => l());
}

/** Current UI language; "en" during SSR to keep hydration stable. */
export function useLanguage(): LanguageCode {
  return useSyncExternalStore(subscribe, readLanguage, () => "en");
}

export const translate = (text: string, code: LanguageCode) => DICTIONARIES[code][text] ?? text;

/** Returns `t(english)` for the current language, plus its locale for dates/numbers. */
export function useT() {
  const language = useLanguage();
  const t = useCallback((text: string) => translate(text, language), [language]);
  const locale = LANGUAGES.find((l) => l.code === language)?.locale ?? "en-IN";
  return { t, language, locale };
}
