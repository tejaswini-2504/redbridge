const textMap = {
    // Nav / Sidebar
    "home": { kn: "ಮನೆ", hi: "होम" },
    "find donors": { kn: "ದಾನಿಗಳನ್ನು ಹುಡುಕಿ", hi: "दाता खोजें" },
    "requests": { kn: "ವಿನಂತಿಗಳು", hi: "अनुरोध" },
    "donations": { kn: "ದೇಣಿಗೆಗಳು", hi: "दान" },
    "emergency": { kn: "ತುರ್ತು ಪರಿಸ್ಥಿತಿ", hi: "आपातकालीन" },
    "messages": { kn: "ಸಂದೇಶಗಳು", hi: "संदेश" },
    "about us": { kn: "ನಮ್ಮ ಬಗ್ಗೆ", hi: "हमारे बारे में" },
    "login / register": { kn: "ಲಾಗಿನ್ / ನೋಂದಣಿ", hi: "लॉगिन / पंजीकरण" },
    "dashboard": { kn: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್", hi: "डैशबोर्ड" },
    "profile": { kn: "ಪ್ರೊಫೈಲ್", hi: "प्रोफ़ाइल" },
    "settings": { kn: "ಸಂಯೋಜನೆಗಳು", hi: "सेटिंग्स" },
    "login": { kn: "ಲಾಗಿನ್", hi: "लॉगिन" },
    "register": { kn: "ನೋಂದಣಿ", hi: "पंजीकरण" },
    "sign in": { kn: "ಲಾಗಿನ್", hi: "साइन इन" },
    "create account": { kn: "ಖಾತೆ ರಚಿಸಿ", hi: "खाता बनाएं" },
    "become a donor": { kn: "ರಕ್ತದಾನಿ ಆಗಿ", hi: "दाता बनें" },
    "request blood": { kn: "ರಕ್ತಕ್ಕಾಗಿ ವಿನಂತಿಸಿ", hi: "रक्त अनुरोध करें" },
    
    // Labels
    "email address": { kn: "ಇಮೇಲ್ ವಿಳಾಸ", hi: "ईमेल पता" },
    "email": { kn: "ಇಮೇಲ್", hi: "ईमेल" },
    "password": { kn: "ಪಾಸ್‌ವರ್ಡ್", hi: "पासवर्ड" },
    "full name": { kn: "ಪೂರ್ಣ ಹೆಸರು", hi: "पूरा नाम" },
    "phone number": { kn: "ದೂರವಾಣಿ ಸಂಖ್ಯೆ", hi: "फ़ोन नंबर" },
    "confirm password": { kn: "ಪಾಸ್‌ವರ್ಡ್ ಖಚಿತಪಡಿಸಿ", hi: "पासवर्ड की पुष्टि करें" },
    
    // Placeholders
    "enter your email": { kn: "ನಿಮ್ಮ ಇಮೇಲ್ ನಮೂದಿಸಿ", hi: "अपना ईमेल दर्ज करें" },
    "enter your password": { kn: "ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ", hi: "अपना पासवर्ड दर्ज करें" },
    "enter your full name": { kn: "ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರನ್ನು ನಮೂದಿಸಿ", hi: "अपना पूरा नाम दर्ज करें" },
    "enter your phone number": { kn: "ನಿಮ್ಮ ದೂರವಾಣಿ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ", hi: "अपना फ़ोन नंबर दर्ज करें" },
    "confirm your password": { kn: "ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್ ಖಚಿತಪಡಿಸಿ", hi: "पासवर्ड की पुष्टि करें" },
    
    // Stats
    "registered donors": { kn: "ನೋಂದಾಯಿತ ದಾನಿಗಳು", hi: "पंजीकृत दाता" },
    "blood requests": { kn: "ರಕ್ತದ ವಿನಂತಿಗಳು", hi: "रक्त अनुरोध" },
    "lives saved": { kn: "ಉಳಿಸಿದ ಜೀವಗಳು", hi: "बचाए गए जीवन" },
    "emergency support": { kn: "ತುರ್ತು ಬೆಂಬಲ", hi: "आपातकालीन सहायता" },

    // Hero description
    "redbridge connects blood donors with people in need in real-time. be a hero. donate blood.": {
        kn: "ರೆಡ್ ಬ್ರಿಡ್ಜ್ ರಕ್ತದಾನಿಗಳನ್ನು ರೋಗಿಗಳೊಂದಿಗೆ ನೈಜ ಸಮಯದಲ್ಲಿ ಸಂಪರ್ಕಿಸುತ್ತದೆ. ಒಬ್ಬ ಹೀರೋ ಆಗಿ. ರಕ್ತದಾನ ಮಾಡಿ.",
        hi: "रेडब्रिज वास्तविक समय में रक्तदाताओं को जरूरतमंद लोगों से जोड़ता है। एक नायक बनें। रक्तदान करें।"
    },

    // Card titles and descriptions
    "search for blood donors by blood group and location.": {
        kn: "ರಕ್ತದ ಗುಂಪು ಮತ್ತು ಸ್ಥಳದ ಮೂಲಕ ರಕ್ತದಾನಿಗಳನ್ನು ಹುಡುಕಿ.",
        hi: "रक्त समूह और स्थान के आधार पर रक्तदाताओं की खोज करें।"
    },
    "search now": { kn: "ಈಗ ಹುಡುಕಿ", hi: "अभी खोजें" },
    "donate blood": { kn: "ರಕ್ತದಾನ ಮಾಡಿ", hi: "रक्तदान करें" },
    "your single donation can save up to 3 lives. be a hero today.": {
        kn: "ನಿಮ್ಮ ಒಂದು ಕೊಡುಗೆಯು 3 ಜೀವಗಳವರೆಗೆ ಉಳಿಸಬಹುದು. ಇಂದು ಹೀರೋ ಆಗಿ.",
        hi: "आपका एक एकल दान 3 जीवन तक बचा सकता है। आज ही एक नायक बनें।"
    },
    "register now": { kn: "ಈಗ ನೋಂದಾಯಿಸಿ", hi: "अभी पंजीकरण करें" },
    "find blood banks": { kn: "ರಕ್ತನಿಧಿಗಳನ್ನು ಹುಡುಕಿ", hi: "रक्त बैंक खोजें" },
    "locate nearby blood banks and donation centers.": {
        kn: "ಹತ್ತಿರದ ರಕ್ತನಿಧಿಗಳು ಮತ್ತು ದೇಣಿಗೆ ಕೇಂದ್ರಗಳನ್ನು ಪತ್ತೆ ಮಾಡಿ.",
        hi: "आस-पास के रक्त बैंकों और दान केंद्रों का पता लगाएं।"
    },
    "view locations": { kn: "ಸ್ಥಳಗಳನ್ನು ವೀಕ್ಷಿಸಿ", hi: "स्थान देखें" },

    // Middle sections
    "blood requests near you": { kn: "ನಿಮ್ಮ ಹತ್ತಿರದ ರಕ್ತದ ವಿನಂತಿಗಳು", hi: "आपके आस-पास रक्त अनुरोध" },
    "view all": { kn: "ಎಲ್ಲವನ್ನೂ ವೀಕ್ಷಿಸಿ", hi: "सभी देखें" },
    "urgent": { kn: "ತುರ್ತು", hi: "अति आवश्यक" },
    "needed": { kn: "ಅಗತ್ಯವಿದೆ", hi: "आवश्यकता है" },
    "sunrise hospital": { kn: "ಸನ್ ರೈಸ್ ಆಸ್ಪತ್ರೆ", hi: "सनराइज अस्पताल" },
    "apollo hospital": { kn: "ಅಪೋಲೊ ಆಸ್ಪತ್ರೆ", hi: "अपोलो अस्पताल" },
    "city hospital": { kn: "ಸಿಟಿ ಆಸ್ಪತ್ರೆ", hi: "सिटी अस्पताल" },
    "bangalore": { kn: "ಬೆಂಗಳೂರು", hi: "बैंगलोर" },
    "2 units": { kn: "೨ ಯುನಿಟ್‌ಗಳು", hi: "२ यूनिट" },
    "1 unit": { kn: "೧ ಯುನಿಟ್", hi: "१ यूनिट" },
    "2 hrs ago": { kn: "೨ ಗಂಟೆಗಳ ಹಿಂದೆ", hi: "२ घंटे पहले" },

    // Emergency Box
    "emergency blood request": { kn: "ತುರ್ತು ರಕ್ತದ ವಿನಂತಿ", hi: "आपातकालीन रक्त अनुरोध" },
    "send emergency request": { kn: "ತುರ್ತು ವಿನಂತಿ ಕಳುಹಿಸಿ", hi: "आपातकालीन अनुरोध भेजें" },
    
    // Blood availability
    "blood group availability": { kn: "ರಕ್ತದ ಗುಂಪಿನ ಲಭ್ಯತೆ", hi: "रक्त समूह उपलब्धता" },
    "others": { kn: "ಇತರರು", hi: "अन्य" },

    // Footer & Security Section
    "why choose redbridge?": { kn: "ರೆಡ್ ಬ್ರಿಡ್ಜ್ ಅನ್ನು ಏಕೆ ಆರಿಸಬೇಕು?", hi: "रेडब्रिज क्यों चुनें?" },
    "we connect lives through technology, speed, and trust.": { kn: "ನಾವು ತಂತ್ರಜ್ಞಾನ, ವೇಗ ಮತ್ತು ನಂಬಿಕೆಯ ಮೂಲಕ ಜೀವಗಳನ್ನು ಸಂಪರ್ಕಿಸುತ್ತೇವೆ.", hi: "हम प्रौद्योगिकी, गति और विश्वास के माध्यम से जीवन को जोड़ते हैं।" },
    "save lives": { kn: "ಜೀವ ಉಳಿಸಿ", hi: "जीवन बचाएं" },
    "your kindness can bring hope and save lives": { kn: "ನಿಮ್ಮ ದಯೆಯು ಭರವಸೆ ತರಬಹುದು ಮತ್ತು ಜೀವ ಉಳಿಸಬಹುದು", hi: "आपकी दयालुता आशा ला सकती है और जीवन बचा सकती है" },
    "secure & verified": { kn: "ಸುರಕ್ಷಿತ ಮತ್ತು ಪರಿಶೀಲಿಸಲಾಗಿದೆ", hi: "सुरक्षित और सत्यापित" },
    "all donors are verified for your safety": {
        kn: "ನಿಮ್ಮ ಸುರಕ್ಷತೆಗಾಗಿ ಎಲ್ಲಾ ದಾನಿಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗಿದೆ",
        hi: "आपकी सुरक्षा के लिए सभी दाताओं का सत्यापन किया जाता है"
    },
    "privacy protected": { kn: "ಗೌಪ್ಯತೆ ರಕ್ಷಿಸಲಾಗಿದೆ", hi: "गोपनीयता सुरक्षित" },
    "your personal information is always safe": {
        kn: "ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಮಾಹಿತಿ ಯಾವಾಗಲೂ ಸುರಕ್ಷಿತವಾಗಿರುತ್ತದೆ",
        hi: "आपकी व्यक्तिगत जानकारी हमेशा सुरक्षित है"
    },
    "24/7 support": { kn: "೨೪/೭ ಬೆಂಬಲ", hi: "२४/७ सहायता" },
    "we're here to help you anytime, anywhere": {
        kn: "ಯಾವಾಗಲಾದರೂ, ಎಲ್ಲಾದರೂ ನಿಮಗೆ ಸಹಾಯ ಮಾಡಲು ನಾವು ಇಲ್ಲಿದ್ದೇವೆ",
        hi: "हम कभी भी, कहीं भी आपकी सहायता के लिए तैयार हैं"
    },
    
    // Alerts / Dialogs
    "please login first": { kn: "ದಯವಿಟ್ಟು ಮೊದಲು ಲಾಗಿನ್ ಮಾಡಿ", hi: "कृपया पहले लॉगिन करें" },
    
    // Dashboard & Directory
    "blood donor directory": { kn: "ರಕ್ತದಾನಿಗಳ ಡೈರೆಕ್ಟರಿ", hi: "रक्तदाता निर्देशिका" },
    "search donors": { kn: "ದಾನಿಗಳನ್ನು ಹುಡುಕಿ", hi: "दाता खोजें" },
    "blood group": { kn: "ರಕ್ತದ ಗುಂಪು", hi: "रक्त समूह" },
    "location": { kn: "ಸ್ಥಳ", hi: "स्थान" },
    "status": { kn: "ಸ್ಥಿತಿ", hi: "स्थिति" },
    "actions": { kn: "ಕ್ರಮಗಳು", hi: "कार्रवाई" },
    "no donors found": { kn: "ಯಾವುದೇ ದಾನಿಗಳು ಕಂಡುಬಂದಿಲ್ಲ", hi: "कोई दाता नहीं मिला" }
};

const htmlMap = {
    "every drop counts, every life matters": {
        en: `Every Drop Counts,<br><span style="color: #DC2626;">Every Life Matters</span>`,
        kn: `ಪ್ರತಿ ಹನಿ ರಕ್ತವೂ ಮುಖ್ಯ,<br><span style="color: #DC2626;">ಪ್ರತಿ ಜೀವವೂ ಅಮೂಲ್ಯ</span>`,
        hi: `हर बूंद मायने रखती है,<br><span style="color: #DC2626;">हर जीवन मूल्यवान है</span>`
    }
};

document.addEventListener("DOMContentLoaded", () => {
    // Determine language
    let currentLang = localStorage.getItem("preferredLanguage") || "en";
    
    // Inject Language dropdown
    injectLanguageDropdown(currentLang);
    
    // Perform initial translation
    translatePage(currentLang);
});

function injectLanguageDropdown(currentLang) {
    if (document.getElementById("languageSelect")) return;

    const select = document.createElement("select");
    select.id = "languageSelect";
    select.innerHTML = `
        <option value="en" ${currentLang === 'en' ? 'selected' : ''}>🇬🇧 English</option>
        <option value="kn" ${currentLang === 'kn' ? 'selected' : ''}>ಕನ್ನಡ (Kannada)</option>
        <option value="hi" ${currentLang === 'hi' ? 'selected' : ''}>हिन्दी (Hindi)</option>
    `;
    
    // Add custom styling matching Outfit typography and design
    select.style.padding = "0.5rem 1rem";
    select.style.borderRadius = "10px";
    select.style.border = "1px solid rgba(226, 232, 240, 0.8)";
    select.style.fontFamily = "'Outfit', sans-serif";
    select.style.fontWeight = "600";
    select.style.color = "#475569";
    select.style.backgroundColor = "#F8FAFC";
    select.style.cursor = "pointer";
    select.style.outline = "none";
    select.style.transition = "all 0.3s ease";
    select.style.fontSize = "0.9rem";
    select.style.marginRight = "1rem";
    
    select.addEventListener("mouseenter", () => {
        select.style.borderColor = "#DC2626";
        select.style.backgroundColor = "#FFFFFF";
    });
    
    select.addEventListener("mouseleave", () => {
        select.style.borderColor = "rgba(226, 232, 240, 0.8)";
        select.style.backgroundColor = "#F8FAFC";
    });
    
    select.addEventListener("change", (e) => {
        const lang = e.target.value;
        localStorage.setItem("preferredLanguage", lang);
        translatePage(lang);
    });

    const userContainer = document.getElementById("navbarUserContainer");
    if (userContainer) {
        userContainer.insertBefore(select, userContainer.firstChild);
    } else {
        const wrapper = document.createElement("div");
        wrapper.id = "floatingLangSwitcher";
        wrapper.style.position = "fixed";
        wrapper.style.top = "1.5rem";
        wrapper.style.right = "1.5rem";
        wrapper.style.zIndex = "9999";
        wrapper.style.background = "white";
        wrapper.style.padding = "0.25rem";
        wrapper.style.borderRadius = "12px";
        wrapper.style.boxShadow = "0 4px 12px rgba(15, 23, 42, 0.08)";
        wrapper.appendChild(select);
        document.body.appendChild(wrapper);
    }
}

function cleanForMatch(str) {
    if (!str) return "";
    return str.toLowerCase().replace(/[^a-z0-9]/g, '').trim();
}

function walkAndTranslate(node, lang) {
    if (node.nodeType === Node.TEXT_NODE) {
        const text = node.nodeValue.trim().toLowerCase().replace(/\s+/g, ' ');
        if (text) {
            if (node._originalText === undefined) {
                let matchedKey = null;
                const cleanText = cleanForMatch(text);
                for (const key in textMap) {
                    if (cleanForMatch(key) === cleanText) {
                        matchedKey = key;
                        break;
                    }
                }
                node._originalText = matchedKey ? node.nodeValue : null;
                node._matchedKey = matchedKey;
            }
            
            if (node._matchedKey) {
                const key = node._matchedKey;
                if (lang === 'en') {
                    node.nodeValue = node._originalText;
                } else if (textMap[key] && textMap[key][lang]) {
                    node.nodeValue = textMap[key][lang];
                }
            }
        }
    } else {
        // Skip script, style, and languageSelect dropdown
        if (node.tagName === 'SCRIPT' || node.tagName === 'STYLE' || node.id === 'languageSelect') {
            return;
        }
        
        for (let i = 0; i < node.childNodes.length; i++) {
            walkAndTranslate(node.childNodes[i], lang);
        }
    }
}

function translateInputs(lang) {
    document.querySelectorAll("input").forEach(input => {
        const placeholder = input.placeholder ? input.placeholder.trim().toLowerCase().replace(/\s+/g, ' ') : "";
        if (placeholder) {
            if (input._originalPlaceholder === undefined) {
                let matchedKey = null;
                const cleanPlaceholder = cleanForMatch(placeholder);
                for (const key in textMap) {
                    if (cleanForMatch(key) === cleanPlaceholder) {
                        matchedKey = key;
                        break;
                    }
                }
                input._originalPlaceholder = matchedKey ? input.placeholder : null;
                input._matchedKey = matchedKey;
            }
            
            if (input._matchedKey) {
                const key = input._matchedKey;
                if (lang === 'en') {
                    input.placeholder = input._originalPlaceholder;
                } else if (textMap[key] && textMap[key][lang]) {
                    input.placeholder = textMap[key][lang];
                }
            }
        }
    });
}

function translateHtmlElements(lang) {
    document.querySelectorAll("h1, h2, h3, h4, p, span, button").forEach(element => {
        const cleanText = cleanForMatch(element.textContent);
        for (const key in htmlMap) {
            if (cleanForMatch(key) === cleanText || (element._matchedHtmlKey === key)) {
                if (element._originalHtml === undefined) {
                    element._originalHtml = element.innerHTML;
                    element._matchedHtmlKey = key;
                }
                
                if (lang === 'en') {
                    element.innerHTML = element._originalHtml;
                } else if (htmlMap[key][lang]) {
                    element.innerHTML = htmlMap[key][lang];
                }
                break;
            }
        }
    });
}

function translatePage(lang) {
    // 1. Walk DOM to translate text nodes (handles buttons, lists, layout text)
    walkAndTranslate(document.body, lang);
    
    // 2. Handle complex HTML structures (like headers with br tags or spans)
    translateHtmlElements(lang);
    
    // 3. Translate input placeholders
    translateInputs(lang);
}

window.getCurrentTranslation = function(key) {
    const lang = localStorage.getItem("preferredLanguage") || "en";
    return textMap[key] && textMap[key][lang] ? textMap[key][lang] : key;
};
