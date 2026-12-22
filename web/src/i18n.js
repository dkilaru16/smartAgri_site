import { createContext, useContext } from 'react'

export const LangCtx = createContext('en')
export const useT = () => T[useContext(LangCtx)]

const en = {
  nav: { app: 'AI App', export: 'Export', products: 'SmartCover · pH', book: 'Book', pricing: 'Pricing', buyers: 'For Buyers', contact: 'Contact', cta: 'Early access', early: 'Hello, I want early access to the SmartAgri AI app.' },
  hero: {
    eye: 'SmartAgri AI · Pomegranate expert',
    words: ['Every', 'decision', 'in', 'your', 'orchard.', 'Now', 'smart.'], hi: 5,
    lede: 'Daily jobs, fertiliser plan, weather and expenses for your pomegranate orchard — in Marathi and English.',
    b1: 'Get early access', b2: 'See the app',
  },
  callouts: [['Every morning', "Today's jobs reminder"], ['Right dose', 'Per plant · per acre'], ['Works offline', 'Saved on your phone']],
  glance: { eye: 'Inside the app', h: 'One app. Your whole orchard.', cards: [["Today's jobs", 'Morning to evening, for each plot.'], ['Money', 'Spent, earned and cost per tree.'], ['Weather', 'The next 5 days and the best spray hours.']] },
  say: "Since 2015 we've walked pomegranate orchards with farmers and sent their residue‑free fruit to Europe. Now ten years of that knowledge lives in one app.",
  pill: 'Made for pomegranate growers', cta: { h: 'Grow with SmartAgri.', p: 'Get early access to the app. Scan to message us on WhatsApp.', scan: 'Scan to chat on WhatsApp' },
  hl: { eye: 'At a glance', h: 'From soil to Europe. All in one place.', more: 'Learn more' },
  story: {
    eye: 'The SmartAgri AI app',
    feats: [
      ['Know what to do today.', "Today's jobs for each plot: morning, any time today, and evening.", 'Today'],
      ['The right dose, step by step.', 'Water, fertiliser and acid worked out per plant, per acre and for the whole plot.', 'Dose'],
      ['Weather for your farm.', 'Hourly weather and a 5‑day forecast, with warnings for disease and rain.', 'Weather'],
      ['Your whole season, planned.', 'A calendar of every upcoming job, showing what is done, late or skipped.', 'Calendar'],
      ['Know your profit.', 'Record expenses in seconds. See cost per acre, cost per tree and earnings.', 'Money'],
    ],
  },
  exp: {
    eye: 'Residue‑free export', h: 'Your pomegranates to Europe. The right way.',
    steps: [
      ['Plot registration', "Help registering your export plot on APEDA's AnarNet."],
      ['Spray planning', 'Only products permitted under EU MRLs, with their pre‑harvest intervals.'],
      ['Record keeping', 'Every spray and fertilizer application logged in the app.'],
      ['Residue testing', 'Samples tested at an accredited laboratory before harvest.'],
      ['Buyer connections', 'Contacts with trusted exporters and European buyers.'],
      ['Harvest and packing', 'Quality, grading and packhouse standards.'],
    ],
    endH: 'For first‑time exporters, and growers rejected before.',
    endP: 'A steadier price than the local market starts with the first spray.', endB: 'Register your plot',
  },
  prod: {
    eye: 'Beyond the app', h: 'Healthy roots. Balanced soil.',
    sc: { eye: 'SmartCover', h: 'The strength of beneficial microbes.', p: 'Our own consortium with Bacillus and Pseudomonas, made at Ranmasale, North Solapur.', list: ['Biological health around the roots', 'Helps make nutrients available', 'Less chemical dependence for residue‑free plans'], b1: 'Order on WhatsApp', b2: 'Become a dealer' },
    ph: { eye: '365‑day pH program', h: 'The right pH. All year.', p: "If pH is wrong, the plant can't take up the fertilizer you apply — a common problem across Solapur.", list: ['Soil and water tests, explained simply', 'A yearly correction plan by bahar', 'Spray‑water advice and year‑round follow‑up'], b1: 'Join the program' },
  },
  book: {
    eye: 'The book', h: 'The whole export roadmap. One book.', lede: 'Ten years of lessons from guiding farmers to Europe — in simple Marathi.',
    toc: ['The European market and MRL rules', 'Plot registration and paperwork', 'Residue‑free spray planning', 'Harvest, grading and packhouse', 'Dealing with buyers and exporters'], b: 'Order the book',
  },
  price: {
    eye: 'Pricing', h: 'More plots. Lower price.', lede: 'First 30 days free. Then a yearly fee per plot that drops with every plot you add.',
    q: 'How many plots?', tiers: ['1st plot', '2nd plot', '3rd plot', '4th plot', '5th onward, each'],
    total: n => `Your yearly total for ${n} plot${n > 1 ? 's' : ''}`, save: s => `You save ${s} a year`, more: 'Add plots to save more',
    note: 'Coming soon to Google Play. Every feature free for the first 30 days. Pay only after you see it working in your orchard.', b: 'Join early access on WhatsApp',
    steps: [['Join', 'Send us a WhatsApp message for early access.'], ['Register', 'Sign up with your mobile and add your plot.'], ['Use it free', 'Every feature, free for 30 days.']],
    fewer: 'Fewer plots', moreA: 'More plots', range: 'Number of plots',
  },
  founder: {
    q: '“A farmer should not only grow good fruit, but also sell it at a good price. That is why SmartAgri exists.”', by: 'Gunwant Manik Garad · Founder',
    creds: [['M.Sc. Agri. Entomology', 'Dr. Balasaheb Sawant Konkan Krishi Vidyapeeth, Dapoli'], ['MASHAV fellow', 'IPM training in Israel'], ['8 years at Syngenta', 'Syngenta India'], ['Export guide since 2015', 'Residue‑free pomegranates to Europe']],
  },
  contact: {
    eye: 'Contact', h: "Questions? We're here.",
    faq: [
      ['What language is the app in?', 'Marathi and English. You can switch any time.'],
      ['How long is the free trial?', '30 days. After that, ₹3,000 a year for the first plot, with a lower price for each additional plot.'],
      ['Is my orchard suitable for export?', 'Register your plot. Our team will review its condition, spray records and registration, and advise you.'],
      ['Where can I get SmartCover?', 'Order directly on WhatsApp, or ask for your nearest dealer.'],
      ["I can't use a smartphone well. Can I get help?", 'Yes. Call 9923169931 and our team will set up the app for you.'],
    ],
    info: [['Phone / WhatsApp', '9923169931'], ['Email', 'founder@thesmartagri.com'], ['Office', 'Plot no. 23, Mahatma Phulenagar, Karad Road, Pandharpur, Dist. Solapur'], ['SmartCover unit', 'Ranmasale, North Solapur']],
    f: { n: 'Name', m: 'Mobile', v: 'Village and taluka', a: 'Pomegranate area (acres)', r: 'Reason for contact', msg: 'Message', send: 'Prepare WhatsApp message' },
    opts: ['SmartAgri AI app', 'Export', 'SmartCover', 'pH program', 'Book', 'Buyer enquiry'],
    ready: 'Your message is ready.', open: 'Open WhatsApp',
  },
  foot: { tag: 'AI and export for pomegranate farmers.', place: 'Pandharpur, Solapur.', p: 'Products', s: 'Services', c: 'Contact', app: 'SmartAgri AI', ph: 'pH Program', book: 'Book', exp: 'Residue‑free export', buyers: 'For Buyers', price: 'Pricing', rights: 'All rights reserved.', privacy: 'Privacy Policy' },
  screens: {
    diag: ['Diagnosis', 'Likely problem · 92% match', 'Bacterial blight', 'See treatment plan'],
    spray: ['Spray plan', 'Mrig bahar', ['M', 'T', 'W', 'T', 'F', 'S', 'S'], 'Today · Flowering stage', 'Fungicide + micronutrient', 'Rain expected Thursday', 'Delay', 'Next spray', 'Sat 13'],
    mrl: ['MRL check', 'EU export', 'Product you plan to spray', 'Check before mixing', 'Product', 'Allowed', 'Not for EU', 'Stop 21 days', 'Example screen'],
    mkt: ['Market', 'Month‑wise outlook', 'Solapur · Bhagwa', 'Outlook: rising', 'Sangola', 'Pune · Vashi · Nashik', 'Illustration, not real prices'],
    soil: ['Soil & water', 'Water pH', 'Alkaline — correct before spraying', 'Spray records', 'Costs this season'],
    plot: 'Plot 2 · Bhagwa',
  },
}

