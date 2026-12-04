      const COMPETENCIES_D1_D2 = [
        {
          id: "I.A",
          domainNum: 1,
          domainTitle: "Domain I — Foundations of AI Governance",
          weight: "4–6 Qs",
          readMins: 6,
          ready: true,
          title: "I.A · What AI Is & Why It Needs Governance",
          oneLiner: "Understand how modern AI works differently from normal software, the harms it can cause at scale, and the 6 Responsible AI principles.",
          plainIntro: "Before you can govern AI, you only need a clear everyday picture of how it works. Global standards (OECD, NIST, EU AI Act) define an **AI system** using four elements: (1) a **machine-based system**, (2) operating with **varying levels of autonomy** (and potential adaptiveness), (3) pursuing **explicit or implicit objectives**, and (4) **inferring from inputs how to generate outputs** (predictions, content, recommendations, or decisions) that influence physical or virtual environments. Under BoK v2.1, remember: **AI system = the model + data pipelines + user interface + integrations + human oversight**.",
          analogy: "Think of traditional rule-based software like a pocket calculator: 2 + 2 is ALWAYS 4 (**deterministic**). Think of modern AI like a super-fast junior analyst who read millions of documents—it makes **probabilistic** estimates, works at massive speed and scale, and can inherit human biases, invent fake facts (hallucinating), or drift over time unless you wrap it in human guardrails.",
          concepts: [
            {
              title: "1. Every AI Type You Must Recognize (Plain-English Map)",
              summary: "You do not need to code AI for the AIGP exam, but you must distinguish each AI category and its governance risk:",
              points: [
                "**Narrow (Weak) AI vs. Strong AI (AGI):** Every AI deployed today—including frontier LLMs—is **Narrow AI** built for specific tasks. Strong AI / AGI (human-level general reasoning) is theoretical; govern real risks, not sci-fi.",
                "**Rule-Based / Expert Systems:** Hard-coded human IF/THEN rules. Outputs are **deterministic** (same input -> exact same output)—high explainability and low drift, but brittle on edge cases.",
                "**Machine Learning (ML) — 3 Core Flavors:** **Supervised Learning** trains on labeled 'ground truth' data (high historical & labeling bias risk); **Unsupervised Learning** finds clusters/anomalies in unlabeled data (harder to validate accuracy); **Reinforcement Learning (RL)** learns by trial-and-error rewards/penalties (e.g., RLHF for LLMs—watch for **reward hacking** and objective misalignment).",
                "**Deep Learning, Generative AI & Transfer Learning:** Multi-layered neural networks power NLP/vision with high accuracy but 'black box' opacity. Foundation models pre-trained on broad data are adapted via **Transfer Learning / fine-tuning**, introducing hallucinations, IP/copyright risk, deepfakes, and prompt injection.",
                "**Agentic AI (NEW v2.1):** AI systems that autonomously plan multi-step tasks, call external tools/APIs, and take actions with minimal prompting—demanding least-privilege scoping, HITL gates, immutable logs, and kill switches."
              ]
            },
            {
              title: "2. Six Unique Traits That Make Standard IT Controls Fail",
              summary: "Why can't we just test AI once like normal software and walk away? Because AI introduces six unique behaviors:",
              points: [
                "**Probabilistic (Not Deterministic):** The exact same input can produce different or wrong outputs across runs.",
                "**Opacity ('Black Box'):** Billions of parameters obscure *why* a specific applicant was denied or flagged.",
                "**Autonomy & Adaptiveness:** Behavior can shift post-deployment (**drift**) as real-world conditions change.",
                "**Speed & Scale:** One biased flaw can harm 500,000 people before lunch.",
                "**Data Dependency:** 'Garbage in, garbage out'—models inherit every bias and privacy flaw in their data.",
                "**Dual-Use Misuse:** Benign general-purpose tools can be repurposed for phishing, fraud, or cyberattacks."
              ]
            },
            {
              title: "3. Risks & Harms Across Four Levels",
              summary: "IAPP BoK v2.1 examines real-world AI harms across four concentric levels:",
              points: [
                "**Individuals:** Unfair denial of credit, jobs, housing, or healthcare; privacy invasion & re-identification; physical safety injuries; psychological manipulation or deepfake harassment.",
                "**Groups:** Algorithmic discrimination and **disparate impact** against protected classes via historical, representation, measurement/proxy, or **automation bias**.",
                "**Organizations:** Regulatory fines, **trade secret leakage** into public LLMs, IP infringement, reputational collapse, operational outages from hallucinations/drift, and adversarial cyberattacks.",
                "**Society:** **Objective misalignment**, mass disinformation eroding democratic trust, correlated financial instability, labor disruption, and environmental impact (high GPU energy and water use)."
              ]
            },
            {
              title: "4. The 6 Responsible AI Principles & Inherent Trade-Offs",
              summary: "EXAM PRIORITY: Memorize all six principles AND their **inherent trade-offs** (e.g., maximizing accuracy with deep learning reduces explainability; maximizing privacy by deleting demographic fields makes auditing fairness harder):",
              points: [
                "**Fairness:** Preventing unjust bias and disparate impact (control: subgroup bias audits & proxy removal).",
                "**Safety & Reliability:** Consistent, accurate, safe operation without physical/financial harm (control: red-teaming, confidence thresholds, fallbacks).",
                "**Privacy & Security:** Protecting personal data across the lifecycle and blocking adversarial attacks (control: minimization, PETs, prompt-injection & poisoning defenses).",
                "**Transparency & Explainability:** **Transparency** = disclosing AI is used & how it's governed; **Explainability** = explaining *how/why* it reached a specific output (e.g., adverse-action loan reasons).",
                "**Accountability:** Clear human ownership, Model Cards, and redress—**AI itself can NEVER be held legally accountable**.",
                "**Human-Centricity:** Preserving human agency, meaningful HITL oversight, and shutoff authority (preventing **automation bias**)."
              ]
            }
          ],
          quickTable: {
            title: "Plain-English Map: Every AI Type & Its Exam Governance Takeaway",
            headers: ["AI Type", "Plain-English Meaning", "Exam Governance Takeaway"],
            rows: [
              ["Narrow vs. Strong (AGI)", "Narrow = specific tasks (even LLMs); AGI = theoretical human-level", "All deployed AI today is Narrow AI—govern real risks, not sci-fi"],
              ["Rule-Based / Expert", "Hard-coded human IF/THEN rules (deterministic)", "High explainability & low drift, but brittle on edge cases"],
              ["Supervised Learning", "Trained on labeled 'ground truth' examples", "High historical & labeling bias risk—audit ground truth"],
              ["Unsupervised Learning", "Finds clusters/anomalies in unlabeled data", "Harder to validate accuracy without labeled answer keys"],
              ["Reinforcement Learning", "Trial-and-error via rewards/penalties (e.g., RLHF)", "Watch for reward hacking & objective misalignment"],
              ["Deep Learning / GenAI", "Neural nets & pre-trained foundation models + Transfer Learning", "Black-box opacity, hallucinations, IP/copyright & prompt injection"],
              ["Agentic AI (NEW v2.1)", "Autonomously plans multi-step tasks & calls tools/APIs", "Requires least-privilege scoping, HITL gates, logs & kill switches"]
            ]
          },
          examTips: [
            "**Govern the Whole System (v2.1):** An AI system is NOT just weights—check data pipelines, UI, RAG permissions, vendor integrations, and human review.",
            "**Principle Trade-Off Tie-Breaker:** In high-stakes regulated decisions (credit, hiring, healthcare), favor **explainability, human oversight, and legal compliance** over marginal accuracy gains.",
            "**Transparency vs. Explainability:** Transparency tells people AI is used; Explainability explains *why* a specific output happened."
          ],
          indicators: [
            "Know generally accepted definitions & types of AI (machine learning, generative AI, agentic AI).",
            "Identify harms to individuals, groups, organizations & society (bias, misalignment, scale).",
            "Recognize AI's unique traits: opacity ('black box'), autonomy, speed/scale, data dependency, and probabilistic outputs.",
            "Apply core Responsible AI principles: fairness, safety/reliability, privacy/security, transparency/explainability, accountability, and human-centricity."
          ],
          widgetType: "ia-probabilistic",
          scenario: {
            setup: "Your company's customer-service team wants to replace a simple FAQ search bar with a generative AI chatbot that answers billing and refund questions automatically for 500,000 customers.",
            prompt: "A manager asks: 'Why can't we just test it once like normal software and forget about it?' What is the clearest governance answer?",
            choices: [
              { text: "Because generative AI is probabilistic—the exact same customer question can produce different answers, including confident hallucinations or biased tone at massive scale, so it needs ongoing guardrails and accountability.", ok: true, why: "Spot on! Probabilistic outputs + speed/scale + opacity are the exact reasons AI needs continuous governance, not just a one-time software check." },
              { text: "Because generative AI is deterministic and always gives the exact same output forever.", ok: false, why: "Actually the opposite: traditional rule-based software is deterministic; modern AI/LLMs are probabilistic." },
              { text: "Because AI only needs governance if a company writes its own Python code.", ok: false, why: "Even off-the-shelf purchased AI tools carry hallucination, privacy, and accountability risks." }
            ]
          },
          checks: [
            { q: "Which unique characteristic of modern AI explains why identical inputs to a Large Language Model (LLM) can produce slightly different outputs?", opts: ["Probabilistic (rather than deterministic) outputs", "Hardware-enforced determinism", "Static IF/THEN rule tables", "Zero dependency on training data"], ans: 0, exp: "Modern ML and generative AI models are **probabilistic**—they predict likely outputs based on learned patterns rather than following rigid deterministic rules." },
            { q: "A hospital deploys an AI triage tool that flags likely tumors, and doctors accept 99.5% of its suggestions without double-checking. Which Responsible AI principle is being undermined?", opts: ["Human-centricity & meaningful human oversight (due to automation bias)", "Data scalability", "Model compression", "Software licensing"], ans: 0, exp: "Over-relying on AI outputs without critical review is **automation bias**, which undermines human-centricity and accountability." },
            { q: "A financial app's recommendation engine is rewarded solely for maximizing clicks and begins promoting risky, sensationalist investments that lose customers money. Which AI harm occurred?", opts: ["Objective misalignment (optimizing a narrow proxy metric without safety/ethical guardrails)", "Deterministic code rigidity", "Hardware latency failure", "Physical product wear"], ans: 0, exp: "When an AI optimizes a narrow metric (clicks) at the expense of human well-being, that is **objective misalignment**." }
          ]
        },
        {
          id: "I.B",
          domainNum: 1,
          domainTitle: "Domain I — Foundations of AI Governance",
          weight: "5–7 Qs",
          readMins: 6,
          ready: true,
          title: "I.B · Roles, Teams & Organizational Expectations",
          oneLiner: "Know who owns what across the AI value chain, the Three Lines of Defense, governance models, RACI accountability, and role-based AI literacy.",
          plainIntro: "AI governance is never a one-person job—and it shouldn't sit solely in IT or solely in Legal. Effective governance brings **cross-functional** perspectives together (Legal, Privacy, Security, Risk, Engineering, HR, and Product), tailors its structure to the company's size and risk tolerance, and clarifies whether the company is acting as a **Developer, Provider, Deployer, or User**.",
          analogy: "Think of building and flying an airplane: engineers design and fly day-to-day operations (1st Line), safety officers set standards and inspect before takeoff (2nd Line), independent auditors check the entire safety program (3rd Line), and every pilot needs proper training before flying (AI literacy).",
          concepts: [
            {
              title: "1. AI Value-Chain Roles (Who Are You?)",
              summary: "Your legal and governance duties depend directly on your role in the AI supply chain:",
              points: [
                "**Developer / Provider:** Builds an AI system (or has it built) and places it on the market or into service under its own name/trademark. Carries the heaviest technical, data, and documentation duties.",
                "**Deployer:** Uses an AI system under its own authority in business operations (e.g., an employer using a vendor's hiring AI). Responsible for impact assessments, human oversight, monitoring, and following Instructions for Use.",
                "**Importer / Distributor:** Brings a foreign Provider's AI onto a local market (e.g., EU) or resells it. Must verify the Provider met compliance requirements before selling.",
                "**End User / Affected Person:** The employee interacting with the tool or the customer/applicant impacted by its decisions."
              ]
            },
            {
              title: "2. The Three Lines of Defense",
              summary: "A classic enterprise risk model applied directly to AI governance so teams don't grade their own homework:",
              points: [
                "**1st Line (Business Units, Product & Engineering):** Builds, buys, and operates AI systems; owns day-to-day risk controls and fixes defects.",
                "**2nd Line (AI Governance, Privacy, Legal, Security & Risk):** Writes policies, advises teams, reviews impact assessments, vets vendors, and signs off at Go/No-Go gates.",
                "**3rd Line (Internal Audit):** Provides *independent* assurance to the Board that 1st- and 2nd-line controls actually work. **Never** let Internal Audit co-design the controls it later audits!"
              ]
            },
            {
              title: "3. Cross-Functional AI Governance Committee, Operating Models & RACI",
              summary: "Anchor governance in a cross-functional **AI Governance Committee** and pick the operating model that fits your company's scale:",
              points: [
                "**Centralized:** One central AI committee approves everything. Consistent, but creates bottlenecks at large multi-industry firms.",
                "**Decentralized:** Each business unit runs its own rules. Fast, but creates conflicting policies and blind spots.",
                "**Federated (Hub-and-Spoke):** Best practice for mid/large enterprises—a central hub sets uniform standards and escalation thresholds while embedded unit 'AI champions' handle day-to-day reviews.",
                "**RACI Accountability Rule:** Multiple people can be Responsible (R), Consulted (C), or Informed (I), but **exactly ONE** person/body must be **Accountable (A)** at each governance gate so ownership is crystal clear."
              ]
            },
            {
              title: "4. Right-Sizing & Role-Based AI Training",
              summary: "Governance is **not one-size-fits-all**—scale rigor to company size, maturity, industry regulation, build-vs-buy, and risk tolerance ('red lines'):",
              points: [
                "**All Staff:** No PII/trade secrets in public LLMs, spotting Shadow AI, checking hallucinations and **automation bias** (also mandatory under EU AI Act Art. 4 AI Literacy!).",
                "**Developers:** Ethics & security by design, bias/subgroup testing, and Model Card documentation.",
                "**Legal & Procurement:** AI vendor clauses, IP ownership/indemnity, fourth-party sub-processors, and vendor audits.",
                "**Executives & Board:** Strategic/regulatory risk, setting risk appetite, and funding governance."
              ]
            }
          ],
          quickTable: {
            title: "Quick Compare: Three Lines of Defense in AI Governance",
            headers: ["Line", "Who Sits Here", "Core AI Job", "Key Boundary"],
            rows: [
              ["1st Line", "Product, Data Science, Engineering", "Build/operate AI & run day-to-day controls", "Cannot self-approve High-Risk launches alone"],
              ["2nd Line", "AI Governance, Privacy, Legal, Security", "Set policy, review AIAs/vendors, Go/No-Go gates", "Challenges 1st line; doesn't build production code"],
              ["3rd Line", "Internal Audit", "Independent verification & Board reporting", "Must stay independent—never co-designs controls"]
            ]
          },
          examTips: [
            "When a scenario asks how a huge conglomerate with diverse subsidiaries should organize AI governance without bottlenecking, choose **Federated (Hub-and-Spoke)**.",
            "In RACI questions, immediately spot the flaw if **two or more** executives are marked **Accountable (A)**—there must be only ONE Accountable owner per decision.",
            "If a CEO asks Internal Audit (3rd Line) to help build a bias-testing pipeline, say NO—that destroys **3rd-line independence**."
          ],
          indicators: [
            "Define clear roles and responsibilities for AI governance stakeholders (Three Lines of Defense).",
            "Build cross-functional collaboration across Legal, Privacy, Security, Product, and Engineering.",
            "Deliver role-based AI training and awareness on terminology, strategy, and governance.",
            "Tailor governance by company size, maturity, industry, products, and risk tolerance.",
            "Distinguish AI Developers, Providers, Deployers, and Users from a governance perspective."
          ],
          widgetType: "ib-roles",
          scenario: {
            setup: "A 60-person healthcare startup buys a third-party AI medical-transcription tool. The CEO asks: 'Should we copy a giant global bank's 200-page AI committee bureaucracy, or just let our engineers handle it alone?'",
            prompt: "What is the right governance approach?",
            choices: [
              { text: "Right-size governance to the startup's size AND high healthcare risk: form a lean cross-functional review group (Product, Privacy/Legal, Clinical Lead, Security), clarify that you are a Deployer, and train clinicians on safe use.", ok: true, why: "Exactly right! BoK I.B emphasizes scaling governance to company size, maturity, and industry risk while keeping cross-functional diversity." },
              { text: "Let engineers self-approve everything so the startup moves faster.", ok: false, why: "Healthcare carries high patient-safety and privacy risk—skipping clinical and legal perspectives creates dangerous blind spots." },
              { text: "Copy a giant bank's 200-page bureaucracy verbatim before using any software.", ok: false, why: "Over-engineered governance stalls small teams and gets ignored in practice." }
            ]
          },
          checks: [
            { q: "In the Three Lines of Defense model for AI governance, which group owns building AI models and operating day-to-day controls?", opts: ["1st Line (Product & Engineering / Business Units)", "2nd Line (Legal, Privacy & Risk)", "3rd Line (Internal Audit)", "External Regulators"], ans: 0, exp: "1st Line (Product/Engineering) builds and owns operational controls; 2nd Line (Governance/Privacy/Legal/Risk) sets policies and challenges; 3rd Line (Internal Audit) gives independent assurance." },
            { q: "Your company buys an AI recruiting tool from a vendor and uses it to screen your own job applicants without changing the software. Which AI value-chain role best describes your company?", opts: ["Deployer", "Foundation Model Developer", "Hardware Manufacturer", "Notified Body"], ans: 0, exp: "An organization that uses an AI system under its own authority in business operations is a **Deployer** (whereas the vendor who built and placed it on the market is the **Provider/Developer**)." },
            { q: "Why should Internal Audit flag an AI Governance RACI chart that assigns three different executives as 'Accountable (A)' for High-Risk AI launch approval?", opts: ["Every governance gate must have exactly ONE Accountable owner so final decision authority is unambiguous", "Only engineers can ever be marked Accountable", "RACI charts prohibit having any Responsible roles", "Accountable owners must always be external vendors"], ans: 0, exp: "Multiple stakeholders can be Responsible (R), Consulted (C), or Informed (I), but **exactly one** role must be **Accountable (A)**." }
          ]
        },
        {
          id: "I.C",
          domainNum: 1,
          domainTitle: "Domain I — Foundations of AI Governance",
          weight: "6–8 Qs",
          readMins: 6,
          ready: true,
          title: "I.C · Lifecycle Policies, Shadow AI & Third-Party Risk",
          oneLiner: "Build an AI System Inventory first, harmonize existing enterprise policies, stop Shadow AI with an AUP + safe tools, and gate third-party vendors.",
          plainIntro: "Good intentions don't protect an organization—**written policies and repeatable procedures** do. AI touches every department, so you don't throw away your existing policies: you **update existing policies** (Privacy, Cybersecurity, Data Governance, IP, HR, Procurement) for AI, build a central **AI System Inventory**, add lifecycle review gates, and set clear rules for employees and third-party vendors.",
          analogy: "Think of your company's existing policies (Privacy, Security, HR, Procurement) like the walls of a house. Adding AI doesn't mean tearing down the house—it means reinforcing every wall for new weather AND adding a clear front-door policy so nobody sneaks unvetted AI tools in through the window (Shadow AI).",
          concepts: [
            {
              title: "1. Nine Lifecycle Policy Areas & The Day-1 AI Inventory",
              summary: "You cannot govern AI tools you don't know exist—build a central **AI System Inventory / Registry** first and embed oversight across all **Nine Lifecycle Policy Areas**:",
              points: [
                "**Discovery & Intake First:** (1) Use Case Assessment/Intake; (2) Risk Management & Tiering (AIIAs); (3) Ethics by Design; (4) Data Acquisition & Provenance; (5) **Model and System Development (v2.1)**; (6) Training & Testing; (7) Deployment & Continuous Monitoring; (8) Documentation & Central **AI System Inventory**; and (9) Incident Management, **Kill-Switch Deactivation** & Retirement.",
                "**Lightweight Triage Gate:** Require every new AI idea or software purchase to pass intake so low-risk tools move fast while high-risk tools trigger full reviews."
              ]
            },
            {
              title: "2. Updating Existing Corporate Policies (v2.1 Focus)",
              summary: "Audit and update existing policies rather than working in silos—BoK v2.1 places special focus on **Data Governance** and **IP Policies**:",
              points: [
                "**Data Governance Policies (v2.1):** Training data provenance, synthetic data checks, retention limits, and bans on confidential data in public prompts.",
                "**Intellectual Property (IP) Policies (v2.1):** Ownership of AI outputs, copyright infringement bans, and protecting trade secrets.",
                "**Privacy, InfoSec, HR & Procurement Policies:** Add ADM/notices (Privacy), prompt injection & Shadow AI defenses (InfoSec), hiring AI rules (HR), and AI vendor vetting (Procurement)."
              ]
            },
            {
              title: "3. Third-Party Risk Management (TPRM), Contracts & Two-Way AUPs (v2.1 Focus)",
              summary: "**You can outsource AI technology, NEVER accountability.** Manage both vendor risk and employee **Shadow AI** cleanly:",
              points: [
                "**Vendor Disclosures & Contracts:** Require disclosures of embedded AI, training data legality, bias/security test results, and **fourth-party sub-processors**; negotiate **no-training clauses**, IP indemnification, audit rights, and incident SLAs.",
                "**Two-Way Acceptable Use Policies (AUPs):** Manage AUPs in *both* directions—review **vendor AUPs** for business/commercial restrictions AND enforce **internal AI AUPs** banning PII/trade secrets in public chatbots, backed by safe zero-retention enterprise sandboxes so staff don't sneak onto personal phones."
              ]
            },
            {
              title: "4. Policy Exception (Waiver) Boundaries",
              summary: "Policy waivers are a common exam trap—know the hard line between internal policy and law:",
              points: [
                "**Temporary Internal Waivers Only:** Leadership may grant a *time-bound* waiver of an internal standard if compensating controls and formal sign-off are documented.",
                "**Zero Statutory Waivers:** An internal policy waiver can **NEVER** authorize violating a law (such as an EU AI Act Art. 5 prohibited practice or HIPAA BAA requirement)."
              ]
            }
          ],
          quickTable: {
            title: "AI Lifecycle Policy Map (From Idea to Retirement)",
            headers: ["Lifecycle Stage", "Primary Policy / Gate", "Core Risk Prevented"],
            rows: [
              ["1. Intake & Discovery", "AI System Inventory + Risk Triage", "Invisible Shadow AI with unknown risk"],
              ["2. Data & Build", "Updated Privacy, Data Gov & IP Policies", "Unlawful training data & copyright exposure"],
              ["3. Vendor Buying", "AI Vendor TPRM Questionnaire + Contract Terms", "Vendor retraining on your secrets / silent updates"],
              ["4. Daily Use", "Acceptable Use Policy (AUP) + Enterprise Tool", "Employees pasting customer PII into free bots"],
              ["5. Live & Sunset", "Incident Playbook + Kill Switch + Decommissioning", "Missed breach clocks & unpatched Zombie Models"]
            ]
          },
          examTips: [
            "If you are hired as the first AI Governance Lead at a company with unknown AI tools in use, your **FIRST** action is building an **AI System Inventory**—before writing risk tiers or buying tools.",
            "Blocking public chatbots alone causes employees to use personal phones; the best Shadow AI fix pairs an **AUP + training + a sanctioned zero-retention enterprise AI tool**.",
            "Remember the waiver rule: internal exceptions can be temporary for internal standards, NEVER for statutory/legal prohibitions."
          ],
          indicators: [
            "Create policies ensuring oversight across every AI lifecycle stage (intake, risk, ethics by design, data, training/testing, monitoring, documentation, incidents).",
            "Evaluate and update existing policies (data privacy, security, data governance, intellectual property) for AI.",
            "Establish third-party risk policies, vendor assessments, contract terms, and Acceptable Use Policies (AUP)."
          ],
          widgetType: "ic-lifecycle",
          scenario: {
            setup: "Marketing employees start pasting customer email lists and upcoming product-launch secrets into a free public generative AI website because your company has no AI policy yet.",
            prompt: "What is the most effective policy-and-procedure fix?",
            choices: [
              { text: "Publish a clear Generative AI Acceptable Use Policy (banning PII/confidential data in free public tools), update Privacy/IP policies, add a procurement intake gate, and provide an approved zero-retention enterprise AI tool.", ok: true, why: "Nailed it! Combining a clear AUP, updated existing policies, procurement intake, and a safe approved alternative stops Shadow AI sustainably." },
              { text: "Wait until a regulator sends a fine before writing any policies.", ok: false, why: "Reactive governance exposes customer PII and trade secrets immediately." },
              { text: "Write a brand-new AI policy that contradicts your existing Privacy and Security policies.", ok: false, why: "BoK I.C specifically calls for evaluating and harmonizing existing privacy, security, data, and IP policies for AI." }
            ]
          },
          checks: [
            { q: "When integrating AI into an organization with mature Privacy, Security, and IP policies, what is the recommended governance approach?", opts: ["Evaluate and update existing policies for AI-specific risks while adding lifecycle and Acceptable Use procedures", "Delete all existing Privacy and Security policies and start over", "Keep AI completely separate from Legal and Procurement", "Rely exclusively on informal verbal reminders"], ans: 0, exp: "BoK I.C requires evaluating and updating existing privacy, security, data governance, and IP policies so AI governance integrates seamlessly across the enterprise." },
            { q: "Which policy directly tells everyday employees which AI tools are approved and prohibits pasting customer PII or source code into free public chatbots?", opts: ["AI Acceptable Use Policy (AUP)", "Hardware Depreciation Policy", "Office Travel Policy", "Physical Badge Policy"], ans: 0, exp: "An **Acceptable Use Policy (AUP)** sets clear, enforceable day-to-day boundaries for employees using AI tools." },
            { q: "You join a firm where multiple departments have quietly adopted unknown AI tools over the past year. What is the foundational FIRST governance step?", opts: ["Conduct discovery to create a centralized AI System Inventory capturing owners, use cases, and data flows", "Delete all company databases immediately", "Issue permanent policy waivers to every department", "Wait for an external regulator to list the tools"], ans: 0, exp: "You cannot assess risk or govern systems you cannot see—building an **AI System Inventory** comes first." }
          ]
        },
        {
          id: "II.A",
          domainNum: 2,
          domainTitle: "Domain II — Laws, Standards & Frameworks",
          weight: "4–6 Qs",
          readMins: 7,
          ready: true,
          title: "II.A · Existing Data Privacy Laws & AI",
          oneLiner: "Master how GDPR, CCPA/CPRA, HIPAA, and global privacy laws ALREADY regulate AI training, prompting, profiling, and automated decisions.",
          plainIntro: "Here is one of the biggest truths on the AIGP exam: **even in places with NO AI-specific law yet, existing data privacy laws (like GDPR, CCPA/CPRA, HIPAA, and PIPEDA) ALREADY regulate AI heavily** whenever personal data is used to train, fine-tune, or run a model. Lawful basis, purpose limitation, data minimization, sensitive-data rules, DPIAs, data subject rights, and **GDPR Article 22** all apply in full.",
          analogy: "Think of existing privacy law like traffic laws that already existed before self-driving cars arrived. A self-driving car still has to stop at red lights—and an AI system still needs a valid lawful basis, privacy by design, and human-review safeguards when making life-affecting decisions.",
          concepts: [
            {
              title: "1. Core Privacy Principles, Transparency & Lawful Basis (Expanded v2.1)",
              summary: "Under GDPR (and global privacy laws), you cannot scrape or reuse personal data for AI just because you already hold it:",
              points: [
                "**Lawful Basis (GDPR Art. 6):** Every use of personal data in AI needs a legal ground—**Consent** (freely given, informed, revocable; hard at web-scraping scale), **Contract necessity**, or **Legitimate Interests** (requires a documented **3-part balancing test**: purpose, necessity, balancing against individual rights—heavily scrutinized for scraping + Art. 21 opt-out).",
                "**Special Category / Sensitive Data (GDPR Art. 9 & U.S. States):** Health, race, biometrics for unique ID, religion, politics, and sexual orientation are prohibited absent a strict exception (e.g., explicit consent). **Exam trap:** AI *inferring* sensitive traits from proxies still triggers sensitive-data rules!",
                "**Transparency (GDPR Art. 13–15):** Disclose AI usage, purpose, lawful basis, and—for automated decisions—**meaningful information about the logic involved and envisaged consequences**.",
                "**Minimization, Purpose & Storage Limitation:** Directly conflict with bulk AI data collection—you cannot repurpose customer support logs to train a commercial model without a compatible purpose or fresh lawful basis."
              ]
            },
            {
              title: "2. Controller vs. Processor, Cross-Border Transfers & Pseudonymization",
              summary: "Three operational privacy traps that appear repeatedly on the exam:",
              points: [
                "**Controller vs. Processor Trap:** The *Controller* decides purpose and means; the *Processor* follows documented instructions. **If an AI vendor trains its own public model on your company's prompts, it becomes an independent Controller** (and likely breaches your DPA!).",
                "**Cross-Border Transfers (Ch. V):** Sending regulated data to foreign AI APIs/GPUs requires an **Adequacy Decision** (e.g., EU-U.S. Data Privacy Framework), **Standard Contractual Clauses (SCCs) + Transfer Impact Assessment (TIA)**, or **Binding Corporate Rules (BCRs)**.",
                "**Pseudonymization vs. True Anonymization:** Swapping names for random IDs (`USER_491`) while keeping a lookup key is **pseudonymization—STILL personal data under GDPR**. Only irreversible **True Anonymization** exits privacy law."
              ]
            },
            {
              title: "3. Automated Decision-Making (ADM), U.S. ADMT & Right to Erasure",
              summary: "Know how individuals challenge automated decisions and request deletion from AI systems:",
              points: [
                "**GDPR Article 22 (Solely Automated Decisions):** Protects people from *solely* automated decisions (including profiling) producing **legal or similarly significant effects** (credit, hiring, firing, insurance). Exceptions (contract, law, explicit consent) STILL require the right to **obtain human intervention, express their view, and contest the decision**.",
                "**U.S. State Privacy Laws (CCPA/CPRA, CO, VA, etc.):** Grant rights to **opt out of profiling** for consequential decisions, mandate pre-deployment risk assessments for high-risk **ADMT**, and restrict sensitive data.",
                "**Right to Erasure (Art. 17) vs. Neural Weights:** Deleting one person's influence from trained weights (**machine unlearning**) is technically hard. Practical governance fixes: **RAG architectures** (delete from retrieval DB), scheduled retraining, output filtering, and pre-training anonymization."
              ]
            },
            {
              title: "4. DPIAs (Art. 35), Privacy by Design (Art. 25) & Breach Clocks",
              summary: "Three mandatory operational privacy triggers you must know cold:",
              points: [
                "**DPIA (GDPR Art. 35):** Mandatory **BEFORE processing begins** whenever new technologies (like AI), large-scale profiling, or sensitive data create a high risk to individuals' rights and freedoms.",
                "**Privacy by Design & Default (Art. 25):** Build minimization, pseudonymization, and access controls in from day one—never bolt them on after launch.",
                "**Breach & Healthcare Clocks:** **GDPR Art. 33** requires notifying the Data Protection Authority within **72 hours** of a personal data breach; U.S. **HIPAA** requires a signed **Business Associate Agreement (BAA)** BEFORE sending Protected Health Information (PHI) to an AI vendor."
              ]
            }
          ],
          quickTable: {
            title: "Quick Reference: Key Privacy Rules Applied to AI",
            headers: ["Privacy Rule / Law", "What It Means for AI", "Exam Watch-Out"],
            rows: [
              ["Pseudonymization", "Names swapped for IDs, re-linking key kept", "STILL personal data under GDPR (not exempt!)"],
              ["GDPR Art. 6(1)(f)", "Legitimate Interests for AI training", "Requires 3-part LIA + safeguards + Art. 21 opt-out"],
              ["GDPR Art. 22", "Solely automated impactful decisions", "Requires meaningful human intervention & contestability"],
              ["GDPR Art. 35 (DPIA)", "Pre-launch privacy risk assessment", "Must be done BEFORE launch; complements (doesn't replace) FRIA"],
              ["GDPR Art. 33 / HIPAA", "Breach notice / PHI sharing with vendor", "GDPR = 72 hours to DPA; HIPAA = BAA required first"]
            ]
          },
          examTips: [
            "Always distinguish **pseudonymized** (still regulated personal data) from **anonymized** (irreversible, outside GDPR).",
            "A human rubber-stamping 55 AI rejections per hour is **NOT** meaningful human oversight—regulators still treat that as a solely automated decision under **GDPR Article 22**.",
            "In US healthcare scenarios, sharing patient notes (PHI) with an external cloud AI API requires a signed **HIPAA BAA** (or valid HIPAA de-identification) BEFORE connecting."
          ],
          indicators: [
            "Apply transparency, choice, lawful basis (consent, contract, legitimate interests), and purpose limitation to AI.",
            "Apply data minimization and privacy by design across AI training and inference.",
            "Fulfill data controller duties: DPIAs, vendor DPAs, cross-border transfers, data subject rights (erasure), automated decision-making (GDPR Art. 22), and 72-hour breach notice.",
            "Apply heightened protections for sensitive / special-category data (biometrics, health, race)."
          ],
          widgetType: "iia-privacy",
          scenario: {
            setup: "A European digital bank uses a fully automated AI model to instantly reject online loan applications with NO human reviewer. An applicant writes in demanding to know why and asking a human to review their case.",
            prompt: "Which privacy-law rule directly gives this applicant the right to human intervention and to contest the decision?",
            choices: [
              { text: "GDPR Article 22 — protects individuals from solely automated decisions with legal or similarly significant effects, requiring safeguards including human intervention, expressing their view, and contesting the decision.", ok: true, why: "Exactly! Credit denials have 'legal or similarly significant effects,' so GDPR Art. 22 mandates meaningful human intervention and contestability." },
              { text: "No privacy law applies because the decision was made by software, not a human.", ok: false, why: "GDPR Article 22 was written specifically FOR automated software decisions!" },
              { text: "The bank only has to comply if it also has a physical branch in Paris.", ok: false, why: "GDPR applies whenever offering services to individuals in the EU." }
            ]
          },
          checks: [
            { q: "Your team removes customer names and emails from a training dataset, replacing them with random IDs (`USER_491`) while keeping a separate lookup table to re-identify customers. Under GDPR, is this dataset exempt as 'anonymous'?", opts: ["No — it is pseudonymized personal data and remains fully subject to GDPR", "Yes — deleting names always makes data anonymous", "Yes — lookup tables are ignored under GDPR", "Only if the AI model is open source"], ans: 0, exp: "Keeping a re-linking key makes data **pseudonymized** (still personal data under GDPR), not truly anonymous—though pseudonymization is a strong privacy-by-design safeguard." },
            { q: "When is a Data Protection Impact Assessment (DPIA) mandatory under GDPR Article 35 for an AI project?", opts: ["Prior to launching high-risk processing using new technologies (like AI) involving systematic profiling with significant effects or large-scale sensitive data", "Only after a data breach occurs", "Never—DPIAs are strictly optional", "Only for companies with over 50,000 employees"], ans: 0, exp: "GDPR Art. 35 mandates a DPIA **before** launching high-risk AI profiling or large-scale sensitive/biometric data processing." },
            { q: "Before a US hospital connects its clinical AI assistant to a third-party cloud billing API that will receive Protected Health Information (PHI), what MUST be executed first?", opts: ["A HIPAA Business Associate Agreement (BAA) with strict data-isolation/no-training clauses (unless PHI is validly de-identified first)", "An EU CE Mark registration", "A marketing press release", "Deleting all clinical audit logs"], ans: 0, exp: "Under **HIPAA**, disclosing PHI to a third-party cloud service requires a signed **BAA** (or valid de-identification) before data flows." }
          ]
        },
        {
          id: "II.B",
          domainNum: 2,
          domainTitle: "Domain II — Laws, Standards & Frameworks",
          weight: "4–6 Qs",
          readMins: 6,
          ready: true,
          title: "II.B · IP, Nondiscrimination, Consumer & Product Laws",
          oneLiner: "Understand the four non-privacy legal pillars that already bite AI: Intellectual Property, Nondiscrimination, Consumer Protection, and Product Liability.",
          plainIntro: "Privacy isn't the only existing law that governs AI. Four other everyday legal pillars apply right now: **Intellectual Property** (copyrighted training data & AI output ownership), **Nondiscrimination** (fair hiring, lending, housing, and insurance), **Consumer Protection** (truthful marketing and model deletion penalties), and **Product Liability** (defective AI-embedded products causing harm).",
          analogy: "If an AI hiring tool screens out women at twice the rate of men, an employer can't shrug and say 'the algorithm did it!' Existing civil-rights, fair-lending, consumer-protection, and product-safety laws hold the organization accountable just as if a human made the mistake.",
          concepts: [
            {
              title: "1. Intellectual Property (IP), Copyright & Trade Secrets",
              summary: "IP risk hits AI on BOTH sides—what goes *in* (training data) and what comes *out* (generated content):",
              points: [
                "**Inputs (Training Data):** Scraping copyrighted books, news, or art triggers infringement vs. **U.S. Fair Use (4 factors)** or the EU Copyright Directive's **Text & Data Mining (TDM) opt-out** (`robots.txt` / machine-readable reservations).",
                "**Outputs (Copyright & Patents):** Purely AI-generated outputs lack **human authorship** and generally **cannot be copyrighted or patented**—only meaningful human creative selection/editing qualifies.",
                "**Trade Secrets:** Require active confidentiality. Pasting proprietary code or client secrets into public consumer LLMs can **legally destroy trade secret protection**."
              ]
            },
            {
              title: "2. Anti-Discrimination & Civil Rights Laws",
              summary: "Anti-discrimination statutes apply in full to automated software used in employment, credit, and housing:",
              points: [
                "**Employment (Title VII, ADA, ADEA, EEOC):** Bans both intentional *disparate treatment* and unintentional *disparate impact*—screened via the **4/5ths (80%) rule**. **Exam trap:** Vendor hiring AI does NOT shield the employer!",
                "**Credit (ECOA / Reg B & FCRA) & Housing (Fair Housing Act):** Under **ECOA**, lenders MUST provide **specific, accurate principal reasons** for credit denial—a 'black box' is never a legal excuse."
              ]
            },
            {
              title: "3. Consumer Protection (FTC Act Section 5)",
              summary: "Regulators like the U.S. Federal Trade Commission police **unfair or deceptive** AI practices aggressively:",
              points: [
                "**AI Washing & Dark Patterns:** Exaggerating basic rules as 'cutting-edge AI', making unsubstantiated accuracy claims, hidden fees, deepfake fraud, and manipulative dark patterns violate FTC Act Section 5.",
                "**Algorithmic Disgorgement (Model Deletion):** The FTC can force deletion of the **entire trained AI model** built from unlawfully collected or deceptively repurposed user data."
              ]
            },
            {
              title: "4. Product Liability, Torts & Sector-Specific Laws",
              summary: "Physical/financial harm and heavily regulated industries add strict specialized rules:",
              points: [
                "**Product Liability & Torts:** Negligence and strict product liability (design/manufacturing defect, failure to warn). The revised **EU Product Liability Directive** explicitly covers software/AI as 'products', eases claimant proof burdens, and covers post-release updates.",
                "**Sector-Specific Laws:** **Healthcare:** HIPAA (requires a **BAA** before sending PHI to an AI vendor — a standard SaaS contract is NOT enough!) & FDA clearance for **Software as a Medical Device (SaMD)**. **Finance:** **Fed SR 11-7** / OCC Model Risk Management (independent validation). **Antitrust:** Bans algorithmic price-fixing."
              ]
            }
          ],
          quickTable: {
            title: "Quick Reference: Existing Non-Privacy Laws & Exam Traps",
            headers: ["Legal Pillar", "Core Laws & Regulators", "High-Yield AIGP Exam Trap"],
            rows: [
              ["Intellectual Property", "U.S. Fair Use (4 factors), EU TDM opt-out, Trade Secrets", "Pure AI outputs lack human authorship; pasting secrets in public LLMs destroys trade-secret status"],
              ["Civil Rights", "Title VII/ADA/ADEA/EEOC (4/5ths rule), ECOA, Fair Housing", "Vendor hiring AI doesn't shield employer; ECOA rejects 'black box' credit denial excuses"],
              ["Consumer Protection", "FTC Act Section 5 (AI washing, dark patterns)", "FTC Algorithmic Disgorgement forces deletion of the entire trained model"],
              ["Product Liability", "Strict liability, Revised EU Product Liability Directive", "Covers standalone AI/software AND post-release updates that add safety flaws"],
              ["Sector-Specific", "HIPAA (BAA), FDA SaMD, Fed SR 11-7 / OCC, Antitrust", "Standard SaaS contract is NOT enough for PHI—you MUST have a HIPAA BAA"]
            ]
          },
          examTips: [
            "Know **Algorithmic Disgorgement** cold: it is the FTC's power to force a company to destroy an AI model trained on unlawfully gathered or deceptively repurposed data.",
            "Remember the **80% Four-Fifths math**: divide the lower group's selection rate by the higher group's rate (e.g., 44% ÷ 62% = 71% -> below 80% -> adverse impact!).",
            "Under **ECOA**, black-box AI complexity NEVER excuses generic credit denial notices—lenders must provide specific principal reasons."
          ],
          indicators: [
            "Intellectual Property (IP): copyright limits on training data (US fair use vs. EU TDM opt-outs) and human authorship rules for AI outputs.",
            "Nondiscrimination: employment (EEOC/Title VII, 80% rule), credit/lending (ECOA specific adverse-action reasons), housing, and insurance.",
            "Consumer Protection: FTC Act Section 5 banning unfair/deceptive acts ('AI washing') and enforcing algorithmic disgorgement.",
            "Product Liability: strict/fault liability for design or manufacturing defects in AI-powered products (e.g., EU Product Liability Directive)."
          ],
          widgetType: "iib-existing-laws",
          scenario: {
            setup: "A US lender's complex AI underwriting model rejects a mortgage applicant and emails: 'Application Denied — Reason: Proprietary AI Score Below Threshold.'",
            prompt: "Why does this notice violate US Fair Lending law (ECOA / Regulation B)?",
            choices: [
              { text: "ECOA requires lenders to give SPECIFIC, accurate principal reasons for an adverse credit decision—'black-box AI complexity' is never a legal excuse for vague denial notices.", ok: true, why: "Spot on! CFPB guidance makes clear that complex AI models still must provide specific, accurate principal adverse-action reasons." },
              { text: "ECOA bans all banks from using computers to evaluate loans.", ok: false, why: "AI underwriting is legal if fair, validated, and able to provide specific adverse-action reasons." },
              { text: "ECOA only applies to European banks.", ok: false, why: "ECOA (Equal Credit Opportunity Act) is a US federal fair-lending statute." }
            ]
          },
          checks: [
            { q: "A company exaggerates its basic spreadsheet tool as 'cutting-edge autonomous AI' in ads, AND trains another model on user photos collected under a broken privacy promise. Which US regulator enforces against 'AI washing' and can order 'algorithmic disgorgement' (model deletion)?", opts: ["Federal Trade Commission (FTC) under FTC Act Section 5", "Federal Aviation Administration (FAA)", "US Patent Office", "Local Zoning Board"], ans: 0, exp: "The **FTC** polices deceptive AI marketing ('AI washing') and unfair data practices under Section 5, including ordering companies to delete illegally trained models (algorithmic disgorgement)." },
            { q: "Under US EEOC / Title VII enforcement, if an employer's third-party vendor AI hiring tool passes 60% of male applicants but only 36% of female applicants (a 60% ratio, below the 80% four-fifths rule), who can be held legally liable?", opts: ["The Employer remains legally liable under Title VII—you cannot outsource nondiscrimination liability to a software vendor", "Only the software vendor, never the employer", "Nobody, because 60% is above 50%", "Title VII does not cover AI software"], ans: 0, exp: "Under EEOC guidance, employers remain directly responsible under Title VII for discriminatory outcomes caused by third-party AI hiring tools." },
            { q: "An illustrator types a one-sentence prompt into an image generator and tries to register the raw, unedited AI image for US copyright protection. What is the general US Copyright Office rule?", opts: ["Purely AI-generated material without sufficient human creative authorship is not eligible for copyright protection", "All raw AI outputs automatically receive 100-year patent protection", "Only open-source AI models can receive copyright", "Copyright belongs automatically to the GPU manufacturer"], ans: 0, exp: "Copyright protection requires **human authorship**; purely machine-generated outputs without meaningful human creative contribution generally cannot be copyrighted." }
          ]
        },
        {
          id: "II.C",
          domainNum: 2,
          domainTitle: "Domain II — Laws, Standards & Frameworks",
          weight: "6–8 Qs",
          readMins: 8,
          ready: true,
          title: "II.C · AI-Specific Laws (EU AI Act, Korea & US States)",
          oneLiner: "Master the EU AI Act's 4 risk tiers, GPAI rules, Article 25 role shifts, penalty ceilings, plus the Colorado AI Act, NYC Local Law 144, and South Korea's AI Basic Act.",
          plainIntro: "AI-specific laws take a **risk-based approach**—meaning an email spam filter isn't regulated like a medical or hiring AI. The global benchmark is the **EU AI Act**, which classifies AI into 4 risk tiers, sets separate rules for **General-Purpose AI (GPAI)**, defines strict value-chain roles, and carries hefty fines. Alongside it sit **US State AI Laws** (Colorado AI Act, NYC Local Law 144) and **South Korea's AI Basic Act**.",
          analogy: "Think of the EU AI Act like vehicle regulation: unsafe banned contraptions aren't allowed on the road (Prohibited), commercial airplanes need inspections, logs, and certified pilots (High-Risk), bicycles just need a light so people see you (Limited Risk), and walking shoes need no license at all (Minimal Risk).",
          concepts: [
            {
              title: "1. The EU AI Act's 4 Risk Tiers & Extraterritorial Scope",
              summary: "Applies to providers placing AI on the EU market, EU deployers, and **non-EU providers/deployers if the AI output is used in the EU** (excludes military/national security, pure scientific R&D, and personal non-professional use):",
              points: [
                "**Unacceptable Risk (Prohibited — Art. 5):** Strictly banned—subliminal/deceptive manipulation causing harm; exploiting vulnerabilities; **social scoring**; predictive policing solely via profiling; untargeted facial scraping; **workplace/school emotion recognition** (except medical/safety); biometric categorization of sensitive traits; real-time public biometric ID (narrow law-enforcement exceptions); plus **Dec 2026 Digital Omnibus additions: non-consensual intimate deepfakes & CSAM**.",
                "**High-Risk (Art. 6, Annex I & Annex III):** Annex I safety components (medical devices, aviation, vehicles, toys, machinery) AND Annex III (8 areas: biometrics, critical infrastructure, education, **employment**, **credit & life/health insurance**, public benefits, law enforcement, migration, justice/elections).",
                "**Limited Risk (Transparency — Art. 50):** Chatbots (disclose AI interaction), generative AI synthetic audio/image/video/text (**machine-readable watermarking/marking**), and labeled deepfakes.",
                "**Minimal Risk:** Spam filters, inventory forecasting, AI video games—voluntary codes of conduct only. *(Note: **Article 4 AI Literacy** applies broadly across providers & deployers!)*"
              ]
            },
            {
              title: "2. GPAI, Article 25 Flip, Penalties (SME Trap!) & Digital Omnibus Timeline",
              summary: "Memorize every EU AI Act threshold, clock, and exam trap cold:",
              points: [
                "**GPAI & Systemic Risk:** All GPAI providers (Art. 53) must keep tech docs, supply downstream info, respect EU copyright TDM opt-outs, and publish a training-data summary. **GPAI with Systemic Risk (> 10^25 FLOPs)** adds mandatory red-teaming, systemic-risk mitigation, serious-incident reporting to the EU AI Office, and cybersecurity.",
                "**Value-Chain Flip Rule (Art. 25):** A deployer, importer, or distributor **legally becomes a Provider** if they: (1) put their own name/trademark on a high-risk AI, (2) make a **substantial modification**, or (3) change a non-high-risk system's purpose into a high-risk use.",
                "**Penalties & SME Trap (Art. 99 & 101):** **EUR 35M or 7%** (Prohibited) · **EUR 15M or 3%** (High-Risk, GPAI, transparency) · **EUR 7.5M or 1%** (misleading authorities). **EXAM TRAP:** Large enterprises pay whichever is *higher*; **SMEs/startups (and small mid-caps under the Omnibus) pay whichever is LOWER**!",
                "**Updated Timeline (Including Digital Omnibus — Reg. (EU) 2026/1744):** **Feb 2, 2025** prohibitions & AI literacy -> **Aug 2, 2025** GPAI & EU AI Office -> **Aug 2, 2026** Art. 50 transparency & enforcement -> **Dec 2, 2026** new Art. 5 deepfake/CSAM bans -> **Aug 2, 2027** sandboxes & legacy GPAI -> **Dec 2, 2027** Annex III high-risk -> **Aug 2, 2028** Annex I regulated-product high-risk -> **Aug 2, 2030** public-authority legacy systems. *(Omnibus **Art. 4a** also permits tightly safeguarded sensitive-data processing solely to detect/correct bias.)*"
              ]
            },
            {
              title: "3. South Korea's AI Basic Act (Effective Jan 2026 — NEW v2.1)",
              summary: "BoK v2.1 broadened Domain II.C beyond Europe to South Korea's landmark risk-based statute:",
              points: [
                "**Dual Mission & Regulator:** Balances industry promotion with risk-based oversight under the **Ministry of Science and ICT (MSIT)**.",
                "**Transparency, High-Impact & High-Performance AI:** Mandates advance notice & synthetic labeling for GenAI and High-Impact AI (healthcare, energy, transport, hiring, biometrics); requires human oversight and outcome explanations; regulates **High-Performance AI at >= 10^26 FLOPs** *(10x higher threshold than EU's 10^25 FLOPs!)*.",
                "**Extraterritorial Local Agent & Fines:** Foreign operators must appoint a Korean local agent if exceeding **1 trillion KRW** total revenue, **10 billion KRW** Korean AI revenue, or **1 million daily Korean users**. Administrative fines up to **30 million KRW (~$21,000)**."
              ]
            },
            {
              title: "4. U.S. Federal, U.S. State & Global AI Laws (NEW v2.1)",
              summary: "Know every major U.S. state statute and global regulatory model tested in BoK v2.1:",
              points: [
                "**Colorado AI Act (SB 24-205 & SB 26-189):** First broad U.S. state consequential-decision law (employment, credit, housing, insurance, healthcare, education, legal). Sets 'reasonable care' duties, impact assessments, consumer notice/appeal & 90-day AG reporting; **SB 26-189 (effective Jan 1, 2027)** updated fault allocation under anti-discrimination law. Enforced exclusively by the **Attorney General (no private right of action)**.",
                "**NYC Local Law 144:** Regulates Automated Employment Decision Tools (AEDTs)—mandates an **annual independent bias audit** (public sex/race/ethnicity impact ratios) and **10-business-day advance candidate notice** with an alternative option.",
                "**Utah, California, Illinois & Texas:** **Utah AI Policy Act** (GenAI disclosures; *cannot blame AI to dodge liability*; Learning Lab sandbox) · **California** (GenAI watermarking **SB 942**, training-data summaries **AB 2013**, frontier safety **SB 53**, CCPA ADMT) · **Illinois** (**BIPA** biometric consent + private right of action & AI Video Interview Act) · **Texas (TRAIGA)** (targeted bans + sandbox).",
                "**U.S. Federal & Global Models:** **U.S. Federal** (sectoral enforcement: FTC, EEOC, CFPB, FDA, DOJ + OMB + voluntary NIST) · **China** (binding vertical rules + mandatory **CAC** algorithm registry) · **UK** (pro-innovation sectoral regulators: ICO, FCA, CMA) · **Singapore** (Voluntary Model Framework + **AI Verify** toolkit)."
              ]
            }
          ],
          quickTable: {
            title: "Global AI Laws Quick-Compare (EU, South Korea, U.S. States & Global)",
            headers: ["Jurisdiction / Law", "Key Threshold / Trigger", "Core Obligations & Exam Trap"],
            rows: [
              ["EU AI Act (Art. 5/6/50/53)", "GPAI Systemic > 10^25 FLOPs; Art. 25 role flip", "Fines: EUR 35M/7%, 15M/3%, 7.5M/1% — SMEs/startups pay LOWER cap!"],
              ["South Korea AI Basic Act", "MSIT; High-Performance >= 10^26 FLOPs", "Local agent if >1T KRW total / 10B KRW KR AI rev / 1M daily KR users; fines <= 30M KRW"],
              ["Colorado AI Act (SB 24-205/26-189)", "Consequential decisions (jobs, credit, health)", "Reasonable care, impact assessment, appeal, 90d AG notice — NO private right of action"],
              ["NYC Local Law 144", "Automated Employment Decision Tools (AEDTs)", "Annual independent bias audit (public ratios) + 10-business-day notice"],
              ["UT / CA / IL / TX", "UT AI Policy; CA SB 942/AB 2013/SB 53; IL BIPA; TX TRAIGA", "UT: can't blame AI; IL BIPA: private right of action; CA: watermarks & training summaries"],
              ["China / UK / Singapore", "Global regulatory models", "China: binding + CAC registry; UK: sectoral; Singapore: voluntary + AI Verify"]
            ]
          },
          examTips: [
            "**Remember the EU SME Fine Trap:** Large enterprises pay whichever cap is *higher*; **SMEs/startups pay whichever is LOWER**!",
            "**Compare Compute Thresholds:** EU AI Act GPAI Systemic Risk = **> 10^25 FLOPs**; South Korea High-Performance AI = **>= 10^26 FLOPs** (10x higher!).",
            "**Spot the EU Value-Chain Flip (Art. 25):** Rebranding a vendor's high-risk AI, substantially modifying it, or repurposing a non-high-risk tool into a high-risk use makes the Deployer a **Provider**."
          ],
          indicators: [
            "Classify AI into the 4 Risk Tiers (Unacceptable/Prohibited, High-Risk, Limited, Minimal).",
            "Know High-Risk duties: risk management, data governance, technical docs, conformity assessment, FRIA, logging, human oversight, QMS.",
            "Know distinct General-Purpose AI (GPAI) obligations (copyright/training summary + Systemic Risk >10^25 FLOPs).",
            "Understand enforcement, penalties (EUR 35M/7%, 15M/3%, 7.5M/1%), and value-chain roles (Provider, Deployer, Importer, Distributor)."
          ],
          widgetType: "iic-eu-sorter",
          scenario: {
            setup: "An EU company buys a High-Risk AI recruiting tool from a US vendor, removes the vendor's logo, rebrands it under its own corporate trademark, and repurposes it to score employees for layoffs.",
            prompt: "What happens to the EU company's legal role under the EU AI Act?",
            choices: [
              { text: "Under Article 25, placing your own trademark on a High-Risk AI system or changing its intended purpose legally turns you from a Deployer into a **Provider** (requiring full conformity assessment, CE mark, and technical docs).", ok: true, why: "Huge AIGP exam favorite! Rebranding or substantially modifying a High-Risk AI transfers full Provider duties onto you." },
              { text: "Nothing changes—you stay a Deployer because you didn't write the original code.", ok: false, why: "Article 25 explicitly converts rebranding or repurposing deployers into legal Providers." },
              { text: "It becomes Minimal Risk because layoffs are internal.", ok: false, why: "Employment recruitment, promotion, and termination are explicitly Annex III High-Risk." }
            ]
          },
          checks: [
            { q: "Under the EU AI Act, which fine tier applies to deploying a Prohibited (Unacceptable Risk) practice such as workplace emotion recognition or social scoring?", opts: ["Up to EUR 35 million or 7% of global annual turnover (whichever is higher)", "Up to EUR 15 million or 3%", "Up to EUR 7.5 million or 1%", "No financial fines—only warning letters"], ans: 0, exp: "EU AI Act Article 99 sets three fine tiers: **EUR 35M / 7%** (Prohibited Art. 5), **EUR 15M / 3%** (High-Risk & GPAI), and **EUR 7.5M / 1%** (incorrect info to regulators)." },
            { q: "What core legal duty does the Colorado AI Act place on developers and deployers of High-Risk AI making consequential decisions (housing, lending, jobs, healthcare)?", opts: ["A duty of reasonable care to protect consumers from algorithmic discrimination (backed by impact assessments, notices, appeal rights, and AG reporting)", "A total ban on all AI in Colorado", "Mandatory CE marking in Brussels", "Zero requirements for private companies"], ans: 0, exp: "The **Colorado AI Act** centers on a duty of reasonable care against algorithmic discrimination in consequential decisions, with a rebuttable presumption for frameworks like NIST AI RMF." },
            { q: "Which TWO obligations under EU AI Act Article 53 STILL apply even to a free, open-source, non-systemic GPAI model?", opts: ["Maintaining an EU copyright/TDM opt-out compliance policy and publishing a sufficiently detailed summary of training data", "Passing a Notified Body audit and affixing a CE mark", "Submitting quarterly systemic-risk red-team tests to the EU AI Office", "None—open-source GPAI is 100% exempt"], ans: 0, exp: "Article 53(2) preserves copyright/TDM compliance and the public training-data summary even for free, open-source GPAI models." }
          ]
        },
        {
          id: "II.D",
          domainNum: 2,
          domainTitle: "Domain II — Laws, Standards & Frameworks",
          weight: "3–5 Qs",
          readMins: 5,
          ready: true,
          title: "II.D · Industry Standards & Frameworks (OECD, NIST, ISO)",
          oneLiner: "Distinguish the global ethical baseline (OECD), the voluntary risk playbook (NIST AI RMF), and the BoK v2.1 ISO trio (22989, 42001, 42005).",
          plainIntro: "Laws tell you *what* legal bar you must meet; **standards and frameworks** give you the practical blueprint for *how* to run an AI governance program across borders. On the AIGP exam, BoK v2.1 focuses on three pillars: **OECD AI Principles**, **NIST AI RMF 1.0 & Playbook**, and the **three core ISO AI standards**: **ISO/IEC 22989**, **ISO/IEC 42001**, and **ISO/IEC 42005**.",
          analogy: "Think of **OECD** as the shared ethical North Star, **NIST AI RMF** as the step-by-step tactical playbook for managing AI risk every day, and **ISO/IEC 42001** as the official Gold-Seal certificate an independent auditor can stamp on your company.",
          concepts: [
            {
              title: "1. OECD AI Principles (The Global Baseline)",
              summary: "Adopted by dozens of countries and used as the foundation for the EU AI Act's own definition of an AI system.",
              points: [
                "**5 Value-Based Principles:** (1) Inclusive growth, sustainable development & well-being; (2) Human-centered values & fairness; (3) Transparency & explainability; (4) Robustness, security & safety; (5) Accountability.",
                "**OECD AI Definition:** Emphasizes a machine-based system that, for explicit or implicit objectives, infers from inputs how to generate outputs (predictions, content, recommendations, decisions) with varying levels of autonomy and adaptiveness."
              ]
            },
            {
              title: "2. NIST AI Risk Management Framework (AI RMF 1.0 & GenAI Profile AI 600-1)",
              summary: "Voluntary, lifecycle framework built on **7 Trustworthy AI Characteristics** (*Valid & Reliable* [foundational], *Safe*, *Secure & Resilient*, *Accountable & Transparent*, *Explainable & Interpretable*, *Privacy-Enhanced*, and *Fair with Harmful Bias Managed*) and **4 Core Functions**:",
              points: [
                "**GOVERN (Cross-Cutting):** Culture, leadership accountability, policies, risk appetite, workforce diversity, and third-party oversight—always active across the other three functions.",
                "**MAP (Context):** Intended purpose, deployment context, affected stakeholders, legal requirements, and foreseeable impacts *before* building or buying.",
                "**MEASURE (Evaluate):** Quantitative/qualitative testing, metrics, red-teaming, and independent tracking of trustworthiness risks.",
                "**MANAGE (Act):** Risk prioritization, mitigation allocation, response/recovery plans, post-deployment monitoring, and deactivation when risks exceed tolerance.",
                "**Key Fact:** Voluntary and **NOT certifiable** (note: BoK v2.1 removed NIST ARIA and kept AI RMF 1.0 + GenAI Profile **AI 600-1**)."
              ]
            },
            {
              title: "3. Complete ISO/IEC AI Standards Family (Memorize Every Number!)",
              summary: "Don't mix these up—knowing exact ISO numbers is guaranteed exam points:",
              points: [
                "**ISO/IEC 42001 — AI Management System (AIMS):** **YES — Certifiable!** Organization-wide AI governance program using PDCA (harmonized with ISO 27001). **Exam trap:** ISO 42001 certification does *NOT* automatically prove EU AI Act legal conformity.",
                "**ISO/IEC 42005 (NEW v2.1) — AI System Impact Assessment (AIIA):** Guidance for assessing outward human/societal impacts of a *specific* AI system (supports 42001 Clause 6.1.4).",
                "**ISO/IEC 23894 — AI Risk Management:** Adapts ISO 31000 to **internal AI risk management methodology** across the lifecycle.",
                "**ISO/IEC 22989 — AI Concepts & Terminology:** Shared vocabulary and lifecycle definitions across the ISO AI family.",
                "**ISO/IEC 23053 & ISO/IEC 42006:** **23053** = framework for AI systems using Machine Learning; **42006** = audit/certification body requirements for certifying ISO 42001."
              ]
            },
            {
              title: "4. Global Treaties, Principles & Technical Security Tools",
              summary: "Recognize the major international treaties and AI security frameworks tested in Domain II.D:",
              points: [
                "**Treaties & Global Ethics:** **UNESCO Ethics Recommendation** (first global ethical standard — 193 states; human rights & sustainability); **Council of Europe Framework Convention on AI** (first **legally binding international AI treaty** protecting human rights & democracy); **G7 Hiroshima AI Process** (code of conduct for advanced/foundation models).",
                "**Security & Documentation Tools:** **MITRE ATLAS** (adversarial AI/ML threat matrix); **OWASP Top 10 for LLM Applications** (Prompt Injection, Sensitive Info Disclosure, Supply Chain, Data/Model Poisoning, Improper Output Handling, **Excessive Agency**); Model Cards, System Cards, and Datasheets for Datasets."
              ]
            }
          ],
          quickTable: {
            title: "Side-by-Side: Complete ISO/IEC AI Family & Global Frameworks",
            headers: ["Standard / Framework", "Exact Purpose", "Certifiable? / Exam Trap"],
            rows: [
              ["ISO/IEC 42001", "Org-wide AI Management System (AIMS, PDCA)", "YES — Certifiable! (Does NOT auto-prove EU AI Act conformity)"],
              ["ISO/IEC 42005 (v2.1)", "AI System Impact Assessment (AIIA)", "No — pick for outward human/societal impact assessments"],
              ["ISO/IEC 23894", "AI Risk Management (adapts ISO 31000)", "No — pick for internal AI risk management methodology"],
              ["ISO/IEC 22989", "AI Concepts & Terminology", "No — pick for shared standardized AI definitions"],
              ["ISO/IEC 23053 / 42006", "23053 = ML framework · 42006 = audit certifiers", "Supporting standards (23053 = ML; 42006 = certifiers)"],
              ["NIST AI RMF / OECD / CoE", "NIST (4 functions + 7 traits); OECD; CoE Treaty", "CoE Framework Convention = first legally binding int'l AI treaty"]
            ]
          },
          examTips: [
            "**Do Not Confuse ISO 42001, 42005 & 23894:** **42001** = certifiable org management system; **42005** = specific system human/societal impact assessment; **23894** = internal AI risk management.",
            "**Council of Europe Framework Convention on AI** is the **first legally binding international AI treaty** (whereas OECD & UNESCO are non-binding principles/recommendations).",
            "**OWASP Top 10 for LLM Applications** highlights **Excessive Agency**—directly linking to Agentic AI governance in Domain IV."
          ],
          indicators: [
            "Understand OECD AI Principles, framework, and recommended practices for trustworthy AI.",
            "Apply the NIST AI Risk Management Framework (AI RMF 1.0) & Playbook: GOVERN, MAP, MEASURE, MANAGE.",
            "Distinguish the 3 core ISO AI standards listed in BoK v2.1: ISO/IEC 22989, ISO/IEC 42001, and ISO/IEC 42005."
          ],
          widgetType: "iid-standards",
          scenario: {
            setup: "Your enterprise customer in Europe demands an **independent third-party certificate** proving your company operates a formal AI Management System (similar to your ISO 27001 security certificate).",
            prompt: "Which standard should you pursue for formal third-party certification?",
            choices: [
              { text: "ISO/IEC 42001 (Artificial Intelligence Management System — AIMS), built on the PDCA cycle and harmonized with ISO 27001.", ok: true, why: "Correct! ISO/IEC 42001 is the world's first certifiable international AIMS standard, whereas NIST AI RMF and OECD are voluntary frameworks." },
              { text: "NIST AI RMF 1.0, because NIST issues official ISO certificates.", ok: false, why: "NIST AI RMF is a voluntary risk management framework—it is NOT a third-party certifiable standard." },
              { text: "ISO/IEC 22989, because it is the certification audit standard.", ok: false, why: "ISO/IEC 22989 defines AI concepts and terminology; ISO/IEC 42001 is the certifiable AIMS standard." }
            ]
          },
          checks: [
            { q: "In the NIST AI Risk Management Framework (AI RMF 1.0), which core function is cross-cutting—establishing culture, roles, policies, and third-party oversight across all other functions?", opts: ["GOVERN", "MAP", "MEASURE", "MANAGE"], ans: 0, exp: "**GOVERN** is cross-cutting and wraps around MAP (context), MEASURE (testing), and MANAGE (treatment & monitoring)." },
            { q: "Which ISO/IEC standard specifically provides guidance on conducting an **AI System Impact Assessment**?", opts: ["ISO/IEC 42005", "ISO/IEC 22989", "ISO/IEC 42001", "ISO 9001"], ans: 0, exp: "Know the BoK v2.1 trio cold: **22989** = Concepts & Terminology, **42001** = Certifiable AIMS, **42005** = AI System Impact Assessment." },
            { q: "A global company already certified to ISO/IEC 27001 (Information Security) wants to add an auditable, certifiable AI Management System using the same Annex SL structure. Which pairing is best?", opts: ["Certify to ISO/IEC 42001 while using NIST AI RMF 1.0 & ISO/IEC 42005 for operational risk and impact workflows", "Replace ISO/IEC 27001 with OECD Principles", "Pursue third-party certification to NIST AI RMF 1.0", "Certify to ISO/IEC 22989 for audit compliance"], ans: 0, exp: "**ISO/IEC 42001** shares Annex SL with ISO 27001 and is the certifiable AIMS standard; NIST AI RMF and ISO 42005 complement it operationally." }
          ]
        }
      ];
