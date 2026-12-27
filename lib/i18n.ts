import { CHECKS } from "./constants";
export type Lang = "en" | "hi";
export type T = (s: string, vars?: Record<string, string | number>) => string;

// English text is the key. Anything missing here simply shows in English.
export const HI: Record<string, string> = {
  // navigation and sign-in
  "Home": "होम", "Inspect": "जाँच करें", "Follow-ups": "सुधार के काम", "Admin": "एडमिन", "Sign out": "साइन आउट",
  "admin": "एडमिन", "supervisor": "सुपरवाइज़र", "manager": "मैनेजर",
  "Remakerrs Inspection": "Remakerrs जाँच", "Remakerrs Business Inspection": "Remakerrs बिज़नेस जाँच",
  "Sign in with your work email.": "अपने काम वाले ईमेल से साइन इन करें।", "Enter the code we sent to {n}.": "{n} पर भेजा गया कोड डालें।",
  "Email": "ईमेल", "Code from your email": "ईमेल में आया कोड", "Send code": "कोड भेजें", "Sign in": "साइन इन करें", "Please wait…": "कृपया रुकें…", "Use a different email": "दूसरा ईमेल इस्तेमाल करें",
  "Token has expired or is invalid": "कोड गलत है या उसका समय खत्म हो गया है। नया कोड मंगाएं।", "Invalid login. Check your signal and try again.": "साइन इन नहीं हुआ। नेटवर्क देखें और फिर कोशिश करें।",
  "Waiting for approval": "मंज़ूरी का इंतज़ार है", "You are signed in, but an admin needs to approve your account first. Ask them to open Admin and tap Approve next to your name.": "आप साइन इन हैं, लेकिन पहले एडमिन को आपका अकाउंट मंज़ूर करना होगा। उनसे कहें कि एडमिन पेज खोलकर आपके नाम के आगे “मंज़ूर करें” दबाएं।",
  // home
  "Inspections this month": "इस महीने की जाँच", "Staff passed uniform check": "स्टाफ यूनिफॉर्म जाँच में पास", "Cafés due (over 30 days)": "जाँच बाकी (30 दिन से ज़्यादा)", "Open follow-ups": "बाकी सुधार के काम",
  "Search cafés": "कैफ़े खोजें", "Due": "बाकी", "Last inspected {n}": "पिछली जाँच {n}", "Not inspected yet": "अभी तक जाँच नहीं हुई", "{n} of {m} staff failed": "{m} में से {n} स्टाफ फेल",
  "No cafés match.": "कोई कैफ़े नहीं मिला।", "No cafés assigned to you yet. Ask the admin to give you access.": "आपको अभी कोई कैफ़े नहीं दिया गया है। एडमिन से एक्सेस मांगें।",
  // cafe page
  "All cafés": "सभी कैफ़े", "No address added yet": "पता अभी नहीं डाला गया", "Manager": "मैनेजर", "Map": "नक्शा", "due {n}": "{n} तक", "Update follow-ups": "काम अपडेट करें", "Past inspections": "पिछली जाँच", "No inspections yet.": "अभी तक कोई जाँच नहीं हुई।",
  // follow-ups
  "Problems found in inspections. Mark each one when the café has fixed it.": "जाँच में मिली कमियां। कैफ़े जब ठीक कर दे, तब “ठीक हुआ” दबाएं।", "Nothing open. New problems appear here after an inspection.": "कोई काम बाकी नहीं है। जाँच के बाद नई कमियां यहां दिखेंगी।",
  "Recently fixed": "हाल में ठीक हुए", "Fixed": "ठीक हुआ", "Reopen": "फिर खोलें", "Open": "बाकी", "overdue since {n}": "{n} से देरी", "Saving…": "सेव हो रहा है…",
  "Add follow-up": "काम जोड़ें", "What needs fixing": "क्या ठीक करना है", "Fix by": "कब तक", "Add": "जोड़ें", "None.": "कोई नहीं।",
  // report
  "Café": "कैफ़े", "Report saved. You can send it to the café now.": "रिपोर्ट सेव हो गई। अब आप इसे कैफ़े को भेज सकते हैं।", "out of 100": "100 में से", "Add this café's address and manager": "इस कैफ़े का पता और मैनेजर जोड़ें",
  "Staff uniform and grooming": "स्टाफ की यूनिफॉर्म और साफ-सफाई", "Pass": "पास", "Fail": "फेल", "Fail: {n}": "फेल: {n}", "Feedback: {n}": "सुझाव: {n}", "Photo of {n}": "{n} की फोटो",
  "Inventory shortages": "सामान की कमी", "have {n}, need {m}": "है {n}, चाहिए {m}", "Everything entered is in stock.": "डाला गया सारा सामान मौजूद है।", "No inventory was entered.": "सामान की जानकारी नहीं डाली गई।",
  "Notes": "नोट्स", "What the café should improve": "कैफ़े को क्या सुधारना है", "What we observed": "हमने क्या देखा", "Manager's feedback": "मैनेजर की बात", "Café photos": "कैफ़े की फोटो",
  "Send PDF": "PDF भेजें", "Making PDF…": "PDF बन रही है…", "Download": "डाउनलोड", "Text summary": "मैसेज भेजें", "PDF language": "PDF की भाषा",
  "Send to {n}.": "{n} को भेजें।", "the manager": "मैनेजर", "Send PDF opens your phone's share menu, where you choose WhatsApp or email.": "“PDF भेजें” दबाने पर फोन का शेयर मेन्यू खुलेगा। वहां WhatsApp या ईमेल चुनें।",
  "{n} photos could not be loaded. Refresh this page and make the PDF again before sending it.": "{n} फोटो लोड नहीं हुई। भेजने से पहले पेज रिफ्रेश करके PDF फिर बनाएं।", "This browser can't share files directly, so the PDF was downloaded. Attach it in WhatsApp or email.": "इस ब्राउज़र से फाइल सीधे शेयर नहीं होती, इसलिए PDF डाउनलोड हो गई है। उसे WhatsApp या ईमेल में जोड़कर भेजें।",
  "The PDF is ready. Tap Send PDF once more.": "PDF तैयार है। “PDF भेजें” एक बार और दबाएं।", "Could not make the PDF. Check your signal and try again.": "PDF नहीं बन पाई। नेटवर्क देखें और फिर कोशिश करें।",
  // pdf and message
  "Business inspection report": "बिज़नेस जाँच रिपोर्ट", "Inspection report: {n}": "जाँच रिपोर्ट: {n}", "Phone: {n}": "फोन: {n}", "Attention: {n}": "प्रति: {n}", "Inspected on {n}": "जाँच की तारीख: {n}", "Inspected on {n} by {m}": "जाँच की तारीख: {n}, जाँचकर्ता: {m}",
  "{n} of {m}": "{m} में से {n}", "staff passed the uniform check": "स्टाफ यूनिफॉर्म जाँच में पास", "items short in stock": "सामान कम है", "follow-ups to fix": "काम ठीक करने बाकी", "What needs to be fixed": "क्या ठीक करना है", "by {n}": "{n} तक", "fixed": "ठीक हुआ",
  "Inventory": "सामान", "Item": "सामान", "In stock": "मौजूद", "Needed": "चाहिए", "Status": "स्थिति", "Short": "कम", "OK": "ठीक", "Photo unavailable": "फोटो नहीं मिली", "Page {n} of {m}": "पेज {n} / {m}",
  "Date: {n}": "तारीख: {n}", "Score: {n}/100": "स्कोर: {n}/100", "Staff who failed the uniform check: {n} of {m}": "यूनिफॉर्म जाँच में फेल स्टाफ: {m} में से {n}", "Short items: {n}": "कम सामान: {n}", "none": "कोई नहीं", "Observed: {n}": "हमने देखा: {n}", "Please improve: {n}": "कृपया सुधारें: {n}",
  // inspection form
  "New inspection": "नई जाँच", "Staff": "स्टाफ", "Photos": "फोटो", "Submit": "जमा करें", "Choose café": "कैफ़े चुनें", "Date": "तारीख", "Add staff": "स्टाफ जोड़ें", "Name": "नाम", "Role": "काम", "Take photo and add": "फोटो लें और जोड़ें", "Remove": "हटाएं",
  "Tap Pass to change it to Fail.": "फेल करने के लिए “पास” दबाएं।", "What was wrong? (required)": "क्या गलत था? (ज़रूरी)", "Feedback for this person": "इस व्यक्ति के लिए सुझाव", "What did you observe?": "आपने क्या देखा?", "What should the café improve?": "कैफ़े को क्या सुधारना चाहिए?",
  "Take photo": "फोटो लें", "Note": "नोट", "Note for {n}": "{n} का नोट", "Remove {n} photo": "{n} की फोटो हटाएं", "{n} in stock": "{n} मौजूद", "{n} needed": "{n} चाहिए", "No café chosen": "कैफ़े नहीं चुना", "{n} staff checked, {m} failed": "{n} स्टाफ की जाँच, {m} फेल", "{n} items short": "{n} सामान कम", "{n} café photos": "कैफ़े की {n} फोटो",
  "You can send the PDF after submitting. Submitted reports cannot be edited.": "जमा करने के बाद आप PDF भेज सकते हैं। जमा की गई रिपोर्ट बदली नहीं जा सकती।", "Back": "पीछे", "Next: {n}": "आगे: {n}", "Uploading…": "अपलोड हो रहा है…", "Submit report": "रिपोर्ट जमा करें",
  "That photo could not be read. Please take it again.": "फोटो नहीं खुली। कृपया फिर से लें।", "Enter the staff name first.": "पहले स्टाफ का नाम डालें।", "Choose a café first.": "पहले कैफ़े चुनें।", "Choose the inspection date.": "जाँच की तारीख चुनें।", "Add an explanation for {n}.": "{n} के लिए लिखें कि क्या गलत था।", "Add at least one staff member, item, note or photo.": "कम से कम एक स्टाफ, सामान, नोट या फोटो जोड़ें।", "Take a photo for {n}, or clear its note.": "{n} की फोटो लें, या उसका नोट हटाएं।",
  "You are signed out, or there is no signal. Check your connection and try again.": "आप साइन आउट हो गए हैं या नेटवर्क नहीं है। कनेक्शन देखें और फिर कोशिश करें।", "The signal dropped. Your report is still here. Tap Submit again and it will carry on where it stopped.": "नेटवर्क चला गया। आपकी रिपोर्ट सुरक्षित है। “रिपोर्ट जमा करें” फिर दबाएं, काम वहीं से आगे बढ़ेगा।", "You don't have permission to submit for this café. Ask the admin for access.": "आपको इस कैफ़े की रिपोर्ट जमा करने की अनुमति नहीं है। एडमिन से एक्सेस मांगें।",
  // admin
  "Not saved: {n}": "सेव नहीं हुआ: {n}", "One setup step is left before you can save café details: run supabase/03_update.sql in the Supabase SQL editor.": "कैफ़े की जानकारी सेव करने से पहले एक काम बाकी है: Supabase SQL editor में supabase/03_update.sql चलाएं।",
  "Cafés": "कैफ़े", "Tap a café to add its address, phone and manager. These appear on the PDF report.": "पता, फोन और मैनेजर जोड़ने के लिए कैफ़े पर दबाएं। यह जानकारी PDF रिपोर्ट में दिखेगी।", "New café name": "नए कैफ़े का नाम", "Edit": "बदलें", "Add details": "जानकारी जोड़ें",
  "Café name": "कैफ़े का नाम", "Address": "पता", "Café phone": "कैफ़े का फोन", "Manager or owner name": "मैनेजर या मालिक का नाम", "Manager or owner WhatsApp number": "मैनेजर या मालिक का WhatsApp नंबर", "Manager or owner email": "मैनेजर या मालिक का ईमेल", "Save café": "कैफ़े सेव करें", "Hide this café": "यह कैफ़े छिपाएं", "Show this café": "यह कैफ़े दिखाएं",
  "People": "लोग", "Block": "ब्लॉक करें", "Approve": "मंज़ूर करें", "Role for {n}": "{n} का काम", "Save": "सेव करें", "Remove access to {n}": "{n} का एक्सेस हटाएं", "Give someone access to a café": "किसी को कैफ़े का एक्सेस दें", "Person": "व्यक्ति", "Give access": "एक्सेस दें", "Inventory items": "सामान की सूची", "New item": "नया सामान", "Hide": "छिपाएं", "Show": "दिखाएं", "Hide {n}": "{n} छिपाएं", "Show {n}": "{n} दिखाएं",
  "{n} added.": "{n} जोड़ा गया।", "Hidden.": "छिपा दिया गया।", "Showing again.": "फिर से दिख रहा है।", "{n} saved.": "{n} सेव हो गया।", "Access given.": "एक्सेस दे दिया गया।", "Access removed.": "एक्सेस हटा दिया गया।", "Role saved.": "काम सेव हो गया।", "Account approved.": "अकाउंट मंज़ूर हो गया।", "Account blocked.": "अकाउंट ब्लॉक हो गया।",
  // lists
  "Housekeeping": "हाउसकीपिंग", "Utility cleaner": "यूटिलिटी क्लीनर", "Guard": "गार्ड",
  "Uniform clean, ironed, name badge": "यूनिफॉर्म साफ, प्रेस की हुई, नाम का बैज", "Hairnet / cap": "हेयरनेट / टोपी", "Safe shoes": "सुरक्षित जूते", "Grooming, nails, hands": "साफ-सफाई, नाखून, हाथ",
  "Entrance": "प्रवेश द्वार", "Dining area": "बैठने की जगह", "Counter / service": "काउंटर / सर्विस", "Kitchen": "किचन", "Washroom": "वॉशरूम", "Storage": "स्टोर", "Dishwash area": "बर्तन धोने की जगह", "Exterior": "बाहर का हिस्सा",
  "FLOOR CLEANER": "फ्लोर क्लीनर", "WASHROOM CLEANER": "वॉशरूम क्लीनर", "DISHWASH": "डिशवॉश", "DEGREASER": "डीग्रीज़र", "HANDWASH": "हैंडवॉश", "DRAINAGE CLEANER": "ड्रेनेज क्लीनर", "AIR FRESHENER": "एयर फ्रेशनर", "GLASS CLEANER": "ग्लास क्लीनर", "DRY MOP": "सूखा मॉप", "WET MOP": "गीला मॉप", "WET MOP TROLLEY": "गीला मॉप ट्रॉली", "DRY REFILL": "सूखा रिफिल", "WET REFILL": "गीला रिफिल", "T-BRUSH": "टी-ब्रश", "GLASS WIPER": "ग्लास वाइपर", "GREEN PADS": "ग्रीन पैड",
};

export const translator = (lang: Lang): T => (s, vars) => {
  const out = (lang === "hi" && Object.hasOwn(HI, s) && HI[s]) || s;
  return vars ? out.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? "")) : out;
};
const MONTHS = { en: "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec", hi: "जनवरी फ़रवरी मार्च अप्रैल मई जून जुलाई अगस्त सितंबर अक्टूबर नवंबर दिसंबर" };
/** 2026-12-27 -> 27 Dec 2026 */
export const niceDate = (d: string | null | undefined, lang: Lang) => { if (!d) return ""; const [y, m, day] = d.slice(0, 10).split("-"); return `${+day} ${MONTHS[lang].split(" ")[+m - 1]} ${y}`; };
/** Follow-ups made by the app are stored in English, so everyone can read them in their own language. */
export function actionText(title: string, lang: Lang) {
  if (lang === "en") return title;
  const t = translator(lang), m = title.match(/^Restock (.+) \(have (.+), need (.+)\)$/);
  if (m) return `${t(m[1])} मंगवाएं (है ${m[2]}, चाहिए ${m[3]})`;
  return CHECKS.reduce((s, c) => s.replaceAll(c.label, t(c.label)), title);
}