const mr = {
  nav: { app: 'AI ॲप', export: 'एक्सपोर्ट', products: 'SmartCover · pH', book: 'पुस्तक', pricing: 'किंमत', buyers: 'For Buyers', contact: 'संपर्क', cta: 'लवकर प्रवेश', early: 'नमस्कार, मला SmartAgri AI ॲपसाठी लवकर प्रवेश हवा आहे.' },
  hero: {
    eye: 'SmartAgri AI · डाळिंब तज्ज्ञ',
    words: ['तुमच्या', 'बागेतील', 'प्रत्येक', 'निर्णय —', 'आता', 'स्मार्ट.'], hi: 4,
    lede: 'डाळिंब बागेसाठी रोजची कामे, खत नियोजन, हवामान आणि खर्चाचा हिशोब — मराठी आणि इंग्रजीत.',
    b1: 'लवकर प्रवेश मिळवा', b2: 'ॲप पहा',
  },
  callouts: [['रोज सकाळी', 'आजच्या कामांची आठवण'], ['योग्य मात्रा', 'प्रति झाड · प्रति एकर'], ['इंटरनेटशिवाय चालते', 'फोनवर जतन होते']],
  glance: { eye: 'ॲपमध्ये', h: 'एक ॲप. तुमची संपूर्ण बाग.', cards: [['आजची कामे', 'सकाळ ते संध्याकाळ, प्रत्येक प्लॉटसाठी.'], ['हिशोब', 'खर्च, उत्पन्न आणि प्रति झाड खर्च.'], ['हवामान', 'पुढचे ५ दिवस आणि फवारणीची योग्य वेळ.']] },
  say: '२०१५ पासून आम्ही शेतकऱ्यांसोबत डाळिंब बागांमध्ये काम केले आणि त्यांची रेसिड्यू‑फ्री फळे युरोपला पाठवली. आता या दहा वर्षांचे ज्ञान एका ॲपमध्ये आहे.',
  pill: 'डाळिंब बागायतदारांसाठी', cta: { h: 'SmartAgri सोबत पुढे चला.', p: 'ॲपसाठी लवकर प्रवेश मिळवा. स्कॅन करा आणि WhatsApp वर बोला.', scan: 'WhatsApp साठी स्कॅन करा' },
  hl: { eye: 'एका नजरेत', h: 'मातीपासून युरोपपर्यंत. एकाच ठिकाणी.', more: 'अधिक पहा' },
  story: {
    eye: 'SmartAgri AI ॲप',
    feats: [
      ['आज काय करायचे ते कळते.', 'प्रत्येक प्लॉटची आजची कामे: सकाळ, दिवसभरात कधीही आणि संध्याकाळ.', 'आजची कामे'],
      ['योग्य मात्रा, टप्प्याटप्प्याने.', 'पाणी, खत आणि ॲसिड: प्रति झाड, प्रति एकर आणि संपूर्ण प्लॉटसाठी.', 'मात्रा'],
      ['तुमच्या शेताचे हवामान.', 'तासानुसार हवामान आणि ५ दिवसांचा अंदाज, रोग व पावसाच्या इशाऱ्यांसह.', 'हवामान'],
      ['संपूर्ण हंगामाचे नियोजन.', 'येणाऱ्या प्रत्येक कामाचे कॅलेंडर: झालेले, राहिलेले आणि वगळलेले.', 'कॅलेंडर'],
      ['तुमचा नफा जाणा.', 'काही सेकंदात खर्च नोंदवा. प्रति एकर खर्च, प्रति झाड खर्च आणि उत्पन्न पहा.', 'हिशोब'],
    ],
  },
  exp: {
    eye: 'रेसिड्यू‑फ्री एक्सपोर्ट', h: 'तुमची डाळिंबे युरोपला. योग्य मार्गाने.',
    steps: [
      ['प्लॉट नोंदणी', 'APEDA च्या अनारनेटवर एक्सपोर्ट प्लॉटची नोंदणी करण्यास मदत.'],
      ['फवारणी नियोजन', 'EU MRL नुसार परवानगी असलेली औषधे आणि त्यांचा काढणीपूर्व कालावधी.'],
      ['नोंदी ठेवणे', 'प्रत्येक फवारणी व खताची नोंद ॲपमध्ये.'],
      ['रेसिड्यू तपासणी', 'काढणीपूर्वी मान्यताप्राप्त प्रयोगशाळेत नमुना तपासणी.'],
      ['खरेदीदारांशी संपर्क', 'विश्वासू एक्सपोर्टर्स आणि युरोपियन खरेदीदारांशी संपर्क.'],
      ['काढणी व पॅकिंग', 'गुणवत्ता, ग्रेडिंग आणि पॅकहाऊस मानके.'],
    ],
    endH: 'पहिल्यांदा एक्सपोर्ट करणाऱ्यांसाठी, आणि आधी रिजेक्ट झालेल्यांसाठी.',
    endP: 'स्थानिक बाजारापेक्षा स्थिर भावाची सुरुवात पहिल्या फवारणीपासून होते.', endB: 'प्लॉट नोंदवा',
  },
  prod: {
    eye: 'ॲपच्या पलीकडे', h: 'निरोगी मुळे. संतुलित माती.',
    sc: { eye: 'SmartCover', h: 'उपयुक्त सूक्ष्मजीवांची ताकद.', p: 'Bacillus आणि Pseudomonas असलेले आमचे स्वतःचे मिश्रण, रणमसले (उत्तर सोलापूर) येथे तयार.', list: ['मुळांभोवतीचे जैविक आरोग्य सुधारते', 'अन्नद्रव्ये उपलब्ध होण्यास मदत', 'रासायनिक औषधांवरील अवलंबन कमी'], b1: 'WhatsApp वर ऑर्डर करा', b2: 'डीलर व्हा' },
    ph: { eye: '३६५ दिवस pH कार्यक्रम', h: 'योग्य pH. वर्षभर.', p: 'pH चुकीचा असेल तर दिलेले खत झाड घेऊ शकत नाही — सोलापूर भागात ही सामान्य समस्या आहे.', list: ['माती व पाणी तपासणी, सोप्या भाषेत', 'बहारनुसार वार्षिक pH सुधार योजना', 'फवारणीच्या पाण्याचा सल्ला आणि वर्षभर पाठपुरावा'], b1: 'कार्यक्रमात सामील व्हा' },
  },
  book: {
    eye: 'पुस्तक', h: 'संपूर्ण एक्सपोर्ट मार्गदर्शक. एकाच पुस्तकात.', lede: 'शेतकऱ्यांना युरोपपर्यंत नेताना शिकलेले दहा वर्षांचे धडे — सोप्या मराठीत.',
    toc: ['युरोपियन बाजार आणि MRL नियम', 'प्लॉट नोंदणी आणि कागदपत्रे', 'रेसिड्यू‑फ्री फवारणी नियोजन', 'काढणी, ग्रेडिंग आणि पॅकहाऊस', 'खरेदीदार आणि एक्सपोर्टर्सशी व्यवहार'], b: 'पुस्तक मागवा',
  },
  price: {
    eye: 'किंमत', h: 'जास्त प्लॉट. कमी किंमत.', lede: 'पहिले ३० दिवस मोफत. नंतर प्रति प्लॉट वार्षिक शुल्क — प्रत्येक जादा प्लॉटला कमी.',
    q: 'किती प्लॉट?', tiers: ['पहिला प्लॉट', 'दुसरा प्लॉट', 'तिसरा प्लॉट', 'चौथा प्लॉट', 'पाचवा व पुढील, प्रत्येकी'],
    total: n => `${n} प्लॉटसाठी तुमचे वार्षिक शुल्क`, save: s => `वर्षाला ${s} बचत`, more: 'बचतीसाठी प्लॉट वाढवा',
    note: 'लवकरच Google Play वर. पहिले ३० दिवस सर्व सुविधा मोफत. बागेत उपयोग दिसल्यावरच पैसे भरा.', b: 'WhatsApp वर नाव नोंदवा',
    steps: [['नाव नोंदवा', 'लवकर प्रवेशासाठी आम्हाला WhatsApp करा.'], ['नोंदणी', 'मोबाईल नंबरने नोंदणी करा आणि प्लॉट जोडा.'], ['मोफत वापरा', 'सर्व सुविधा ३० दिवस मोफत.']],
    fewer: 'प्लॉट कमी करा', moreA: 'प्लॉट वाढवा', range: 'प्लॉटची संख्या',
  },
  founder: {
    q: '“शेतकऱ्याने फक्त चांगले फळ पिकवू नये, तर ते चांगल्या भावात विकावेही. म्हणूनच SmartAgri आहे.”', by: 'गुणवंत माणिक गरड · संस्थापक',
    creds: [['M.Sc. कृषी कीटकशास्त्र', 'डॉ. बाळासाहेब सावंत कोकण कृषी विद्यापीठ, दापोली'], ['MASHAV फेलो', 'इस्रायलमध्ये IPM प्रशिक्षण'], ['सिंजेंटामध्ये ८ वर्षे', 'सिंजेंटा इंडिया'], ['२०१५ पासून एक्सपोर्ट मार्गदर्शक', 'युरोपसाठी रेसिड्यू‑फ्री डाळिंब']],
  },
  contact: {
    eye: 'संपर्क', h: 'प्रश्न आहेत? आम्ही आहोत.',
    faq: [
      ['ॲप कोणत्या भाषेत आहे?', 'मराठी आणि इंग्रजी. कधीही बदलता येते.'],
      ['मोफत ट्रायल किती दिवसांची आहे?', '३० दिवस. त्यानंतर पहिल्या प्लॉटसाठी वर्षाला ₹३,०००, आणि प्रत्येक जादा प्लॉटला कमी किंमत.'],
      ['माझी बाग एक्सपोर्टसाठी योग्य आहे का?', 'तुमचा प्लॉट नोंदवा. आमची टीम बागेची स्थिती, फवारणी नोंदी आणि नोंदणी तपासून सल्ला देईल.'],
      ['SmartCover कुठे मिळेल?', 'थेट WhatsApp वर ऑर्डर करा, किंवा जवळच्या डीलरची माहिती विचारा.'],
      ['मला स्मार्टफोन नीट वापरता येत नाही. मदत मिळेल का?', 'हो. ९९२३१६९९३१ वर कॉल करा, आमची टीम तुमच्यासाठी ॲप सेट करून देईल.'],
    ],
    info: [['फोन / WhatsApp', '9923169931'], ['ईमेल', 'founder@thesmartagri.com'], ['कार्यालय', 'प्लॉट नं. २३, महात्मा फुलेनगर, कराड रोड, पंढरपूर, जि. सोलापूर'], ['SmartCover युनिट', 'रणमसले, उत्तर सोलापूर']],
    f: { n: 'नाव', m: 'मोबाईल', v: 'गाव व तालुका', a: 'डाळिंब क्षेत्र (एकर)', r: 'संपर्काचे कारण', msg: 'संदेश', send: 'WhatsApp संदेश तयार करा' },
    opts: ['SmartAgri AI ॲप', 'एक्सपोर्ट', 'SmartCover', 'pH कार्यक्रम', 'पुस्तक', 'खरेदीदार चौकशी'],
    ready: 'तुमचा संदेश तयार आहे.', open: 'WhatsApp उघडा',
  },
  foot: { tag: 'डाळिंब उत्पादकांसाठी AI आणि एक्सपोर्ट.', place: 'पंढरपूर, सोलापूर.', p: 'उत्पादने', s: 'सेवा', c: 'संपर्क', app: 'SmartAgri AI', ph: 'pH कार्यक्रम', book: 'पुस्तक', exp: 'रेसिड्यू‑फ्री एक्सपोर्ट', buyers: 'For Buyers (English)', price: 'किंमत', rights: 'सर्व हक्क राखीव.', privacy: 'गोपनीयता धोरण' },
  screens: {
    diag: ['निदान', 'संभाव्य समस्या · ९२% जुळते', 'तेलकट डाग', 'उपचार योजना पहा'],
    spray: ['फवारणी', 'मृग बहार', ['सो', 'मं', 'बु', 'गु', 'शु', 'श', 'र'], 'आज · फुलोरा अवस्था', 'बुरशीनाशक + सूक्ष्म अन्नद्रव्य', 'गुरुवारी पावसाची शक्यता', 'थांबा', 'पुढील फवारणी', 'शनि १३'],
    mrl: ['MRL तपासणी', 'EU एक्सपोर्ट', 'फवारणीसाठी निवडलेले औषध', 'मिसळण्याआधी तपासा', 'औषध', 'परवानगी', 'EU साठी नाही', '२१ दिवस थांबा', 'उदाहरण स्क्रीन'],
    mkt: ['बाजारभाव', 'महिनावार अंदाज', 'सोलापूर · भगवा', 'अंदाज: वाढ', 'सांगोला', 'पुणे · वाशी · नाशिक', 'उदाहरण, खरे भाव नाहीत'],
    soil: ['माती व पाणी', 'पाण्याचा pH', 'अल्कधर्मी — फवारणीपूर्वी सुधारा', 'फवारणी नोंदी', 'या हंगामाचा खर्च'],
    plot: 'प्लॉट २ · भगवा',
  },
}

export const T = { en, mr }
