      const COMPETENCIES_D3_D4 = [
        {
          id: "III.A",
          domainNum: 3,
          domainTitle: "Domain III — Governing AI Development",
          weight: "6–8 Qs",
          readMins: 6,
          ready: true,
          title: "III.A · Designing & Building the AI System",
          oneLiner: "Embed governance before coding starts: scope necessity, run early impact assessments, engage external stakeholders, pick interpretable architectures, and rank harms.",
          plainIntro: "Smart AI governance starts **before** anyone writes code or rents GPUs. In the design phase, you clarify the business problem, ask whether AI is even necessary, run an early **Impact Assessment**, map everyone affected (not just internal teams), choose an interpretable or well-governed architecture, and score harms on a **Probability × Severity Matrix** so major risks are designed out early.",
          analogy: "Think of designing a bridge: fixing a structural flaw on a blueprint costs almost nothing; fixing it after cars are already driving across it is a disaster. Designing ethics, human oversight, and safety thresholds into the AI blueprint works the exact same way.",
          concepts: [
            {
              title: "1. Business Context, Proportionality & Scoping",
              summary: "Don't build AI just because it's trendy. Governance starts by defining the exact box the system will live inside.",
              points: [
                "**Intended Purpose & Out-of-Scope Uses:** Document exactly *what* problem the AI solves, *who* will use it, and *where* it must NOT be used (e.g., an internal support draft assistant must not auto-send legal advice).",
                "**Proportionality Check ('Do We Need AI?'):** If a simple transparent rule or checklist solves the problem safely and cheaply, don't introduce black-box AI risk."
              ]
            },
            {
              title: "2. Early Impact Assessments & External Stakeholder Engagement",
              summary: "An Impact Assessment done two days before launch is just paperwork; done during design, it actually shapes safer software.",
              points: [
                "**Early AI Impact Assessment (AIIA):** Evaluates potential harms to rights, safety, fairness, and privacy *while architecture choices can still be changed*.",
                "**Map External Stakeholders:** Don't ask only internal engineers and product managers! Engage affected groups—patients, job applicants, clinicians, disability advocates, or community reps—to catch real-world blind spots and foreseeable misuse."
              ]
            },
            {
              title: "3. Ethics-by-Design & Architecture Trade-Offs",
              summary: "Raw accuracy is NEVER the only engineering metric that matters.",
              points: [
                "**Glass-Box vs. Black-Box Trade-Off:** In regulated fields like credit underwriting (ECOA) or healthcare, a transparent, intrinsically interpretable model (like logistic regression or a shallow decision tree) at 88% accuracy is often **far stronger** than an opaque deep neural network at 89% accuracy.",
                "**Upfront Acceptance Thresholds:** Define minimum pass/fail bars for accuracy, subgroup fairness, robustness, and human-oversight UX *before* training begins—so teams don't move the goalposts later."
              ]
            },
            {
              title: "4. Probability × Severity Harms Matrix & Risk Mitigation Hierarchy",
              summary: "Rank harms systematically and apply the strongest controls first:",
              points: [
                "**Probability × Severity Matrix:** Plot each potential harm by how *likely* it is and how *severe* the injury would be. High-severity harms (like wrong medical dosages) demand top priority even at medium probability.",
                "**Risk Mitigation Hierarchy (Strongest -> Weakest):** (1) **Eliminate** the risky feature/use case -> (2) **Design Out / Substitute** safer architecture or data -> (3) **Technical Guardrails** (filters, grounding, HITL gates) -> (4) **Warn & Train** users. Never rely on a weak warning label alone for a critical-severity risk!",
                "**Benchmarking, Pilots & Design Documentation:** Run controlled pre-deployment pilots and document every design trade-off for future audits."
              ]
            }
          ],
          quickTable: {
            title: "Risk Mitigation Hierarchy (Strongest to Weakest)",
            headers: ["Priority", "Control Layer", "Plain-English Example"],
            rows: [
              ["1 (Strongest)", "Eliminate", "Cancel workplace emotion-tracking feature completely"],
              ["2", "Design Out / Substitute", "Use an interpretable glass-box model + RAG grounding instead of an ungrounded black box"],
              ["3", "Technical Guardrails", "Enforce deterministic dosage calculators, output filters, and mandatory HITL sign-off"],
              ["4 (Weakest)", "Warnings & Training", "Display 'AI can make mistakes—please verify' disclaimer banner"]
            ]
          },
          examTips: [
            "When comparing an 88% interpretable model vs. an 89% opaque neural network in regulated lending or HR, governance favors the **interpretable glass-box model** unless clear explainability controls bridge the gap.",
            "Always involve **external affected stakeholders** during design—internal engineers routinely miss cultural and real-world misuse blind spots.",
            "A disclaimer banner ('AI may hallucinate') is the **weakest** layer of the Risk Mitigation Hierarchy—never sufficient alone for high-severity safety risks."
          ],
          indicators: [
            "Define the business context, purpose, and intended use case of the AI system.",
            "Perform or review an early Impact Assessment on the AI system.",
            "Apply policies and ethics-by-design to architecture/model selection, human oversight, metric thresholds, and stakeholder engagement.",
            "Identify and manage design risks using a Probability/Severity Harms Matrix, Risk Mitigation Hierarchy, benchmarking, and pre-deployment pilots.",
            "Document the design and build process to establish compliance and manage risk."
          ],
          widgetType: "iiia-matrix",
          scenario: {
            setup: "A bank's data science team compares two credit-underwriting designs: an interpretable Decision Tree / Logistic Regression (88% accuracy) vs. an opaque Deep Neural Network (89% accuracy).",
            prompt: "Under US Fair Lending (ECOA) and EU transparency rules, which design choice is stronger from an AI governance standpoint?",
            choices: [
              { text: "Choose the 88%-accurate interpretable ('glass-box') model—a tiny 1% accuracy gain rarely justifies giving up clear, faithful explanations for individual credit denials.", ok: true, why: "Exactly! BoK III.A emphasizes selecting model architecture and thresholds that fit legal explainability and risk tolerance, not blindly chasing raw accuracy." },
              { text: "Always pick the most complex black-box neural network no matter how small the accuracy gain.", ok: false, why: "Opaque models create severe explainability and auditability headaches in regulated lending." },
              { text: "Skip the impact assessment until after the model is live in production.", ok: false, why: "Impact assessments must shape design choices BEFORE building and launching." }
            ]
          },
          checks: [
            { q: "Which structured tool helps an AI design team rank potential harms so the highest-likelihood, highest-impact risks are mitigated first?", opts: ["Probability / Severity Harms Matrix (paired with a Risk Mitigation Hierarchy)", "Randomly picking one risk per quarter", "Only measuring GPU electricity speed", "Ignoring external stakeholders"], ans: 0, exp: "BoK III.A specifically highlights using a **Probability/Severity Harms Matrix** and **Risk Mitigation Hierarchy** (eliminate -> design out -> guardrail -> warn) during design." },
            { q: "Why should an AI design team engage **external affected stakeholders** (such as patients, applicants, or community representatives) during the design phase?", opts: ["To surface real-world harms, cultural blind spots, and foreseeable misuse that internal engineers alone often miss", "Because internal engineers are not allowed to talk to product managers", "To let external users write the production Python code", "It is only required for video games"], ans: 0, exp: "Stakeholder mapping and engagement uncover socio-technical harms and edge cases before costly architecture decisions are locked in." },
            { q: "According to the Risk Mitigation Hierarchy, why is adding a small 'AI outputs may be inaccurate' banner insufficient for a clinical dosage-recommendation tool?", opts: ["Warnings are the weakest mitigation layer; critical safety risks must first be eliminated, designed out, or blocked by hard technical/HITL guardrails", "Warning banners are illegal under EU law", "Doctors cannot read text banners", "Warnings automatically double model latency"], ans: 0, exp: "The Risk Mitigation Hierarchy prioritizes eliminating or designing out critical harms rather than relying on user disclaimers alone." }
          ]
        },
        {
          id: "III.B",
          domainNum: 3,
          domainTitle: "Domain III — Governing AI Development",
          weight: "6–8 Qs",
          readMins: 8,
          ready: true,
          title: "III.B · Data Governance, Training & Testing",
          oneLiner: "Verify lawful data rights and provenance, prevent data leakage and overfitting, catch proxy bias, and use the right metrics, PETs, and explanations.",
          plainIntro: "An AI model is only as trustworthy as the data it learns from. In **III.B**, you verify **lawful rights** to use training data (privacy + copyright), document **Data Lineage & Provenance**, keep Training / Validation / Holdout Test splits strictly separate (no data leakage!), test across demographic subgroups for **proxy bias**, and pick the right metrics, Privacy-Enhancing Technologies (PETs), and explainability tools.",
          analogy: "Think of training a chef: if you only hand them expired, mislabeled ingredients from one neighborhood—and let them peek at the taste-test answers ahead of time—they will ace practice and fail in the real restaurant.",
          concepts: [
            {
              title: "1. Lawful Rights, Data Lineage, Splitting & Overfitting vs. Underfitting",
              summary: "Verify legal rights upfront, document data in **Datasheets for Datasets**, and keep the final exam (Holdout Test Set) locked away:",
              points: [
                "**Lawful Acquisition & Provenance:** Verify privacy lawful basis, IP/copyright licenses, scraping legality, and vendor permissions. Track immutable **data lineage/provenance** (origin, cleaning, labeling, model versions) in **Datasheets for Datasets**.",
                "**Preventing Data Leakage:** Strictly separate **Training / Validation / Test (Holdout)** splits (and use cross-validation carefully) so test answers never leak into training and inflate accuracy artificially.",
                "**Overfitting vs. Underfitting:** **Overfitting** = memorizing training noise (99% train vs. 62% test)—fails on unseen data AND creates severe **privacy memorization risk** (**Membership Inference** & **Model Inversion**). **Underfitting** = model is too simple to learn real patterns."
              ]
            },
            {
              title: "2. Five Sources of Bias, Four Fairness Metrics & 3 Mitigation Stages",
              summary: "Simply deleting 'Race' or 'Gender' NEVER guarantees fairness—memorize these exact BoK III.B frameworks:",
              points: [
                "**5 Sources of Bias:** *Historical* (past societal bias in records); *Representation/sampling* (missing/underrepresented groups); *Measurement / proxy bias* (ZIP code proxying for race); *Label/annotator bias* (human stereotypes); and *Aggregation bias* (one-size-fits-all ignoring subgroup differences).",
                "**4 Algorithmic Fairness Metrics:** **Demographic Parity** (equal positive outcome rates across groups); **Equalized Odds** (equal true positive AND false positive rates across groups); **Equal Opportunity** (equal true positive rates across groups); **Individual Fairness** (similar individuals get similar outcomes). **EXAM TRAP (Impossibility Theorem):** Mathematically, you generally *cannot* satisfy all fairness metrics simultaneously—choose based on legal/business context.",
                "**3 Bias Mitigation Stages:** **Pre-processing** (before training: re-sampling, re-weighting, dropping proxies); **In-processing** (during training: fairness constraints/penalties in the loss function); **Post-processing** (after training: adjusting subgroup thresholds/calibration)."
              ]
            },
            {
              title: "3. Five Privacy-Enhancing Technologies (PETs) & Model Collapse",
              summary: "Know what each PET actually protects—and its exact legal/technical caveat:",
              points: [
                "**Anonymization vs. Pseudonymization:** **Anonymization** is irreversible (outside privacy law, but watch re-identification risk). **Pseudonymization** is **STILL regulated as personal data**!",
                "**Differential Privacy & Federated Learning:** **Differential Privacy** adds calibrated mathematical noise so outputs hide individuals. **Federated Learning** trains locally on devices/hospitals and shares only weight updates—not raw data *(pair with Secure Aggregation + Differential Privacy to block gradient inversion)*.",
                "**Synthetic Data:** Lowers privacy risk, but is NOT automatically anonymous (can still leak memorized outliers), can clone original bias, or cause **model collapse** if models are trained recursively on synthetic outputs."
              ]
            },
            {
              title: "4. Precision vs. Recall (Which One Wins?) & Explainability (SHAP/LIME)",
              summary: "Raw accuracy misleads on imbalanced datasets—match the metric directly to the real-world harm:",
              points: [
                "**Precision vs. Recall vs. F1-Score:** **Precision** minimizes *False Positives* (use when false alarms hurt most—e.g., blocking legitimate accounts or spam filters deleting real emails). **Recall (Sensitivity)** minimizes *False Negatives* (use when missing a true case is dangerous—e.g., **cancer screening or fraud detection**). **F1-Score** balances both.",
                "**Explainability (XAI):** Use **SHAP** or **LIME** for *local explanations* (why one specific applicant was denied) alongside *global explanations* (which features drive the model overall) and **Counterfactual Explanations** ('If your debt-to-income ratio were 5% lower, you would be approved')."
              ]
            }
          ],
          quickTable: {
            title: "Quick Reference: Fairness Metrics, Mitigation Stages, PETs & Precision vs. Recall",
            headers: ["Concept / Category", "Plain-English Meaning", "Exam Governance Takeaway"],
            rows: [
              ["4 Fairness Metrics", "Demographic Parity · Equalized Odds · Equal Opportunity · Individual Fairness", "Impossibility Theorem: you cannot satisfy all simultaneously—pick by context"],
              ["3 Mitigation Stages", "Pre-processing (data) · In-processing (loss penalty) · Post-processing (thresholds)", "Always pair with disaggregated subgroup testing (dropping Race fails via proxies)"],
              ["5 PETs", "Anonymization · Pseudonymization · Differential Privacy · Federated · Synthetic", "Pseudonymized = STILL personal data; recursive Synthetic Data risks model collapse"],
              ["Precision vs. Recall", "Precision = cut False Positives · Recall = cut False Negatives · F1 = balance", "Spam/wrongful bans -> Precision; Cancer screening/fraud -> Recall"],
              ["Overfitting & XAI", "Overfitting = memorization; Underfitting = too simple; SHAP/LIME = local XAI", "Overfitting = privacy leak risk; Counterfactuals give actionable consumer recourse"]
            ]
          },
          examTips: [
            "**Match Precision vs. Recall to the Harm:** High cost of False Negatives (cancer/fraud) = **Recall**; high cost of False Positives (wrongful account bans/spam) = **Precision**.",
            "**Pseudonymized != Anonymized:** Pseudonymized data reduces risk, but **still counts as personal data** under privacy laws.",
            "**3 Bias Mitigation Stages:** Pre-processing (fix data before training) -> In-processing (add fairness constraints during training) -> Post-processing (calibrate thresholds after training)."
          ],
          indicators: [
            "Verify and document lawful rights to collect/use data, plus data quality, quantity, integrity, and fit-for-purpose.",
            "Establish and document Data Lineage and Provenance (Datasheets for Datasets).",
            "Plan and run comprehensive training & testing: unit, integration, validation, performance, security, bias, and interpretability.",
            "Identify and mitigate training risks (data leakage, overfitting, proxy discrimination, label bias, data poisoning).",
            "Document the entire training and testing process for auditability and reproducibility."
          ],
          widgetType: "iiib-proxy",
          scenario: {
            setup: "Your data science team deletes the `Race` and `Gender` columns from a mortgage training dataset and tells Legal: 'Because the model can't see race or gender, it is now 100% unbiased!'",
            prompt: "Why must you challenge this claim as AI Governance Lead?",
            choices: [
              { text: "Dropping protected columns ('fairness through unawareness') fails when correlated **proxy variables** (like ZIP code or school district) re-encode historical bias—you MUST run disaggregated subgroup fairness testing.", ok: true, why: "Classic AIGP exam principle! Proxy discrimination proves that ignoring protected traits never guarantees fairness." },
              { text: "Agree—deleting the Race column mathematically eliminates all discrimination.", ok: false, why: "Redundant encoding via proxy variables (like ZIP code) routinely preserves discrimination." },
              { text: "Tell the team to train on the Holdout Test set too so accuracy hits 99%.", ok: false, why: "Training on the test set causes data leakage and fakes validation scores!" }
            ]
          },
          checks: [
            { q: "A fraud model achieves 99.8% overall accuracy on a dataset where 99.8% of transactions are legitimate—because it simply predicts 'Legitimate' for EVERY transaction and catches zero fraud. Which metrics should Governance require instead?", opts: ["Precision, Recall, F1-Score, and disaggregated subgroup error rates", "Raw overall accuracy only", "Model file size in megabytes", "Number of GPUs used"], ans: 0, exp: "On imbalanced datasets, raw accuracy hides total failure on the minority class; **Precision, Recall, F1**, and subgroup error rates expose real performance." },
            { q: "Why is **Overfitting** (99% training accuracy, 62% validation accuracy) ALSO a serious **privacy** risk?", opts: ["Overfitted models memorize individual training records, making them vulnerable to Membership Inference and Training-Data Extraction attacks", "Overfitted models delete all encryption keys", "Overfitted models automatically email databases to hackers", "Overfitting has zero privacy impact"], ans: 0, exp: "Because overfitted models memorize quirky individual examples rather than general patterns, attackers can more easily infer or extract personal training data." },
            { q: "A rejected loan applicant asks what specific, realistic changes to their financial profile would flip their outcome to Approved. Which explainability technique directly provides this recourse?", opts: ["Counterfactual explanations", "Global training-time logs", "Datasheets for Datasets", "Model compression summaries"], ans: 0, exp: "**Counterfactual explanations** show the smallest realistic input changes that would change the model's decision." }
          ]
        },
        {
          id: "III.C",
          domainNum: 3,
          domainTitle: "Domain III — Governing AI Development",
          weight: "8–10 Qs",
          readMins: 7,
          ready: true,
          title: "III.C · Release, Monitoring & Maintenance",
          oneLiner: "Master Go/No-Go release gates, Model/System Cards, independent red-teaming, root causes of AI failure, Instructions for Use, and Post-Market Monitoring.",
          plainIntro: "Getting a model ready for release—and keeping it healthy afterward—is one of the heaviest sections on the AIGP exam (`8–10 Qs`). Before launch, you assemble the **Model Card** and pass independent 2nd-line Go/No-Go sign-off; after launch, you run periodic **audits, independent red-teaming, and threat modeling**, diagnose why incidents happen (like **brittleness** or drift), and deliver **Instructions for Use & Post-Market Monitoring plans**.",
          analogy: "Launching an AI system isn't like mailing a printed book—it's like opening a bridge to daily traffic. You need an inspection sign-off before opening day, clear driver signs (Instructions for Use), routine structural inspections (audits & red-teaming), and a repair crew watching for wear and tear (drift & maintenance).",
          concepts: [
            {
              title: "1. Release Gates, Documentation & Safe Rollout Strategies",
              summary: "Verify acceptance criteria, obtain independent 2nd-line Go/No-Go sign-off, and de-risk launch under MLOps change control:",
              points: [
                "**Model Cards & System Cards:** Publish intended uses, out-of-scope warnings, disaggregated subgroup metrics, and known limits (**Model Card** = single model; **System Card** = full AI application + guardrails + UI).",
                "**Staged Rollout Controls:** Lower launch risk via **Shadow Deployment** (AI runs silently beside humans without acting), **Canary Releases** (small slice of users first), and **A/B Testing** before full cutover.",
                "**Conformity Assessment & Technical Docs (Annex IV):** Keep High-Risk provider technical docs up to date for 10 years and hand Deployers clear **Instructions for Use**."
              ]
            },
            {
              title: "2. Continuous Monitoring, Drift & Substantial Modification",
              summary: "Release is never 'set it and forget it'—track silent decay and legal retraining triggers:",
              points: [
                "**Data (Covariate) Drift vs. Concept Drift:** **Data (Covariate) Drift** = incoming inputs shift away from training distribution; **Concept Drift** = real-world relationship between inputs and outcomes shifts (e.g., sudden recession). Also watch model decay, feedback loops, and GenAI hallucination/toxicity spikes.",
                "**Substantial Modification Trigger:** Check whether any retraining or update constitutes a **substantial modification** triggering fresh EU AI Act conformity duties.",
                "**Post-Market Monitoring (PMM) Plan (EU AI Act Art. 72):** Systematically gather live telemetry and deployer feedback across the system's operational life."
              ]
            },
            {
              title: "3. Independent Red-Teaming & Six Core Adversarial AI Attacks",
              summary: "Use **independent, multidisciplinary red-teaming** (security, domain experts, privacy/ethics) to test all six exam-favorite attacks:",
              points: [
                "**Data Poisoning:** Corrupting training samples or planting hidden backdoors before/during training.",
                "**Prompt Injection (Direct & Indirect):** Hijacking an LLM via user text or hidden webpage/email instructions to bypass guardrails or exfiltrate data.",
                "**Evasion Attacks:** Subtly altering live inputs (pixels/stickers) to fool a deployed classifier at inference time.",
                "**Model Inversion & Membership Inference:** Probing outputs to reconstruct sensitive training data (**Model Inversion**) or confirm whether a specific person was in the training set (**Membership Inference**).",
                "**Model Extraction (Stealing):** Querying an API systematically to clone proprietary model weights/logic."
              ]
            },
            {
              title: "4. Root Causes of Failure, Incident Response & Geo-Fencing",
              summary: "Diagnose *why* AI fails in the wild and maintain ready deactivation controls:",
              points: [
                "**Root Causes:** **Brittleness / poor robustness** (96% lab vision model breaks when raindrops hit a camera lens), stale/low-quality data, insufficient testing, and unmonitored drift.",
                "**Incident Playbook, Kill Switches & Geo-Fencing:** Maintain a cross-functional incident playbook (detect, triage, contain, remediate, report to regulators), forecast foreseeable downstream misuse, and keep tested **kill-switch deactivation**, manual fallback, and **geo-fencing/localization** controls ready."
              ]
            }
          ],
          quickTable: {
            title: "Six Core Adversarial AI Attacks (Plain-English Cheat Sheet)",
            headers: ["Attack Name", "Lifecycle Phase", "Plain-English Meaning"],
            rows: [
              ["Data Poisoning", "Before / During Training", "Corrupting training samples or planting hidden backdoors"],
              ["Prompt Injection (Direct/Indirect)", "Inference (LLMs)", "Hijacking an LLM via user prompts or hidden webpage/email text"],
              ["Evasion Attack", "Inference (Live Input)", "Subtly altering live inputs (pixels/stickers) to fool a classifier"],
              ["Model Inversion", "Inference (Privacy)", "Probing model outputs to reconstruct sensitive training records"],
              ["Membership Inference", "Inference (Privacy)", "Determining whether a specific individual was in the training set"],
              ["Model Extraction (Stealing)", "Inference (IP Theft)", "Systematically querying an API to clone proprietary model logic"]
            ]
          },
          examTips: [
            "Never approve having the two ML engineers who built a high-risk model run a quick 1-hour red-team themselves—effective **Red-Teaming** must be **independent and multidisciplinary**.",
            "When a lab-tested AI fails immediately under real-world noise (rain, accents, typos), name the root cause as **brittleness / lack of robustness**.",
            "Distinguish **Datasheet** (about the *dataset*), **Model Card** (about the *model*), and **System Card** (about the full *end-to-end AI application*)."
          ],
          indicators: [
            "Assess release readiness (Model Card, System Card, conformity & 2nd-line Go/No-Go sign-off).",
            "Conduct continuous monitoring and set a regular schedule for maintenance, updates, and retraining.",
            "Run periodic assurance activities: independent audits, adversarial red-teaming, threat modeling, and security testing.",
            "Manage and document incidents, issues, and risks across cross-functional teams.",
            "Diagnose WHY AI incidents happen (brittleness, poor robustness, low-quality data, insufficient testing, model/data drift).",
            "Publish transparency disclosures: technical documentation, Deployer Instructions for Use, and Post-Market Monitoring plans."
          ],
          widgetType: "iiic-release",
          scenario: {
            setup: "A developer's computer-vision model passes 96% of clean lab tests, then fails catastrophically in production the first time rain droplets hit a store camera lens.",
            prompt: "Which underlying AI failure mode occurred, and what release/maintenance control prevents it?",
            choices: [
              { text: "**Brittleness / lack of robustness** outside clean lab conditions—prevented by adversarial/stress testing under realistic noisy conditions, documenting operating limits in the Model Card & Instructions for Use, and continuous monitoring.", ok: true, why: "Spot on! BoK III.C specifically tests recognizing brittleness, poor robustness, and insufficient testing as root causes of AI incidents." },
              { text: "Differential privacy noise—prevented by removing all camera lenses.", ok: false, why: "Unrelated to real-world visual brittleness." },
              { text: "Copyright infringement—prevented by adding a watermark.", ok: false, why: "Unrelated to environmental robustness." }
            ]
          },
          checks: [
            { q: "Which standardized release artifact documents a model's intended use, out-of-scope uses, disaggregated subgroup performance, and known limitations for downstream users and auditors?", opts: ["Model Card (complemented by a System Card for full GenAI applications)", "Firewall IP rule list", "Office seating chart", "Marketing slogan"], ans: 0, exp: "A **Model Card** communicates intended purpose, limitations, and subgroup performance—vital for release readiness and transparency under BoK III.C." },
            { q: "Under EU AI Act Article 72 and BoK III.C, what is the goal of a Provider's **Post-Market Monitoring (PMM) Plan**?", opts: ["Systematically collect and analyze real-world performance and deployer feedback throughout the AI system's lifetime to catch drift, compliance gaps, and emerging risks", "Stop monitoring 14 days after launch", "Track only quarterly sales revenue", "Prevent deployers from reporting defects"], ans: 0, exp: "Post-Market Monitoring continuously tracks real-world performance, compliance, and emerging multi-system risks across the AI's entire operational life." },
            { q: "Before launching a patient-facing healthcare chatbot, Engineering proposes having the two developers who built it spend one hour testing it themselves. What should AI Governance require instead?", opts: ["Independent, multidisciplinary red-teaming (security, clinicians, privacy/ethics) to eliminate builder confirmation bias", "Approving the 1-hour self-check to hit the release date", "Replacing red-teaming with basic uptime pings", "Relying solely on the upstream LLM vendor's marketing brochure"], ans: 0, exp: "Independent, multidisciplinary red-teaming catches socio-technical and clinical blind spots that the builders overlook." }
          ]
        },
        {
          id: "IV.A",
          domainNum: 4,
          domainTitle: "Domain IV — Governing AI Deployment & Use",
          weight: "6–8 Qs",
          readMins: 6,
          ready: true,
          title: "IV.A · Evaluating Factors & Deployment Options",
          oneLiner: "Put on the Deployer hat: weigh business & data readiness, pick the right model type, choose Cloud vs. On-Prem/Edge, and compare As-Is, RAG, Fine-Tuning & Agentic AI.",
          plainIntro: "Now you put on the **Deployer** hat: deciding *whether* and *how* to deploy an AI system inside your organization. You evaluate business goals, data readiness, ethics, and workforce skills—then pick the safest, right-sized architecture across **Classic ML vs. GenAI**, **Proprietary vs. Open-Source**, **Cloud vs. On-Premise vs. Edge**, and **As-Is vs. RAG vs. Fine-Tuning vs. Agentic AI**.",
          analogy: "You wouldn't buy an 18-wheeler semi-truck just to pick up groceries down the street. Similarly, you don't need a massive, expensive frontier LLM when a small classic ML model—or an access-controlled RAG setup—is safer, cheaper, faster, and easier to govern.",
          concepts: [
            {
              title: "1. Pre-Selection Readiness Factors",
              summary: "Before comparing vendors or architectures, check five practical questions:",
              points: [
                "**Business Objective & Fit:** What measurable outcome defines success?",
                "**Data Availability & Quality:** Do we actually have clean, lawful data—and can we enforce document-level permissions?",
                "**Ethics, Law & Risk Tolerance:** Is this a Minimal-Risk productivity helper or a regulated High-Risk decision?",
                "**Workforce Readiness:** Do staff have the time, training, and authority to oversee outputs?"
              ]
            },
            {
              title: "2. Model Type Trade-Offs",
              summary: "Match the model to the job—bigger is NOT always better:",
              points: [
                "**Classic ML vs. Generative AI:** Use **Classic ML** (regression, trees) for structured tabular predictions like churn or credit scoring (cheaper, faster, far more explainable). Use **GenAI** for unstructured text, summarization, or synthesis.",
                "**Small (SLM) vs. Large Frontier Models:** Small specialized models cost less, run faster, use less energy, and can run privately on-prem/edge.",
                "**Proprietary API vs. Open-Source / Open-Weight:** Proprietary APIs are fast to start (rely on vendor SLAs/contracts); open-weight models give total transparency and local hosting, **but shift safety guardrails and red-teaming onto YOU**."
              ]
            },
            {
              title: "3. Hosting Options: Cloud vs. On-Premise vs. Edge",
              summary: "Where the model physically runs shapes privacy, latency, and cost:",
              points: [
                "**Cloud (SaaS / Enterprise API):** Easy scaling and low upfront cost—requires strict zero-data-retention contracts, DPAs/BAAs, and cross-border transfer checks.",
                "**On-Premise (Private Data Center):** Sensitive data never leaves your corporate network—ideal for regulated banking, defense, or hospitals, at higher infrastructure cost.",
                "**Edge (Local Device / Hospital Scanner / Car):** Runs right on the device for ultra-low latency, offline operation, and maximum local privacy."
              ]
            },
            {
              title: "4. Adaptation & Autonomy: As-Is, RAG, Fine-Tuning & Agentic AI",
              summary: "Four ways organizations tailor AI—each with a distinct governance profile:",
              points: [
                "**As-Is (Prompt Engineering):** Fastest and lowest cost; relies on general knowledge with no permanent weight changes.",
                "**RAG (Retrieval-Augmented Generation):** Connects an LLM to your live, access-controlled document library at query time. **Best choice** when documents change often (like HR policies), hallucinations must stay low, and PII shouldn't be baked into model weights! *(Governance alert: ALWAYS enforce role-based access controls [RBAC] in the vector database so junior staff can't retrieve M&A or HR secrets!)*",
                "**Fine-Tuning:** Adjusts model weights on specialized examples—useful for domain style/tone, but hard to 'unlearn' personal data later and costly to re-run when facts change.",
                "**Agentic AI:** Executes multi-step actions via external APIs/tools. Demands strict **Bounded Autonomy**: least-privilege API scopes, hard dollar/action caps, mandatory human-in-the-loop (HITL) approval for high-impact actions, and an instant **kill switch**."
              ]
            }
          ],
          quickTable: {
            title: "Comparing All 5 Deployment Options & Agentic AI (NEW v2.1)",
            headers: ["Deployment Option", "How It Works & Upside", "Key Governance Risks & Controls"],
            rows: [
              ["Build In-House", "Custom-trained on internal data; full control & IP ownership", "Highest cost & full Provider regulatory liability"],
              ["Off-the-Shelf SaaS / Embedded AI", "Fast launch inside vendor HR, CRM, or productivity apps", "Opacity, silent model updates, hidden AI opt-in toggles -> TPRM & local testing"],
              ["Foundation Model API + RAG", "Grounds answers in live internal docs without retraining", "Cuts hallucinations & aids erasure, but risks access-control leakage -> enforce strict RBAC"],
              ["Open-Weight / Fine-Tuned", "Self-hosted open models customized inside firewall", "You own infra security & red-teaming; heavy fine-tuning can trigger Provider duties"],
              ["Agentic AI Architectures (NEW v2.1)", "Autonomously plans multi-step workflows, calls APIs/tools & sub-agents", "Excessive agency, indirect prompt injection, cascading loops -> least-privilege tool scoping, sandboxing, HITL gates, immutable logs, rollback & kill switches"]
            ]
          },
          examTips: [
            "Whenever a scenario involves **frequently updated corporate policies** AND a rule that **PII/facts must stay easy to update or delete**, **RAG** beats fine-tuning every time.",
            "Watch out for the **shared RAG vector database trap**: dumping M&A deal rooms and HR memos into one shared RAG index without document-level access controls (RBAC) leaks confidential files to unauthorized employees.",
            "For **Agentic AI**, prompt wording alone ('please don't issue big refunds') is NEVER enough—require technical **Bounded Autonomy** (least privilege, hard dollar caps, HITL gates, kill switch)."
          ],
          indicators: [
            "Evaluate use-case context: business objectives, performance needs, data availability, ethics, and workforce readiness.",
            "Compare AI model types: classic vs. generative, proprietary vs. open-source, small vs. large, language vs. multimodal.",
            "Compare deployment architectures: cloud vs. on-premise vs. edge, and as-is vs. fine-tuning vs. RAG vs. agentic AI."
          ],
          widgetType: "iva-chooser",
          scenario: {
            setup: "Your HR team wants an internal assistant that answers employee benefit questions using corporate policy PDFs that change every month—and Legal insists employee PII must NEVER be baked into model weights.",
            prompt: "Which deployment technique gives the best governance, accuracy, and instant policy updates?",
            choices: [
              { text: "**Retrieval-Augmented Generation (RAG)** over an access-controlled enterprise policy repository using a zero-data-retention enterprise LLM.", ok: true, why: "Exactly! RAG keeps policies up to date instantly, enforces document permissions, reduces hallucinations, and avoids retraining weights." },
              { text: "Retrain a 100-billion-parameter foundation model from scratch every month.", ok: false, why: "Wildly expensive, slow, and unnecessary for policy Q&A." },
              { text: "Have employees paste HR policies into a free public consumer chatbot.", ok: false, why: "Creates Shadow AI and confidential data leakage." }
            ]
          },
          checks: [
            { q: "A hospital needs ultra-low-latency AI image analysis inside an operating room with strict rules that patient scans can NEVER leave the hospital's local building. Which deployment option best fits?", opts: ["On-Premise or Edge deployment", "Public multi-tenant consumer cloud website", "Emailing scans to a third-party marketing agency", "Crowd-sourced public labeling"], ans: 0, exp: "**On-Premise / Edge** deployment keeps sensitive data strictly inside local hardware with minimal latency and maximum data-residency control." },
            { q: "What is the key governance trade-off when choosing an **Agentic AI** architecture (autonomous multi-step tool execution) over a standard read-only Q&A chatbot?", opts: ["Agentic AI can execute real-world actions via APIs/tools, requiring strict Bounded Autonomy (least privilege, dollar/action caps, human approval gates, and kill switches)", "Agentic AI has zero operational risk and needs no logging", "Agentic AI cannot connect to external software", "Agentic AI is always Minimal Risk"], ans: 0, exp: "Autonomous tool execution amplifies blast radius, making **Bounded Autonomy**, least-privilege scopes, and human-approval thresholds mandatory." },
            { q: "A law firm loads all corporate documents—including confidential M&A deal rooms and HR disciplinary files—into one shared RAG vector database for an internal assistant. What is the PRIMARY governance risk?", opts: ["Unauthorized internal data exposure unless document-level role-based access controls (RBAC) are enforced at retrieval time", "RAG permanently deletes the original PDF files", "Vector databases automatically email files to competitors", "RAG eliminates the need for any Acceptable Use Policy"], ans: 0, exp: "RAG indexes must mirror existing **document-level permissions (RBAC)** so the LLM never retrieves confidential files a user isn't authorized to see." }
          ]
        },
        {
          id: "IV.B",
          domainNum: 4,
          domainTitle: "Domain IV — Governing AI Deployment & Use",
          weight: "5–7 Qs",
          readMins: 6,
          ready: true,
          title: "IV.B · Impact Assessments & Vendor Agreements",
          oneLiner: "Master pre-deployment impact assessments (AIA, DPIA, FRIA), must-have AI vendor contract redlines, and the build-vs-buy liability trade-off.",
          plainIntro: "Before signing a check or turning on an AI system, **IV.B** focuses on two concrete gates: (1) performing or reviewing a pre-deployment **Impact Assessment** (AIA, DPIA, or EU AI Act FRIA), and (2) auditing **Vendor / Licensing Agreements**—plus understanding the increased obligations and higher direct liability when deploying your **own proprietary or self-hosted AI model**.",
          analogy: "Buying a vendor AI is like leasing a commercial delivery truck: you inspect its safety record and read the fine print (no using your cargo to train their other trucks!). Building your own proprietary AI is like manufacturing the truck yourself—you get total control, AND you own 100% of the safety and product-liability responsibility.",
          concepts: [
            {
              title: "1. Pre-Deployment Impact Assessments: AIA vs. DPIA vs. FRIA",
              summary: "Don't confuse these three assessments—know how they overlap and complement each other:",
              points: [
                "**AI Impact Assessment (AIA / ISO 42005):** Broad socio-technical check of bias, safety, transparency, ethics, and operational impacts.",
                "**DPIA (GDPR Art. 35):** Focused specifically on risks to *personal data* and data-protection rights.",
                "**FRIA (EU AI Act Art. 27):** Mandatory pre-deployment **Fundamental Rights Impact Assessment** for public bodies and private deployers of creditworthiness or life/health insurance High-Risk AI (notified to the Market Surveillance Authority). **Exam rule:** A FRIA can *build on* a DPIA, but an existing DPIA **NEVER replaces** a mandatory FRIA!"
              ]
            },
            {
              title: "2. Six Must-Have AI Vendor Contract Redlines",
              summary: "Standard consumer or legacy SaaS agreements are full of AI governance traps. Legal & Governance must lock in these six clauses:",
              points: [
                "**Zero Data Retention / No Training on Customer Data:** Explicitly ban the vendor from using your prompts, uploads, or outputs to retrain its shared global models.",
                "**Advance Model-Change Notice & Version Pinning:** Require 30-day advance notice before swapping underlying model weights so silent updates don't break compliance or invalidate prior bias audits.",
                "**Output Ownership & IP Indemnification:** Confirm you own your outputs and check vendor copyright indemnification *(remember: vendor IP indemnities almost always require keeping built-in copyright/safety filters ON!)*. ",
                "**Privacy & Compliance Addenda:** Signed **GDPR DPA** (and **HIPAA BAA** for PHI), sub-processor transparency, and cooperation for impact assessments/regulatory inquiries.",
                "**Incident Notification SLA & Audit Rights:** Mandatory 24–48 hour security/AI incident notice + right to review independent audits (ISO 42001 / SOC 2 / bias audits).",
                "**Exit & Data Deletion:** Guaranteed deletion/return of customer data and embeddings upon contract termination."
              ]
            },
            {
              title: "3. Local Validation, Human Oversight (HITL/HOTL/HIC) & Go/No-Go Sign-Off",
              summary: "Never trust vendor lab benchmarks alone—validate locally and verify human oversight before going live:",
              points: [
                "**Local Validation & Bias Testing:** Always run pilot testing on *your own representative target population* before production launch—vendor accuracy scores routinely fail on different demographics.",
                "**Validating Human Oversight (HITL / HOTL / HIC):** Match oversight to risk—**HITL (Human-in-the-Loop)** approves each high-stakes decision; **HOTL (Human-on-the-Loop)** monitors automated runs with override power; **HIC (Human-in-Command)** governs overall operation/shutoff. Counter **automation bias** by giving reviewers training, time, and real override authority.",
                "**Transparency, Contestability & Residual Risk Sign-Off:** Confirm working human appeal channels, least-privilege API/RAG/agent permissions, and formal executive acceptance of documented residual risk."
              ]
            },
            {
              title: "4. Build vs. Buy: Proprietary & Self-Hosted Open-Weight AI",
              summary: "Building your own model—or self-hosting an open-weight 70B LLM in-house—brings big benefits AND big responsibilities:",
              points: [
                "**Opportunities:** Complete control over data residency, custom domain accuracy, no third-party SaaS lock-in, and competitive differentiation.",
                "**Risks & Obligations:** You take on **full Provider-level duties**—safety guardrails, independent red-teaming, bias testing, technical documentation, maintenance, and **higher direct legal/product liability**."
              ]
            }
          ],
          quickTable: {
            title: "Vendor Contract Redline Cheat Sheet",
            headers: ["Risky Boilerplate Clause", "Why It Hurts You", "Required Governance Redline"],
            rows: [
              ["'Vendor may use prompts to improve services'", "Leaks trade secrets & breaks GDPR purpose limitation", "Strict Zero Data Retention / No Training on Customer Data"],
              ["'Vendor may update model weights anytime'", "Silent swaps break accuracy & invalidate bias audits", "30-day advance written notice + version pinning + staging test"],
              ["'Customer bears all output IP risk'", "Exposes your firm to copyright lawsuits", "Customer output ownership + Vendor IP indemnity (filters ON)"],
              ["'No formal incident notice window'", "Causes you to miss GDPR 72h / EU Art. 73 clocks", "Mandatory 24–48h incident SLA + DPA/BAA + audit rights"]
            ]
          },
          examTips: [
            "A **GDPR DPIA** does **NOT** let a European bank or insurer skip a mandatory **EU AI Act Article 27 FRIA**—the FRIA complements the DPIA and must be completed before deployment.",
            "Self-hosting a free open-weight LLM in-house does **NOT** shift regulatory liability to the open-weight creator—integrating and deploying it puts Provider safety/red-team duties on **your organization**.",
            "Vendor **IP indemnification** almost always becomes void if the customer disables the vendor's built-in copyright/safety filters."
          ],
          indicators: [
            "Perform or review an Impact Assessment (AIA / DPIA / FRIA) on the selected AI system.",
            "Identify and evaluate key contract terms & risks in vendor or licensing agreements (no-training, IP indemnity, audit rights, model-swap notice, exit deletion).",
            "Understand the unique risks and opportunities of deploying your own proprietary AI model (greater control vs. increased Provider obligations and higher direct liability)."
          ],
          widgetType: "ivb-contract",
          scenario: {
            setup: "Your legal team reviews a generative AI SaaS vendor's standard Terms of Service and spots two lines: (1) 'Vendor may use Customer prompts to improve our global models' and (2) 'Vendor may update underlying model weights at any time without notice.'",
            prompt: "Which redlines MUST Legal require before signing?",
            choices: [
              { text: "Strike both lines—require **Zero Data Retention / No Training on Customer Data**, **30-day advance model-change notice + version pinning**, IP indemnification, and a GDPR DPA.", ok: true, why: "Nailed it! Those are the exact top contract traps tested in BoK IV.B." },
              { text: "Sign as-is because standard SaaS terms are never negotiable.", ok: false, why: "Enterprise AI vendors routinely provide zero-training, version-pinning, and DPA addenda." },
              { text: "Keep global retraining so the vendor gets smarter for your competitors.", ok: false, why: "Leaks confidential business data and violates GDPR purpose limitation." }
            ]
          },
          checks: [
            { q: "Compared to buying a third-party SaaS AI tool, what is a primary governance trade-off of building and deploying your **own proprietary AI model**?", opts: ["You gain full control over data residency and customization, but take on significantly increased regulatory obligations (e.g., Provider duties) and higher direct legal/safety liability", "You have zero compliance obligations when you build in-house", "You never need an Impact Assessment for proprietary models", "Proprietary models cannot experience bias or drift"], ans: 0, exp: "BoK IV.B specifically highlights that deploying your own proprietary AI brings full control and competitive differentiation—paired with **increased obligations and higher potential liability**." },
            { q: "Which contract condition typically MUST remain enabled by the customer to keep an enterprise AI vendor's **Copyright / IP Indemnification** valid?", opts: ["Keeping the vendor's built-in content/copyright safety guardrails turned ON and not intentionally prompting infringing outputs", "Disabling all vendor safety filters", "Publishing customer prompts publicly", "Waiving the Data Processing Addendum"], ans: 0, exp: "Enterprise AI IP indemnities almost always require keeping built-in copyright/safety filters enabled and complying with the vendor's AUP." },
            { q: "A European bank completed a GDPR DPIA six months ago for its High-Risk AI credit-scoring tool and asks if it can skip an EU AI Act Fundamental Rights Impact Assessment (FRIA). What is the correct answer?", opts: ["No — a FRIA is still mandatory before deployment for creditworthiness AI, though it can build on and complement the updated DPIA", "Yes — any DPIA automatically satisfies EU AI Act Article 27", "Yes — private banks are completely exempt from FRIAs", "No — only after 12 months in production"], ans: 0, exp: "Under EU AI Act Article 27, private deployers of creditworthiness and life/health insurance High-Risk AI must complete a **FRIA before deployment**; it complements (never is replaced by) a DPIA." }
          ]
        },
        {
          id: "IV.C",
          domainNum: 4,
          domainTitle: "Domain IV — Governing AI Deployment & Use",
          weight: "9–11 Qs",
          readMins: 8,
          ready: true,
          title: "IV.C · Ongoing Deployment, Incidents & Deactivation",
          oneLiner: "Master the #1 largest exam competency: safe Shadow rollouts, human oversight pitfalls, Data vs. Concept Drift, incident clocks, and clean decommissioning.",
          plainIntro: "Welcome to the **single largest competency on the entire AIGP exam (`9–11 Qs`)**! Once AI goes live, governance never stops: you roll out safely, train users, watch for **Data Drift, Concept Drift, Feedback Loops, Automation Bias, and Alert Fatigue**, keep **incident response & external comms plans** ready for tight statutory clocks, and maintain clear controls to **deactivate (kill switch), localize, or responsibly decommission** the system.",
          analogy: "Think of running a commercial airline after takeoff: you never turn off the cockpit instruments! You watch live gauges (drift & override rates), schedule routine inspections (periodic audits), keep an emergency landing plan and passenger announcements ready (kill switch & external comms), and retire old planes safely instead of leaving them unmaintained on the runway (decommissioning).",
          concepts: [
            {
              title: "1. Safe Launch & Human Oversight Models",
              summary: "Never flip a 100% big-bang switch on a brand-new High-Risk model—and make sure human oversight actually works.",
              points: [
                "**Shadow Mode (Champion/Challenger) & Canary Rollouts:** Run the new Challenger model silently in parallel with the live Champion on real traffic to compare accuracy and subgroup fairness with **zero customer harm**, then roll out gradually (canary).",
                "**Three Human Oversight Levels:** **Human-in-the-Loop (HITL)** approves/acts before every decision; **Human-on-the-Loop (HOTL)** monitors live telemetry and can intervene/override; **Human-in-Command (HIC)** sets overall policy and decides whether/when to deploy or shut down.",
                "**Two Opposite Override Traps (Memorize This!):** Watch **human override rates** closely—**95% overrides = broken AI** (plus **Alert Fatigue / Algorithmic Aversion** where staff ignore noisy warnings), while **0% overrides = dangerous automation bias** (reviewers rubber-stamping outputs blindly without real scrutiny!).",
                "**Live Agentic AI Controls (NEW v2.1):** Audit tool-call logs continuously, enforce hard spending and action rate limits, monitor for privilege creep or unexpected tool chaining, require **HITL sign-off for irreversible actions**, and drill rollback/kill switches."
              ]
            },
            {
              title: "2. Continuous Monitoring: Drift & Feedback Loops",
              summary: "Models decay silently as the real world changes—know these three monitoring failures cold:",
              points: [
                "**Data (Covariate) Drift:** The incoming *input distribution* shifts (e.g., expanding a US model to Europe, or a sudden shift in customer age/income mix).",
                "**Concept Drift:** Inputs look the same, but the *real-world relationship* between inputs and the target outcome changes (e.g., a sudden recession doubles default rates for the exact same income bracket).",
                "**Feedback Loops (Secondary Harms):** A welfare or policing AI flags certain neighborhoods -> staff inspect only those neighborhoods -> more reports come back from those zip codes -> automated retraining reinforces the bias into a runaway loop!"
              ]
            },
            {
              title: "3. Incident Response, Statutory Clocks & External Comms",
              summary: "When an AI malfunctions or leaks data, contain harm first and hit every legal reporting clock:",
              points: [
                "**GDPR Art. 33 (Personal Data Breach):** Notify the Data Protection Authority within **72 hours**.",
                "**EU AI Act Art. 73 (Serious Incidents):** **2 days** for widespread infringement or critical-infrastructure disruption · **10 days** for death of a person · **15 days** general serious incident ceiling. *(Dual AI + privacy incidents require meeting BOTH GDPR 72h and EU Art. 73!)*",
                "**Colorado AI Act:** Notify the Colorado Attorney General within **90 days** of discovering algorithmic discrimination.",
                "**External Communication Plans:** Pre-draft clear, honest notices for affected users, customers, partners, and regulators so you aren't improvising during a crisis."
              ]
            },
            {
              title: "4. Deactivation (Kill Switch), Localization & Decommissioning",
              summary: "Every AI system needs a clean off-ramp and regional adaptation controls:",
              points: [
                "**Kill Switch & Fallback Plan:** Maintain a tested, immediate shutdown mechanism plus a manual or rule-based fallback workflow when live harm or severe drift strikes.",
                "**Geo-Fencing & Localization:** Ability to disable or adapt specific features (e.g., turning off biometric or profiling modules) in jurisdictions where local laws prohibit them.",
                "**Responsible Decommissioning (Retiring Zombie Models):** Revoke live API endpoints & credentials, update the AI System Inventory to *Retired*, **purge unnecessary raw PII** (privacy minimization), and **securely archive mandatory technical docs & audit logs** for statutory retention periods (e.g., EU AI Act 10-year provider docs / >= 6-month deployer logs)."
              ]
            }
          ],
          quickTable: {
            title: "Post-Deployment Monitoring & Incident Clocks Cheat Table",
            headers: ["Item", "Trigger / Meaning", "Required Governance Action"],
            rows: [
              ["Data Drift", "Live input distributions change", "Retrain/re-calibrate on representative data; test in Shadow Mode"],
              ["Concept Drift", "Input-to-outcome relationship changes (e.g., recession)", "Activate fallback/kill switch if harmful; retrain & validate v2"],
              ["Automation Bias vs Alert Fatigue", "0.1% overrides (blind trust) vs ignoring noisy alerts", "Fix pacing/explanations (bias) or raise alert precision/UX (fatigue)"],
              ["GDPR Art. 33 / EU Art. 73 / CO", "Breach / Serious AI Incident / Discrimination", "GDPR: 72h · EU AI Act: 2d / 10d (death) / 15d · Colorado: 90d"],
              ["Decommissioning", "Permanent model retirement", "Kill endpoints (no Zombie Models) + purge raw PII + archive required logs"]
            ]
          },
          examTips: [
            "Know **Shadow Mode (Champion/Challenger)** cold: it is the gold-standard safe way to validate a newly retrained model on live production traffic with zero customer impact.",
            "Dual incidents trigger **both** clocks: a medical AI causing a death AND leaking patient records requires **GDPR 72-hour breach notice** AND **EU AI Act Art. 73 10-day serious-incident notice**.",
            "When retiring an AI system, **NEVER** immediately shred all Model Cards and compliance logs—purge unnecessary raw PII while preserving statutory documentation and audit logs."
          ],
          indicators: [
            "Apply governance policies, risk/issue management, and role-based user training in live deployment.",
            "Conduct continuous monitoring and follow a regular schedule for maintenance, updates, and retraining.",
            "Conduct periodic post-deployment audits, red-teaming, threat modeling, and security testing.",
            "Document incidents, issues, risks, and post-market monitoring plans (GDPR 72h / EU AI Act Art. 73 / Colorado 90d).",
            "Forecast and mitigate secondary or unintended uses and downstream harms (e.g., feedback loops).",
            "Establish external communication plans for affected users, customers, and regulators.",
            "Implement clear controls to deactivate (kill switch / sunset) or localize an AI system when required."
          ],
          widgetType: "ivc-drift-kill",
          scenario: {
            setup: "Six months after deploying a High-Risk AI lending model, a sudden recession changes how debt-to-income predicts defaults (Concept Drift). Approvals for a protected demographic group drop from 61% to 34%, while underwriters click 'Approve Denial' in 10 seconds.",
            prompt: "What is the right immediate deployment-governance response?",
            choices: [
              { text: "Trigger the **Kill Switch / Manual Underwriting Fallback** to halt live harm, assess regulatory notification triggers (Colorado 90d / EU AI Act Art. 73), retrain & validate v2 in **Shadow Mode**, and fix underwriter pacing/training against automation bias.", ok: true, why: "Master-level IV.C answer! Contain harm immediately, evaluate reporting, validate safely in Shadow mode, and cure automation bias." },
              { text: "Push an untested v2 model straight to 100% of customers tonight with no fallback.", ok: false, why: "Unvalidated big-bang pushes risk compounding discrimination or safety failures." },
              { text: "Delete the monitoring alerts so leadership isn't alarmed.", ok: false, why: "Concealing active discriminatory drift violates post-market monitoring and legal reporting duties." }
            ]
          },
          checks: [
            { q: "In post-deployment monitoring, what is the difference between **Data Drift** and **Concept Drift**?", opts: ["Data Drift is a shift in live input distributions (e.g., launching in a new country); Concept Drift is a shift in the real-world relationship between inputs and the target outcome (e.g., a recession changing loan default patterns)", "They are identical terms for server downtime", "Data Drift only happens during training; Concept Drift only happens in marketing", "Concept Drift means an employee forgot their password"], ans: 0, exp: "**Data (covariate) drift** = input distributions shift; **Concept drift** = the underlying meaning/relationship between inputs and outcomes changes." },
            { q: "Why must an organization maintain a formal **Deactivation / Decommissioning Policy** for retired AI models?", opts: ["To cleanly shut down live endpoints and credentials (preventing unpatched 'Zombie Models'), purge unnecessary raw PII, and preserve required compliance/audit logs for statutory retention periods", "To immediately shred all audit logs on Day 1 so regulators find nothing", "To leave old APIs running forever just in case", "Decommissioning is only needed for physical hardware"], ans: 0, exp: "Responsible deactivation/decommissioning eliminates Zombie Model risk while balancing Privacy PII deletion with statutory audit-log retention." },
            { q: "ER nurses start dismissing an AI tool's sepsis warnings without reading them because the tool generates too many false alarms. Which human-factors failure is occurring, and how should Governance respond?", opts: ["Alert fatigue / algorithmic aversion — recalibrate precision thresholds to cut false positives and improve clinical UX", "Automation bias — prohibit nurses from overriding alerts", "Concept drift — hide all alert history from physicians", "Shadow AI — unplug the hospital's internal servers"], ans: 0, exp: "Noisy false positives cause **alert fatigue / algorithmic aversion**; improving precision thresholds and UX restores clinician trust." }
          ]
        }
      ];
      const COMPETENCIES = COMPETENCIES_D1_D2.concat(COMPETENCIES_D3_D4);
