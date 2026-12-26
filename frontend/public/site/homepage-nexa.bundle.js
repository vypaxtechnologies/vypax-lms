(function() {
	//#region public/site/portfolio-copy.js
	var portfolioCopy = {
		en: {
			heroEyebrow: "WORKFORCE SOLUTIONS · IT SERVICES",
			heroTitle1: "People. Technology.",
			heroTitle2: "Business Growth.",
			heroTitle3: "",
			heroDesc: "Vypax Technologies supports businesses with staffing, recruitment, payroll coordination, software development and digital growth.",
			heroCta: "Discuss hiring needs",
			heroSecondary: "Explore IT services",
			check1: "Staffing & recruitment",
			check2: "Payroll support",
			check3: "Software & digital growth",
			slideCategory0: "VYPAX TECHNOLOGIES",
			slideTitle0: "Two focused portfolios",
			slideDesc0: "Workforce solutions and IT services.",
			slideCategory1: "PORTFOLIO 01",
			slideTitle1: "Workforce Solutions",
			slideDesc1: "Staffing, recruitment and payroll coordination.",
			slideCategory2: "PORTFOLIO 02",
			slideTitle2: "IT Services",
			slideDesc2: "Software development and digital growth.",
			slideAlt0: "Business team collaborating in a modern office",
			slideAlt1: "Workforce consultation",
			slideAlt2: "Technology team at work",
			portfolioIntroTitle: "Business solutions designed around your growth.",
			portfolioIntroText: "Explore two focused portfolios for your people and technology requirements.",
			portfolioTag: "VYPAX PORTFOLIOS",
			portfolioTitle: "Two portfolios. One Vypax team.",
			workforceTitle: "Workforce Solutions",
			workforceDesc: "Discuss staffing, recruitment and payroll coordination for your business.",
			workforceCta: "Explore workforce services",
			itTitle: "IT Services & Digital Growth",
			itDesc: "Explore websites, applications, automation and digital marketing for your business.",
			itCta: "Explore IT services",
			workforceTag: "PEOPLE OPERATIONS",
			workforceHeading: "Support for your workforce",
			staffingTitle: "Staffing",
			staffingDesc: "Discuss permanent, contract, temporary and bulk hiring requirements.",
			recruitmentTitle: "Recruitment",
			recruitmentDesc: "Explore sourcing, screening, interview coordination and recruitment partnerships.",
			payrollTitle: "Payroll coordination",
			payrollDesc: "Discuss attendance inputs, salary calculations, payslips and payroll reporting.",
			workforceEnquiry: "Discuss workforce needs",
			industriesTag: "BUSINESS SECTORS",
			industriesTitle: "Industries and teams we can discuss",
			industriesText: "Tell us about your sector and requirements so we can discuss the right scope.",
			industry0: "Information technology",
			industry1: "Manufacturing",
			industry2: "Construction",
			industry3: "Healthcare",
			industry4: "Retail & e-commerce",
			industry5: "Logistics",
			industry6: "Finance",
			industry7: "Startups & SMEs"
		},
		hi: {
			heroEyebrow: "WORKFORCE SOLUTIONS · IT SERVICES",
			heroTitle1: "People. Technology.",
			heroTitle2: "Business Growth.",
			heroTitle3: "",
			heroDesc: "Vypax Technologies staffing, recruitment, payroll coordination, software development aur digital growth mein businesses ko support karta hai.",
			heroCta: "Hiring par baat karein",
			heroSecondary: "IT services dekhein",
			check1: "Staffing & recruitment",
			check2: "Payroll support",
			check3: "Software & digital growth",
			slideCategory0: "VYPAX TECHNOLOGIES",
			slideTitle0: "Do focused portfolios",
			slideDesc0: "Workforce solutions aur IT services.",
			slideCategory1: "PORTFOLIO 01",
			slideTitle1: "Workforce Solutions",
			slideDesc1: "Staffing, recruitment aur payroll coordination.",
			slideCategory2: "PORTFOLIO 02",
			slideTitle2: "IT Services",
			slideDesc2: "Software development aur digital growth.",
			slideAlt0: "Modern office mein kaam karti business team",
			slideAlt1: "Workforce consultation",
			slideAlt2: "Technology team ka kaam",
			portfolioIntroTitle: "Aapki growth ke liye business solutions.",
			portfolioIntroText: "People aur technology ki requirements ke liye do portfolios dekhein.",
			portfolioTag: "VYPAX PORTFOLIOS",
			portfolioTitle: "Do portfolios. Ek Vypax team.",
			workforceTitle: "Workforce Solutions",
			workforceDesc: "Apne business ki staffing, recruitment aur payroll needs par baat karein.",
			workforceCta: "Workforce services dekhein",
			itTitle: "IT Services & Digital Growth",
			itDesc: "Business ke liye websites, apps, automation aur digital marketing explore karein.",
			itCta: "IT services dekhein",
			workforceTag: "PEOPLE OPERATIONS",
			workforceHeading: "Aapki workforce ke liye support",
			staffingTitle: "Staffing",
			staffingDesc: "Permanent, contract, temporary aur bulk hiring requirements par baat karein.",
			recruitmentTitle: "Recruitment",
			recruitmentDesc: "Sourcing, screening, interview coordination aur recruitment partnerships dekhein.",
			payrollTitle: "Payroll coordination",
			payrollDesc: "Attendance, salary calculations, payslips aur payroll reporting par baat karein.",
			workforceEnquiry: "Workforce needs batayein",
			industriesTag: "BUSINESS SECTORS",
			industriesTitle: "Kin industries par baat kar sakte hain",
			industriesText: "Apni industry aur requirements batayein, taaki hum scope discuss kar sakein.",
			industry0: "Information technology",
			industry1: "Manufacturing",
			industry2: "Construction",
			industry3: "Healthcare",
			industry4: "Retail & e-commerce",
			industry5: "Logistics",
			industry6: "Finance",
			industry7: "Startups & SMEs"
		}
	};
	//#endregion
	//#region public/site/api-client.js
	var API_BASE_URL = [
		"localhost",
		"127.0.0.1",
		"[::1]"
	].includes(location.hostname) ? "/api" : "https://vypax-lms-backend.onrender.com/api";
	var ApiError = class extends Error {
		constructor(message, { status, contentType, isJson, code, saved, enquiryId } = {}) {
			super(message);
			this.name = "ApiError";
			this.status = status;
			this.contentType = contentType;
			this.isJson = isJson;
			this.code = code;
			this.saved = saved === true;
			this.enquiryId = enquiryId;
		}
	};
	async function apiRequest(endpoint, options = {}) {
		const { json, ...requestOptions } = options;
		const headers = new Headers(requestOptions.headers);
		let body = requestOptions.body;
		if (json !== void 0) {
			headers.set("Content-Type", "application/json");
			body = JSON.stringify(json);
		}
		const path = String(endpoint).replace(/^\/+/, "");
		const response = await fetch(`${API_BASE_URL}/${path}`, {
			...requestOptions,
			headers,
			body,
			credentials: "include"
		});
		const contentType = response.headers.get("content-type") || "";
		if (!/^application\/(?:[\w.+-]+\+)?json\b/i.test(contentType)) throw new ApiError(`API request ${requestOptions.method || "GET"} ${path} returned HTTP ${response.status} with ${contentType || "no Content-Type"}; expected JSON.`, {
			status: response.status,
			contentType,
			isJson: false
		});
		let result;
		try {
			result = await response.json();
		} catch {
			throw new ApiError(`API request ${requestOptions.method || "GET"} ${path} returned invalid JSON (HTTP ${response.status}).`, {
				status: response.status,
				contentType,
				isJson: true
			});
		}
		if (!response.ok) throw new ApiError(result?.error || `API request ${requestOptions.method || "GET"} ${path} failed with HTTP ${response.status}.`, {
			status: response.status,
			contentType,
			isJson: true,
			code: result?.code,
			saved: result?.saved,
			enquiryId: result?.enquiryId
		});
		return result;
	}
	//#endregion
	//#region public/site/homepage-nexa.js
	var COPY = {
		"en": {
			"navHome": "Home",
			"navServices": "IT Services",
			"navAllServices": "Explore all services",
			"navAutomation": "AI & Automation",
			"navSystems": "Business systems",
			"navAbout": "About",
			"navCareers": "Careers",
			"navContact": "Contact",
			"weblabel": "Website Development",
			"webtitle": "Websites built around your next opportunity.",
			"webdesc": "Business websites, web applications and clear customer journeys.",
			"webpoint0": "Responsive websites",
			"webpoint1": "Web applications",
			"webpoint2": "SEO & performance",
			"webcta": "Discuss Website Development",
			"applabel": "App Development",
			"apptitle": "An app your customers will want to use.",
			"appdesc": "Thoughtful mobile experiences, useful features and room to grow.",
			"apppoint0": "Mobile-first journeys",
			"apppoint1": "Useful product features",
			"apppoint2": "UI & UX design",
			"appcta": "Discuss App Development",
			"ailabel": "AI Automation",
			"aititle": "Make everyday work flow better.",
			"aidesc": "Connect tools and repetitive tasks with practical, human-reviewed automation.",
			"aipoint0": "Connected workflows",
			"aipoint1": "AI-assisted processes",
			"aipoint2": "Human oversight",
			"aicta": "Discuss AI Automation",
			"extra0label": "SEO",
			"extra0title": "Help the right people discover your business.",
			"extra0desc": "Search visibility, technical checks and useful content.",
			"extra1label": "Digital Marketing",
			"extra1title": "Bring your brand into the conversation.",
			"extra1desc": "Plan digital campaigns around your audience and goals.",
			"extra2label": "Lead Generation",
			"extra2title": "Build a clearer path from interest to enquiry.",
			"extra2desc": "Thoughtful lead journeys, outreach and follow-up workflows.",
			"extra3label": "Google Business Profile",
			"extra3title": "Make your local presence easier to find.",
			"extra3desc": "Clear business information and a stronger profile presentation.",
			"extra4label": "Staffing & Solutions",
			"extra4title": "Find support for your next delivery milestone.",
			"extra4desc": "Discuss contract staffing, permanent hiring and team augmentation.",
			"value0": "Clear scope",
			"valueDesc0": "Agree on the requirements and priorities before we build.",
			"value1": "Thoughtful engineering",
			"valueDesc1": "Choose technology around your users and everyday operations.",
			"value2": "Regular collaboration",
			"valueDesc2": "Review progress, ask questions and shape the next step together.",
			"value3": "A practical handover",
			"valueDesc3": "Discuss ownership, documentation and ongoing support in your scope.",
			"sysLabel0": "People & HR",
			"sysLabel1": "Finance workflows",
			"sysLabel2": "Customer portal",
			"sysLabel3": "Commerce",
			"sysKicker0": "CUSTOM BUSINESS SYSTEMS",
			"sysTitle0": "Bring people operations into one place.",
			"sysDesc0": "Explore a workflow for employee information, requests and approvals, shaped around your team.",
			"sysCta0": "Discuss your system",
			"conceptPreview0": "Illustrative workflow",
			"sysPreviewTitle0": "People & HR",
			"sysFlow0-0": "Team information",
			"sysFlow0-1": "Requests",
			"sysFlow0-2": "Approvals",
			"sysPreviewFoot0": "Designed around your requirements",
			"sysKicker1": "CUSTOM BUSINESS SYSTEMS",
			"sysTitle1": "Make business information easier to follow.",
			"sysDesc1": "Discuss connected records for invoices, expenses and reporting with the controls your business needs.",
			"sysCta1": "Discuss your system",
			"conceptPreview1": "Illustrative workflow",
			"sysPreviewTitle1": "Finance workflows",
			"sysFlow1-0": "Invoices",
			"sysFlow1-1": "Review",
			"sysFlow1-2": "Reports",
			"sysPreviewFoot1": "Designed around your requirements",
			"sysKicker2": "CUSTOM BUSINESS SYSTEMS",
			"sysTitle2": "Give customers a clearer digital experience.",
			"sysDesc2": "Plan a dedicated space for requests, project updates and useful information.",
			"sysCta2": "Discuss your system",
			"conceptPreview2": "Illustrative workflow",
			"sysPreviewTitle2": "Customer portal",
			"sysFlow2-0": "Customer request",
			"sysFlow2-1": "Project team",
			"sysFlow2-2": "Updates",
			"sysPreviewFoot2": "Designed around your requirements",
			"sysKicker3": "CUSTOM BUSINESS SYSTEMS",
			"sysTitle3": "Connect your online storefront and operations.",
			"sysDesc3": "Explore product, order and fulfilment journeys around the way your business works.",
			"sysCta3": "Discuss your system",
			"conceptPreview3": "Illustrative workflow",
			"sysPreviewTitle3": "Commerce",
			"sysFlow3-0": "Products",
			"sysFlow3-1": "Orders",
			"sysFlow3-2": "Fulfilment",
			"sysPreviewFoot3": "Designed around your requirements",
			"skip": "Skip to content",
			"language": "Language",
			"headerCta": "Let’s talk",
			"heroEyebrow": "YOUR DIGITAL PARTNER · WEB / APP / AI",
			"heroTitle1": "Software that",
			"heroTitle2": "moves business",
			"heroTitle3": "forward.",
			"heroDesc": "Websites, applications and practical AI automation. Bring your next idea to life with a digital solution shaped around your business.",
			"heroCta": "Discuss your project",
			"heroSecondary": "Explore our services",
			"check1": "Tailored to your business",
			"check2": "Clear project scope",
			"check3": "A collaborative approach",
			"slideCategory0": "WEB EXPERIENCES",
			"slideTitle0": "Your next digital advantage.",
			"slideDesc0": "Thoughtful websites and applications, built around real business needs.",
			"slideTab0": "Web experiences",
			"slideTab1": "Mobile apps",
			"slideTab2": "AI & automation",
			"techEyebrow": "THE RIGHT TOOLS FOR THE RIGHT PROBLEM",
			"tech0": "Web experiences",
			"tech1": "Mobile applications",
			"tech2": "Connected APIs",
			"tech3": "AI workflows",
			"tech4": "Business systems",
			"reliabletag": "BUILT AROUND YOUR BUSINESS",
			"reliabletitle": "A clear plan. A team to build with.",
			"reliabledesc": "Keep your goals, your people and your everyday operations at the centre of the work.",
			"servicestag": "WHAT WE DO",
			"servicestitle": "Digital solutions for your next chapter.",
			"servicesdesc": "From a better customer experience to a smarter workflow, start with what your business needs.",
			"extraKicker": "MORE WAYS TO MOVE FORWARD",
			"extraHeading": "Connect your digital presence and your team.",
			"aboutNote": "Ideas become useful when they work for people.",
			"aboutEyebrow": "ABOUT VYPAX TECHNOLOGIES",
			"aboutHeading": "Your goals. Our starting point.",
			"aboutText": "Vypax Technologies helps businesses explore, design and build websites, applications and automation. We start with the challenge, agree on the scope and work through the next step together.",
			"aboutList0": "Understand the requirement",
			"aboutList1": "Design around the user",
			"aboutList2": "Build with regular reviews",
			"aboutList3": "Plan the handover",
			"aboutCta": "Meet Vypax",
			"autoEyebrow": "AI & CONNECTED WORKFLOWS",
			"autoHeading": "Less repetitive work. More room to focus.",
			"autoDesc": "Explore how connected tools and AI-assisted processes can support your team. We discuss the steps, the data and where human review belongs before building.",
			"autoCta": "Explore automation",
			"workflowLabel": "EXAMPLE WORKFLOW",
			"flowInput": "New enquiry",
			"flowProcess": "Review & route",
			"flowOutput": "Team follow-up",
			"flowTag0": "Human review",
			"flowTag1": "Connected tools",
			"flowTag2": "Clear responsibilities",
			"systemstag": "CUSTOM BUSINESS SYSTEMS",
			"systemstitle": "One connected view of the work that matters.",
			"systemsdesc": "Discuss a system around your operations, rather than trying to fit your operations into a tool.",
			"processtag": "HOW WE WORK",
			"processtitle": "A straightforward path from idea to next step.",
			"processdesc": "Keep decisions clear and progress connected to your business goals.",
			"processTitle0": "Discover",
			"processDesc0": "Share your goals, your users and what needs to work better.",
			"processTitle1": "Plan",
			"processDesc1": "Define the scope, priorities and delivery approach together.",
			"processTitle2": "Build & review",
			"processDesc2": "Develop the solution with regular reviews and practical testing.",
			"processTitle3": "Launch & evolve",
			"processDesc3": "Prepare the handover and agree on the next steps for support.",
			"worktag": "EXPLORE THE POSSIBILITIES",
			"worktitle": "What could your next solution look like?",
			"workdesc": "A few illustrative directions to start a conversation about your project.",
			"conceptBadge0": "SOLUTION CONCEPT",
			"conceptTitle0": "Business website",
			"conceptDesc0": "A clearer digital front door.",
			"conceptBadge1": "SOLUTION CONCEPT",
			"conceptTitle1": "Customer application",
			"conceptDesc1": "A useful experience, wherever they are.",
			"conceptBadge2": "SOLUTION CONCEPT",
			"conceptTitle2": "Connected operations",
			"conceptDesc2": "A smoother way to get things done.",
			"faqEyebrow": "BEFORE WE BUILD",
			"faqHeading": "Let’s make the next step clear.",
			"faqIntro": "Have a specific question? Tell us what you are planning and what you need to understand.",
			"faqCta": "Ask our team",
			"faqQuestion0": "What can Vypax help my business build?",
			"faqAnswer0": "We discuss websites, mobile and web applications, AI automation, search visibility, digital marketing, lead generation, business profile optimisation and staffing needs.",
			"faqQuestion1": "How do pricing and timelines work?",
			"faqAnswer1": "We review your requirements first, then agree on the scope, deliverables, pricing and timeline. The right plan depends on the complexity of your project.",
			"faqQuestion2": "Can you improve an existing website or workflow?",
			"faqAnswer2": "Yes. Share the current setup, the problems you are seeing and your priorities so we can discuss a practical way forward.",
			"faqQuestion3": "What happens after I submit an enquiry?",
			"faqAnswer3": "The enquiry is saved for the Vypax team and an email notification is attempted. Our team can then respond to clarify your requirements. Submission is not a confirmed booking or project agreement.",
			"faqQuestion4": "Can I request a consultation time?",
			"faqAnswer4": "Choose a preferred day and time below. This is a request, not a live availability calendar. Vypax will confirm the arrangement with you.",
			"faqQuestion5": "How will you handle access and sensitive information?",
			"faqAnswer5": "We discuss the access your project needs and the responsibilities involved. Do not include passwords, payment credentials or confidential records in the public enquiry form.",
			"bookingtag": "LET’S TALK ABOUT YOUR PROJECT",
			"bookingtitle": "Request a time that works for you.",
			"bookingdesc": "Choose a preferred time in India Standard Time (IST). Vypax will confirm availability and meeting details.",
			"meetingStep": "01 / CHOOSE A CONVERSATION",
			"meetingTitle0": "Discovery conversation",
			"meetingDesc0": "Share the idea and discuss your next step.",
			"meetingTitle1": "Project scoping",
			"meetingDesc1": "Explore requirements, priorities and delivery scope.",
			"meetingTitle2": "Technology & AI review",
			"meetingDesc2": "Discuss an existing setup or automation opportunity.",
			"requestNote": "This requests a conversation; it does not reserve or confirm a calendar slot.",
			"bookingStep": "02 / YOUR PREFERRED TIME",
			"bookingDate": "Preferred date",
			"bookingTime": "Preferred time · IST",
			"bookingName": "Your name *",
			"bookingEmail": "Work email *",
			"bookingPhone": "Phone number *",
			"bookingCompany": "Company / project",
			"bookingMessage": "What would you like to discuss?",
			"bookingConsent": "I agree to share these details with Vypax Technologies for a response.",
			"bookingSubmit": "Send consultation request",
			"enquiryEyebrow": "LET’S BUILD SOMETHING USEFUL",
			"enquiryHeading": "Have a project in mind?",
			"enquiryDesc": "Tell us what needs to work better. Share your goals, requirements and timeline, and let’s discuss a practical next step.",
			"enquiryNote": "Your enquiry stays with Vypax. Please leave out passwords and confidential records.",
			"enquiryName": "Full name *",
			"enquiryEmail": "Email address *",
			"enquiryPhone": "Phone number *",
			"enquiryRole": "Your role *",
			"enquiryService": "Service you’re interested in *",
			"enquiryMessage": "Tell us about your project *",
			"enquiryConsent": "I agree to share these details with Vypax Technologies so the team can respond.",
			"enquirySubmit": "Send project enquiry",
			"footerDesc": "Websites, applications and practical automation for the way your business works.",
			"footerCompany": "COMPANY",
			"footerAbout": "About Vypax",
			"footerCareers": "Careers",
			"footerContact": "Contact",
			"footerAdmin": "Admin Login",
			"footerServices": "IT SERVICES",
			"footerWeb": "Web & app development",
			"footerAutomation": "AI & automation",
			"footerSystems": "Business systems",
			"footerConsultation": "Request a consultation",
			"footerRights": "All rights reserved.",
			"backTop": "Back to top",
			"chooseTime": "Choose a time",
			"chooseRole": "Choose your role",
			"chooseService": "Choose a service",
			"role0": "Business Owner",
			"role1": "Team Lead",
			"role2": "Project Manager",
			"role3": "Working Professional",
			"role4": "Other",
			"serviceOption0": "Website Development",
			"serviceOption1": "App Development",
			"serviceOption2": "AI Automation",
			"serviceOption3": "SEO",
			"serviceOption4": "Digital Marketing",
			"serviceOption5": "Lead Generation",
			"serviceOption6": "Google Business Profile",
			"serviceOption7": "Staffing & Solutions",
			"slideCategory1": "MOBILE EXPERIENCES",
			"slideTitle1": "Useful experiences. Wherever they are.",
			"slideDesc1": "Mobile applications designed around the people who use them.",
			"slideCategory2": "AI & AUTOMATION",
			"slideTitle2": "Connect the work. Focus on the goal.",
			"slideDesc2": "Practical workflows that connect tools, tasks and human decisions.",
			"sending": "Sending your request…",
			"sent": "Your enquiry has been received. Vypax will follow up with you.",
			"bookingSent": "Your consultation request has been received. Vypax will confirm availability with you.",
			"savedError": "Your request was saved for admin review, but the email notification could not be sent yet. Please contact Vypax if you need to follow up.",
			"failed": "Unable to send your request. Your details are still here so you can try again.",
			"weekday": "Please choose a future weekday within the next 60 days.",
			"prev": "Previous image",
			"next": "Next image",
			"menu": "Toggle navigation",
			"slideAlt0": "Laptop and abstract website interface in a violet studio",
			"slideAlt1": "Mobile application interface concepts on silver phones",
			"slideAlt2": "Connected workflow modules in a violet studio"
		},
		"hi": {
			"navHome": "Home",
			"navServices": "IT Services",
			"navAllServices": "Saari services dekhein",
			"navAutomation": "AI aur Automation",
			"navSystems": "Business systems",
			"navAbout": "Humare baare mein",
			"navCareers": "Careers",
			"navContact": "Sampark karein",
			"weblabel": "Website Development",
			"webtitle": "Aapke agle opportunity ke liye bani websites.",
			"webdesc": "Business websites, web apps aur aasan customer journeys.",
			"webpoint0": "Responsive websites",
			"webpoint1": "Web applications",
			"webpoint2": "SEO aur performance",
			"webcta": "Website Development par baat karein",
			"applabel": "App Development",
			"apptitle": "Aisi app jo customers aasani se use karein.",
			"appdesc": "Sochi-samjhi mobile experience, useful features aur grow karne ki jagah.",
			"apppoint0": "Mobile-first journeys",
			"apppoint1": "Useful product features",
			"apppoint2": "UI aur UX design",
			"appcta": "App Development par baat karein",
			"ailabel": "AI Automation",
			"aititle": "Roz ke kaam ko smart flow dein.",
			"aidesc": "Tools aur repeat hone wale kaam ko practical, human-reviewed automation se jodein.",
			"aipoint0": "Connected workflows",
			"aipoint1": "AI-assisted processes",
			"aipoint2": "Insaani oversight",
			"aicta": "AI Automation par baat karein",
			"extra0label": "SEO",
			"extra0title": "Sahi logon tak apna business pahunchayein.",
			"extra0desc": "Search visibility, technical checks aur useful content.",
			"extra1label": "Digital Marketing",
			"extra1title": "Apne brand ko conversation ka hissa banayein.",
			"extra1desc": "Audience aur goals ke hisaab se digital campaigns plan karein.",
			"extra2label": "Lead Generation",
			"extra2title": "Interest se enquiry tak ek clear raasta banayein.",
			"extra2desc": "Sochi-samjhi lead journeys, outreach aur follow-up workflows.",
			"extra3label": "Google Business Profile",
			"extra3title": "Apni local presence ko dhoondhna aasan banayein.",
			"extra3desc": "Clear business information aur behtar profile presentation.",
			"extra4label": "Staffing & Solutions",
			"extra4title": "Apne agle delivery milestone ke liye support paayein.",
			"extra4desc": "Contract staffing, permanent hiring aur team augmentation par baat karein.",
			"value0": "Clear scope",
			"valueDesc0": "Build shuru karne se pehle requirements aur priorities tay karein.",
			"value1": "Sochi-samjhi engineering",
			"valueDesc1": "Technology ko users aur roz ke operations ke hisaab se chunein.",
			"value2": "Regular collaboration",
			"valueDesc2": "Progress dekhein, sawal poochein aur agla step saath tay karein.",
			"value3": "Practical handover",
			"valueDesc3": "Scope mein ownership, documentation aur aage ke support par baat karein.",
			"sysLabel0": "People aur HR",
			"sysLabel1": "Finance workflows",
			"sysLabel2": "Customer portal",
			"sysLabel3": "Commerce",
			"sysKicker0": "CUSTOM BUSINESS SYSTEMS",
			"sysTitle0": "People operations ko ek jagah laayein.",
			"sysDesc0": "Employee information, requests aur approvals ka workflow explore karein, aapki team ke hisaab se.",
			"sysCta0": "Apne system par baat karein",
			"conceptPreview0": "Workflow ka example",
			"sysPreviewTitle0": "People aur HR",
			"sysFlow0-0": "Team information",
			"sysFlow0-1": "Requests",
			"sysFlow0-2": "Approvals",
			"sysPreviewFoot0": "Aapki requirements ke hisaab se design",
			"sysKicker1": "CUSTOM BUSINESS SYSTEMS",
			"sysTitle1": "Business information ko follow karna aasan banayein.",
			"sysDesc1": "Invoices, expenses aur reporting ke connected records par baat karein, zaroori business controls ke saath.",
			"sysCta1": "Apne system par baat karein",
			"conceptPreview1": "Workflow ka example",
			"sysPreviewTitle1": "Finance workflows",
			"sysFlow1-0": "Invoices",
			"sysFlow1-1": "Review",
			"sysFlow1-2": "Reports",
			"sysPreviewFoot1": "Aapki requirements ke hisaab se design",
			"sysKicker2": "CUSTOM BUSINESS SYSTEMS",
			"sysTitle2": "Customers ko clear digital experience dein.",
			"sysDesc2": "Requests, project updates aur useful information ke liye ek dedicated jagah plan karein.",
			"sysCta2": "Apne system par baat karein",
			"conceptPreview2": "Workflow ka example",
			"sysPreviewTitle2": "Customer portal",
			"sysFlow2-0": "Customer request",
			"sysFlow2-1": "Project team",
			"sysFlow2-2": "Updates",
			"sysPreviewFoot2": "Aapki requirements ke hisaab se design",
			"sysKicker3": "CUSTOM BUSINESS SYSTEMS",
			"sysTitle3": "Online storefront aur operations ko jodein.",
			"sysDesc3": "Apne business ke tareeke ke hisaab se product, order aur fulfilment journeys explore karein.",
			"sysCta3": "Apne system par baat karein",
			"conceptPreview3": "Workflow ka example",
			"sysPreviewTitle3": "Commerce",
			"sysFlow3-0": "Products",
			"sysFlow3-1": "Orders",
			"sysFlow3-2": "Fulfilment",
			"sysPreviewFoot3": "Aapki requirements ke hisaab se design",
			"skip": "Seedha content par jaayein",
			"language": "Bhasha",
			"headerCta": "Baat karein",
			"heroEyebrow": "AAPKA DIGITAL PARTNER · WEB / APP / AI",
			"heroTitle1": "Aisa software jo",
			"heroTitle2": "business ko",
			"heroTitle3": "aage badhaye.",
			"heroDesc": "Websites, applications aur practical AI automation. Apne agle idea ko business ke hisaab se bane digital solution ke saath reality banayein.",
			"heroCta": "Apna project discuss karein",
			"heroSecondary": "Humari services dekhein",
			"check1": "Aapke business ke hisaab se",
			"check2": "Project ka clear scope",
			"check3": "Saath milkar kaam karne ka tareeka",
			"slideCategory0": "WEB EXPERIENCES",
			"slideTitle0": "Aapka agla digital advantage.",
			"slideDesc0": "Sochi-samjhi websites aur apps, real business needs ke hisaab se.",
			"slideTab0": "Web experiences",
			"slideTab1": "Mobile apps",
			"slideTab2": "AI aur automation",
			"techEyebrow": "SAHI PROBLEM KE LIYE SAHI TOOLS",
			"tech0": "Web experiences",
			"tech1": "Mobile applications",
			"tech2": "Connected APIs",
			"tech3": "AI workflows",
			"tech4": "Business systems",
			"reliabletag": "AAPKE BUSINESS KE AAS-PAAS",
			"reliabletitle": "Clear plan. Saath build karne wali team.",
			"reliabledesc": "Apne goals, logon aur roz ke operations ko kaam ke centre mein rakhein.",
			"servicestag": "HUM KYA KARTE HAIN",
			"servicestitle": "Aapke agle chapter ke liye digital solutions.",
			"servicesdesc": "Behtar customer experience se smart workflow tak, shuruaat aapke business ki zaroorat se karein.",
			"extraKicker": "AAGE BADHNE KE AUR TAREEKE",
			"extraHeading": "Apni digital presence aur team ko jodein.",
			"aboutNote": "Ideas tab useful bante hain jab woh logon ke kaam aayein.",
			"aboutEyebrow": "VYPAX TECHNOLOGIES KE BAARE MEIN",
			"aboutHeading": "Aapke goals. Humari shuruaat.",
			"aboutText": "Vypax Technologies businesses ko websites, applications aur automation explore, design aur build karne mein help karta hai. Hum challenge se shuru karte hain, scope tay karte hain aur agla step saath lete hain.",
			"aboutList0": "Requirement samjhein",
			"aboutList1": "User ke hisaab se design",
			"aboutList2": "Regular reviews ke saath build",
			"aboutList3": "Handover plan karein",
			"aboutCta": "Vypax ko jaanein",
			"autoEyebrow": "AI AUR CONNECTED WORKFLOWS",
			"autoHeading": "Repeat kaam kam. Focus ke liye zyada jagah.",
			"autoDesc": "Explore karein ki connected tools aur AI-assisted processes aapki team ko kaise support kar sakte hain. Build se pehle steps, data aur insaani review ki jagah par baat karte hain.",
			"autoCta": "Automation explore karein",
			"workflowLabel": "WORKFLOW KA EXAMPLE",
			"flowInput": "Nayi enquiry",
			"flowProcess": "Review aur route",
			"flowOutput": "Team ka follow-up",
			"flowTag0": "Insaani review",
			"flowTag1": "Connected tools",
			"flowTag2": "Clear responsibilities",
			"systemstag": "CUSTOM BUSINESS SYSTEMS",
			"systemstitle": "Zaroori kaam ka ek connected view.",
			"systemsdesc": "Apne operations ke hisaab se system discuss karein, operations ko kisi tool mein fit karne ke bajay.",
			"processtag": "HUM KAISE KAAM KARTE HAIN",
			"processtitle": "Idea se agle step tak ek seedha raasta.",
			"processdesc": "Decisions clear rakhein aur progress ko business goals se jod kar rakhein.",
			"processTitle0": "Samjhein",
			"processDesc0": "Apne goals, users aur behtar karne wale kaam ke baare mein batayein.",
			"processTitle1": "Plan karein",
			"processDesc1": "Scope, priorities aur delivery ka tareeka saath tay karein.",
			"processTitle2": "Build aur review",
			"processDesc2": "Regular reviews aur practical testing ke saath solution banayein.",
			"processTitle3": "Launch aur improve",
			"processDesc3": "Handover taiyar karein aur support ke agle steps tay karein.",
			"worktag": "POSSIBILITIES EXPLORE KAREIN",
			"worktitle": "Aapka agla solution kaisa dikh sakta hai?",
			"workdesc": "Aapke project par conversation shuru karne ke liye kuch example directions.",
			"conceptBadge0": "SOLUTION KA CONCEPT",
			"conceptTitle0": "Business website",
			"conceptDesc0": "Ek clear digital front door.",
			"conceptBadge1": "SOLUTION KA CONCEPT",
			"conceptTitle1": "Customer application",
			"conceptDesc1": "Useful experience, chahe customer kahin bhi ho.",
			"conceptBadge2": "SOLUTION KA CONCEPT",
			"conceptTitle2": "Connected operations",
			"conceptDesc2": "Kaam karne ka ek smooth tareeka.",
			"faqEyebrow": "BUILD SE PEHLE",
			"faqHeading": "Agla step clear karte hain.",
			"faqIntro": "Koi specific sawal hai? Batayein aap kya plan kar rahe hain aur kya samajhna chahte hain.",
			"faqCta": "Humari team se poochein",
			"faqQuestion0": "Vypax mere business ke liye kya bana sakta hai?",
			"faqAnswer0": "Hum websites, mobile aur web apps, AI automation, SEO, digital marketing, lead generation, business profile optimisation aur staffing needs par baat karte hain.",
			"faqQuestion1": "Pricing aur timelines kaise tay hoti hain?",
			"faqAnswer1": "Pehle aapki requirements samajhte hain, phir scope, deliverables, pricing aur timeline tay karte hain. Sahi plan project ki complexity par depend karta hai.",
			"faqQuestion2": "Kya aap existing website ya workflow improve kar sakte hain?",
			"faqAnswer2": "Haan. Current setup, aapko aa rahi problems aur priorities share karein, taaki hum practical next steps discuss kar sakein.",
			"faqQuestion3": "Enquiry bhejne ke baad kya hoga?",
			"faqAnswer3": "Enquiry Vypax team ke liye save hoti hai aur email notification bhejne ki koshish hoti hai. Team aapki requirements samajhne ke liye response kar sakti hai. Submission se booking ya project agreement confirm nahi hota.",
			"faqQuestion4": "Kya main consultation ka time request kar sakta hoon?",
			"faqAnswer4": "Neeche apna preferred din aur time chunein. Yeh request hai, live availability calendar nahi. Vypax aapse arrangement confirm karega.",
			"faqQuestion5": "Access aur sensitive information kaise handle hogi?",
			"faqAnswer5": "Project ke liye zaroori access aur responsibilities par pehle baat karte hain. Public enquiry form mein passwords, payment credentials ya confidential records na bhejein.",
			"bookingtag": "AAPKE PROJECT PAR BAAT KARTE HAIN",
			"bookingtitle": "Apne liye suitable time request karein.",
			"bookingdesc": "India Standard Time (IST) mein apna preferred time chunein. Vypax availability aur meeting details confirm karega.",
			"meetingStep": "01 / CONVERSATION CHUNEIN",
			"meetingTitle0": "Discovery conversation",
			"meetingDesc0": "Idea share karein aur agla step discuss karein.",
			"meetingTitle1": "Project scoping",
			"meetingDesc1": "Requirements, priorities aur delivery scope explore karein.",
			"meetingTitle2": "Technology aur AI review",
			"meetingDesc2": "Existing setup ya automation opportunity par baat karein.",
			"requestNote": "Yeh conversation ki request hai; calendar slot reserve ya confirm nahi hota.",
			"bookingStep": "02 / AAPKA PREFERRED TIME",
			"bookingDate": "Preferred tareekh",
			"bookingTime": "Preferred time · IST",
			"bookingName": "Aapka naam *",
			"bookingEmail": "Work email *",
			"bookingPhone": "Phone number *",
			"bookingCompany": "Company / project",
			"bookingMessage": "Aap kis baare mein baat karna chahenge?",
			"bookingConsent": "Main response ke liye yeh details Vypax Technologies ke saath share karne ko agree karta/karti hoon.",
			"bookingSubmit": "Consultation request bhejein",
			"enquiryEyebrow": "KUCH USEFUL BANATE HAIN",
			"enquiryHeading": "Koi project soch rahe hain?",
			"enquiryDesc": "Batayein kis cheez ko behtar kaam karna chahiye. Apne goals, requirements aur timeline share karein, aur practical agla step discuss karte hain.",
			"enquiryNote": "Aapki enquiry Vypax ke paas rehti hai. Passwords aur confidential records share na karein.",
			"enquiryName": "Poora naam *",
			"enquiryEmail": "Email address *",
			"enquiryPhone": "Phone number *",
			"enquiryRole": "Aapka role *",
			"enquiryService": "Kaunsi service mein interest hai? *",
			"enquiryMessage": "Apne project ke baare mein batayein *",
			"enquiryConsent": "Main yeh details Vypax Technologies ke saath share karne ko agree karta/karti hoon, taaki team response kar sake.",
			"enquirySubmit": "Project enquiry bhejein",
			"footerDesc": "Aapke business ke tareeke ke liye websites, applications aur practical automation.",
			"footerCompany": "COMPANY",
			"footerAbout": "Vypax ke baare mein",
			"footerCareers": "Careers",
			"footerContact": "Sampark karein",
			"footerAdmin": "Admin Login",
			"footerServices": "IT SERVICES",
			"footerWeb": "Web aur app development",
			"footerAutomation": "AI aur automation",
			"footerSystems": "Business systems",
			"footerConsultation": "Consultation request karein",
			"footerRights": "Saare adhikaar surakshit.",
			"backTop": "Upar jaayein",
			"chooseTime": "Time chunein",
			"chooseRole": "Apna role chunein",
			"chooseService": "Service chunein",
			"role0": "Business Owner",
			"role1": "Team Lead",
			"role2": "Project Manager",
			"role3": "Working Professional",
			"role4": "Other",
			"serviceOption0": "Website Development",
			"serviceOption1": "App Development",
			"serviceOption2": "AI Automation",
			"serviceOption3": "SEO",
			"serviceOption4": "Digital Marketing",
			"serviceOption5": "Lead Generation",
			"serviceOption6": "Google Business Profile",
			"serviceOption7": "Staffing & Solutions",
			"slideCategory1": "MOBILE EXPERIENCES",
			"slideTitle1": "Useful experiences. Har jagah.",
			"slideDesc1": "Mobile applications, use karne wale logon ke hisaab se design.",
			"slideCategory2": "AI AUR AUTOMATION",
			"slideTitle2": "Kaam ko jodein. Goal par focus karein.",
			"slideDesc2": "Practical workflows jo tools, tasks aur insaani decisions ko jodein.",
			"sending": "Aapki request bhej rahe hain…",
			"sent": "Aapki enquiry mil gayi hai. Vypax aapse follow-up karega.",
			"bookingSent": "Aapki consultation request mil gayi hai. Vypax availability aapse confirm karega.",
			"savedError": "Aapki request admin review ke liye save ho gayi hai, lekin email notification abhi nahi bheji ja saki. Follow-up ke liye Vypax se sampark karein.",
			"failed": "Request bheji nahi ja saki. Aapki details yahin hain, dobara try kar sakte hain.",
			"weekday": "Agle 60 din mein koi aane wala weekday chunein.",
			"prev": "Pichhli image",
			"next": "Agli image",
			"menu": "Navigation kholein ya band karein",
			"slideAlt0": "Violet studio mein laptop aur website interface",
			"slideAlt1": "Silver phones par mobile application interface concepts",
			"slideAlt2": "Violet studio mein connected workflow modules"
		}
	};
	Object.assign(COPY.en, portfolioCopy.en);
	Object.assign(COPY.hi, portfolioCopy.hi);
	var language = "en";
	try {
		if (localStorage.getItem("vypax-home-language") === "hi") language = "hi";
	} catch {}
	var copy = (key) => COPY[language][key] || COPY.en[key] || key;
	var languagePicker = document.querySelector("#homepage-language");
	function translate() {
		document.documentElement.lang = language === "hi" ? "hi-Latn" : "en";
		document.querySelectorAll("[data-i18n]").forEach((node) => {
			node.textContent = copy(node.dataset.i18n);
		});
		document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
			node.placeholder = copy(node.dataset.i18nPlaceholder);
		});
		document.querySelectorAll("[data-status-key]").forEach((node) => {
			node.textContent = copy(node.dataset.statusKey);
		});
		document.querySelector(".menu").setAttribute("aria-label", copy("menu"));
		document.querySelector("#portfolio-hero-image").alt = copy("slideAlt0");
		languagePicker.value = language;
		try {
			localStorage.setItem("vypax-home-language", language);
		} catch {}
	}
	languagePicker.addEventListener("change", () => {
		language = languagePicker.value === "hi" ? "hi" : "en";
		translate();
		validatePreferredDate();
	});
	var enquiryType = document.querySelector("#enquiry-type");
	var tabs = [...document.querySelectorAll("[data-system]")];
	function selectSystem(index) {
		tabs.forEach((tab, i) => {
			tab.setAttribute("aria-selected", String(i === index));
			tab.tabIndex = i === index ? 0 : -1;
			document.querySelector("#system-panel-" + i).hidden = i !== index;
		});
	}
	tabs.forEach((tab, index) => {
		tab.addEventListener("click", () => selectSystem(index));
		tab.addEventListener("keydown", (event) => {
			let next = index;
			if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % tabs.length;
			else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + tabs.length) % tabs.length;
			else if (event.key === "Home") next = 0;
			else if (event.key === "End") next = tabs.length - 1;
			else return;
			event.preventDefault();
			selectSystem(next);
			tabs[next].focus();
		});
	});
	document.querySelectorAll("[data-service]").forEach((link) => link.addEventListener("click", () => {
		const field = document.querySelector("#interest");
		if ([...field.options].some((option) => option.value === link.dataset.service)) field.value = link.dataset.service;
		enquiryType.value = [
			"Staffing & Solutions",
			"Recruitment",
			"Payroll"
		].includes(link.dataset.service) ? "Workforce Solutions" : "IT Services";
		if (link.dataset.context) {
			const message = document.querySelector("#enquiry-form [name=message]");
			if (!message.value) message.value = language === "hi" ? `${link.dataset.context} ke liye ek system discuss karna hai.` : `I would like to discuss a system for ${link.dataset.context}.`;
		}
	}));
	var enquiry = document.querySelector("#enquiry-form");
	enquiry.elements.interest.addEventListener("change", () => {
		enquiryType.value = [
			"Staffing & Solutions",
			"Recruitment",
			"Payroll"
		].includes(enquiry.elements.interest.value) ? "Workforce Solutions" : "IT Services";
	});
	var query = new URLSearchParams(location.search);
	if (query.get("interest") && [...enquiry.elements.interest.options].some((option) => option.value === query.get("interest"))) enquiry.elements.interest.value = query.get("interest");
	if (query.get("message")) enquiry.elements.message.value = query.get("message").slice(0, 3e3);
	var booking = document.querySelector("#consultation-form");
	var preferredDate = booking.elements.date;
	function dateInIST(date) {
		const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
			timeZone: "Asia/Kolkata",
			year: "numeric",
			month: "2-digit",
			day: "2-digit"
		}).formatToParts(date).map((part) => [part.type, part.value]));
		return `${parts.year}-${parts.month}-${parts.day}`;
	}
	var now = /* @__PURE__ */ new Date();
	preferredDate.min = dateInIST(new Date(now.getTime() + 864e5));
	preferredDate.max = dateInIST(new Date(now.getTime() + 5184e6));
	function validatePreferredDate() {
		preferredDate.setCustomValidity("");
		if (!preferredDate.value) return;
		const date = /* @__PURE__ */ new Date(preferredDate.value + "T00:00:00Z");
		const day = date.getUTCDay();
		if (!Number.isFinite(date.getTime()) || day === 0 || day === 6 || preferredDate.value < preferredDate.min || preferredDate.value > preferredDate.max) preferredDate.setCustomValidity(copy("weekday"));
	}
	preferredDate.addEventListener("change", validatePreferredDate);
	document.querySelectorAll("form input,form select,form textarea").forEach((field) => {
		field.addEventListener("invalid", () => {
			if (field === preferredDate && field.validity.customError) return;
			if (!field.validity.valid) field.setCustomValidity(language === "hi" ? "Kripya is field ko sahi tarah bharein." : "Please complete this field with valid information.");
		});
		field.addEventListener("input", () => {
			field.setCustomValidity("");
			if (field === preferredDate) validatePreferredDate();
		});
		field.addEventListener("change", () => {
			if (field !== preferredDate) field.setCustomValidity("");
		});
	});
	function setStatus(node, key) {
		node.dataset.statusKey = key;
		node.textContent = copy(key);
	}
	for (const [form, endpoint, statusId, successKey] of [[
		enquiry,
		"enquiries",
		"#form-status",
		"sent"
	], [
		booking,
		"consultation-requests",
		"#consultation-status",
		"bookingSent"
	]]) {
		let pending = false;
		form.addEventListener("submit", async (event) => {
			event.preventDefault();
			if (form === booking) validatePreferredDate();
			if (pending || !form.reportValidity()) return;
			const button = form.querySelector("[type=submit]"), status = document.querySelector(statusId);
			const data = new FormData(form);
			if (form === booking) data.set("meeting_type", document.querySelector("[name=meeting_choice]:checked").value);
			pending = true;
			button.disabled = true;
			form.setAttribute("aria-busy", "true");
			setStatus(status, "sending");
			try {
				const result = await apiRequest(endpoint, {
					method: "POST",
					body: data
				});
				if (!result.ok) throw Object.assign(/* @__PURE__ */ new Error("Unable to send"), { saved: Boolean(result.saved) });
				form.reset();
				setStatus(status, successKey);
			} catch (error) {
				setStatus(status, error.saved ? "savedError" : "failed");
			} finally {
				pending = false;
				button.disabled = false;
				form.removeAttribute("aria-busy");
			}
		});
	}
	document.querySelector("#copyright-year").textContent = (/* @__PURE__ */ new Date()).getFullYear();
	translate();
	//#endregion
})();
