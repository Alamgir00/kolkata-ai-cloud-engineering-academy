export const academy = {
  name: 'KACEA', fullName: 'Kolkata AI & Cloud Engineering Academy',
  tagline: 'Learn Simply. Build Practically. Achieve Confidently.',
  location: 'Kolkata, West Bengal, India',
  contacts: { whatsapp: '', phone: '', email: '', address: '' },
  trainer: { name: 'Trainer profile coming soon', photo: '', bio: 'Senior DevOps and SRE engineering practitioner with practical experience in Linux, cloud infrastructure, automation, CI/CD, Kubernetes and AI-driven operations.', experience: '', skills: ['Linux', 'Cloud infrastructure', 'Automation', 'CI/CD', 'Kubernetes', 'AI-driven operations'], certifications: [] },
  tracking: { googleAnalyticsId: '', googleAdsConversionId: '', metaPixelId: '' },
  demo: { dates: 'Saturday, 2 January 2027 · Sunday, 3 January 2027', time: 'Awaiting confirmation', address: 'Awaiting confirmation', mode: 'Awaiting confirmation', availability: 'Awaiting confirmation' },
  canonical: '',
}

export type Course = {
  slug: string; title: string; short: string; description: string; icon: string; category: string; color: string;
  audience: string; prerequisites: string; objectives: string[]; modules: { title: string; topics: string[] }[];
  labs: string[]; projects: string[]; keywords: string[]
}

export const courses: Course[] = [
  {
    slug:'ai-engineering-python', title:'AI Engineering with Python', short:'From Python foundations to production-ready AI applications.', icon:'✳', category:'AI ENGINEERING', color:'blue',
    description:'Build a strong foundation in Python, machine learning and modern generative AI. Progress from scripting and data workflows to retrieval-augmented generation and deployed AI applications.',
    audience:'College students, freshers, working professionals and engineers beginning their AI journey.', prerequisites:'No prior AI experience is required. Curiosity and regular practice are encouraged.',
    objectives:['Write readable Python scripts and work confidently with APIs.','Prepare and explore data with NumPy and Pandas.','Explain core machine learning and deep learning ideas.','Design LLM and RAG applications with retrieval and evaluation in mind.','Test and deploy a practical AI application.'],
    modules:[{title:'Python & scripting',topics:['Python fundamentals','Functions, modules and environments','Python scripting','APIs and HTTP']},{title:'Data foundations',topics:['NumPy','Pandas','Data preparation and exploration']},{title:'Machine learning',topics:['Machine learning fundamentals','Model training and evaluation','Deep learning fundamentals']},{title:'Generative AI & LLMs',topics:['Generative AI concepts','Large Language Models','Prompt engineering','OpenAI API','Gemini API']},{title:'Retrieval & application building',topics:['Embeddings','Vector databases','Retrieval-augmented generation (RAG)','LangChain','AI application testing and deployment']}],
    labs:['Build an API-connected Python utility.','Explore and prepare a real dataset.','Create a document question-answering RAG prototype.','Test an AI application with representative prompts.'],projects:['AI-powered document assistant','Practical data exploration and prediction workflow'],keywords:['AI Engineering Course in Kolkata','Python AI Course in Kolkata']
  },
  {
    slug:'agentic-ai-engineering', title:'Agentic AI Engineering', short:'Design agent workflows that plan, use tools and stay observable.', icon:'⌘', category:'AGENT SYSTEMS', color:'cyan',
    description:'Understand agent architectures and build orchestrated workflows with tool use, memory and human oversight. Learn practical patterns for evaluation, guardrails and deployment.',
    audience:'AI practitioners, Python developers and engineers exploring autonomous workflows.', prerequisites:'Python basics and familiarity with calling APIs are helpful.',
    objectives:['Describe common AI agent architectures and trade-offs.','Build tool-calling and planning workflows.','Orchestrate multi-step and multi-agent systems.','Add guardrails, evaluation and human review.','Prepare agent workflows for deployment.'],
    modules:[{title:'Agent foundations',topics:['Agentic AI fundamentals','AI agent architecture','Planning and control loops']},{title:'Tools & memory',topics:['Tool calling','Function calling','Agent memory','RAG-based agents']},{title:'Orchestration',topics:['LangGraph','Multi-agent systems','MCP']},{title:'Reliability & operations',topics:['Guardrails','Agent evaluation','Workflow automation','Agent deployment']}],
    labs:['Build a tool-using agent.','Model an approval-based workflow.','Measure an agent against a small evaluation set.'],projects:['Agentic Kubernetes troubleshooting assistant','Cloud cost optimization assistant'],keywords:['Agentic AI Training in Kolkata']
  },
  {
    slug:'ai-agent-development', title:'AI Agent Development', short:'Build practical agents from the first API call to monitoring.', icon:'◈', category:'AI APPLICATIONS', color:'purple',
    description:'A practical program focused on implementing Python-based AI agents, connecting tools and knowledge sources, coordinating multiple agents and operating systems with human oversight.',
    audience:'Python developers, automation engineers and learners who want to build useful agent applications.', prerequisites:'Basic Python and an understanding of APIs are recommended.',
    objectives:['Implement an AI agent from scratch.','Integrate APIs, tools and knowledge retrieval.','Manage agent context and memory.','Coordinate agents and MCP clients and servers.','Add human approvals, deployment and monitoring.'],
    modules:[{title:'Build the agent',topics:['Building AI agents from scratch','Python-based agents','API integration','Tool integration']},{title:'Context & knowledge',topics:['Memory management','Knowledge retrieval','RAG patterns']},{title:'Coordination & oversight',topics:['Multi-agent orchestration','MCP server and client','Human-in-the-loop approval']},{title:'Operate & improve',topics:['Practical agent projects','Testing and evaluation','Deployment and monitoring']}],
    labs:['Connect an agent to a useful local tool.','Add knowledge retrieval to an agent workflow.','Implement an approval gate for a consequential action.'],projects:['MCP-enabled DevOps agent','Multi-agent research assistant'],keywords:['AI Agent Development Training']
  },
  {
    slug:'devops-sre-engineering', title:'DevOps & SRE Engineering', short:'Operate resilient systems with automation, delivery and observability.', icon:'⌬', category:'DEVOPS & SRE', color:'orange',
    description:'Build practical operations skills across Linux, containers, Kubernetes, cloud infrastructure, delivery pipelines, observability and incident response, with a grounded introduction to AI-assisted operations.',
    audience:'Freshers, software engineers, Linux administrators, cloud engineers and aspiring DevOps or SRE practitioners.', prerequisites:'Basic computer use is enough to begin. Linux familiarity helps with faster progress.',
    objectives:['Administer and troubleshoot Linux systems.','Automate repeatable tasks with Bash and Python.','Build and deploy containerized services.','Understand Kubernetes workloads and networking.','Create delivery pipelines and infrastructure as code.','Use observability and incident practices to improve reliability.'],
    modules:[{title:'Linux & automation',topics:['Linux administration','Linux troubleshooting','Bash scripting','Python automation','Git and GitHub']},{title:'Containers & Kubernetes',topics:['Docker','Docker networking','Kubernetes architecture','Pods and Deployments','StatefulSets','Services and Ingress','Helm']},{title:'Cloud & infrastructure',topics:['AWS','Azure','Terraform','Infrastructure as Code']},{title:'Delivery & GitOps',topics:['Jenkins','GitHub Actions','Argo CD','CI/CD']},{title:'Reliability engineering',topics:['Prometheus','Grafana','OpenTelemetry','Incident management','Root cause analysis','AI-powered DevOps automation']}],
    labs:['Diagnose a Linux service issue from logs.','Build and run a containerized service.','Deploy an application to a Kubernetes practice environment.','Create a deployment workflow and inspect service metrics.'],projects:['AI-powered Linux log analyzer','Automated infrastructure operations'],keywords:['DevOps Training in Kolkata','SRE Training in Kolkata']
  },
  {
    slug:'cloud-multicloud-engineering', title:'Cloud & Multi-Cloud Engineering', short:'Plan secure, resilient foundations across leading cloud platforms.', icon:'⟁', category:'CLOUD ENGINEERING', color:'green',
    description:'Develop portable cloud engineering skills across AWS, Microsoft Azure and Google Cloud Platform. Practice architecture, identity, infrastructure as code, resilience, monitoring and cost awareness.',
    audience:'IT professionals, system administrators, software engineers and cloud beginners.', prerequisites:'No cloud certification is required. Basic networking concepts are useful.',
    objectives:['Explain cloud fundamentals and architecture choices.','Navigate AWS, Azure and Google Cloud concepts.','Apply networking, identity and security principles.','Provision infrastructure with Terraform.','Plan monitoring, availability and recovery.','Identify opportunities for cloud cost optimization.'],
    modules:[{title:'Cloud foundations',topics:['Cloud fundamentals','AWS','Microsoft Azure','Google Cloud Platform','Cloud architecture']},{title:'Connectivity & protection',topics:['Cloud networking','Identity and access management (IAM)','Security fundamentals']},{title:'Platform engineering',topics:['Infrastructure as Code','Terraform','Docker','Kubernetes']},{title:'Operate reliably',topics:['Cloud monitoring','High availability','Disaster recovery','Cloud cost optimization']}],
    labs:['Map a workload to cloud building blocks.','Define a repeatable cloud environment with Terraform.','Review an architecture for access and resilience.'],projects:['Cloud cost optimization assistant','Resilient multi-cloud architecture exercise'],keywords:['AWS Training in Kolkata','Azure Training in Kolkata','Multi-Cloud Engineering Training']
  },
]

export const methodology = [
  {step:'01',title:'Understand',text:'Complex ideas become clear through simple, step-by-step explanations.'},
  {step:'02',title:'Visualize',text:'Architecture diagrams and request flows show how the pieces fit together.'},
  {step:'03',title:'Demonstrate',text:'Follow live commands, configurations and working examples.'},
  {step:'04',title:'Practise',text:'Try the techniques in guided, hands-on exercises.'},
  {step:'05',title:'Troubleshoot',text:'Read errors, investigate causes and practise solving real-world problems.'},
  {step:'06',title:'Build',text:'Bring the ideas together in practical engineering projects.'},
]

export const projects = [
  {title:'AI-Powered Linux Log Analyzer',tag:'AI + OPERATIONS',text:'Explore a pipeline that parses system logs and helps surface patterns for investigation.',stack:'Python · Linux · LLMs · retrieval',learn:'Log parsing, prompt design, evidence-based summaries and human review.',architecture:'Log files → parsing and redaction → retrieval/context → AI summary → engineer review.'},
  {title:'Agentic Kubernetes Troubleshooting Assistant',tag:'AGENTS + KUBERNETES',text:'Study an assistant that gathers read-only cluster context and guides an operator through diagnosis.',stack:'Kubernetes · Python · tools · agent workflows',learn:'Tool boundaries, safe diagnostics, Kubernetes concepts and approval flows.',architecture:'Operator question → read-only tools → cluster evidence → suggested checks → human decision.'},
  {title:'MCP-Enabled DevOps Agent',tag:'MCP + DEVOPS',text:'Connect an agent to development and operations tools through a structured MCP interface.',stack:'MCP · Python · APIs · agent orchestration',learn:'MCP client/server concepts, tool descriptions, access boundaries and evaluations.',architecture:'Agent client → MCP server → approved tools → structured results → operator review.'},
  {title:'AI Vulnerability Assessment Agent',tag:'AI + SECURITY',text:'Explore a controlled workflow that organizes findings from authorized scan outputs for review.',stack:'Python · security reports · LLMs',learn:'Evidence handling, finding prioritization and keeping expert review in the loop.',architecture:'Authorized scan report → normalization → contextual triage → cited findings → security review.'},
  {title:'Multi-Agent Research Assistant',tag:'MULTI-AGENT',text:'Coordinate research, fact-checking and synthesis roles around a focused question.',stack:'Python · retrieval · agent orchestration',learn:'Task decomposition, source tracking, quality checks and clear synthesis.',architecture:'Question → research tasks → source gathering → verification → synthesized brief.'},
  {title:'Cloud Cost Optimization Assistant',tag:'CLOUD + AI',text:'Turn sample cloud usage data into explainable optimization opportunities.',stack:'Cloud billing data · Python · analytics',learn:'Cost dimensions, prioritization, recommendation quality and validation.',architecture:'Usage export → analysis → candidate recommendations → impact review → owner action.'},
  {title:'Automated Infrastructure Operations',tag:'IAC + AUTOMATION',text:'Practise a reviewable infrastructure workflow from configuration change to operational checks.',stack:'Terraform · CI/CD · monitoring',learn:'Versioned infrastructure, change review, delivery automation and verification.',architecture:'Configuration change → review → CI checks → controlled apply → health signals.'},
]

export const faqs = [
  {q:'Can beginners join?',a:'Yes. The learning path starts with fundamentals and adds practical skills step by step. Course prerequisites vary; review the course page for details.'},
  {q:'Do I need to know programming already?',a:'Not for every program. Python familiarity is recommended for AI agent programs; the DevOps and cloud pathways start with core concepts.'},
  {q:'Which language is used to teach?',a:'Bengali and English can both be used to make difficult ideas easier to understand.'},
  {q:'Will training be in a classroom or online?',a:'The learning mode is being finalized. Contact KACEA to discuss your preference; the demo format is awaiting confirmation.'},
  {q:'Are practical labs included?',a:'Yes. Courses are designed around demonstrations, guided exercises, troubleshooting and proposed engineering projects.'},
  {q:'How long does each course take?',a:'Duration has not been finalized. Contact the academy for current course planning.'},
  {q:'What are the course fees?',a:'Fees are available on request. Please enquire for current details.'},
  {q:'How can I register for the demo?',a:'Use the registration form on the January 2027 demo page. Timing, venue, delivery mode and final availability are awaiting confirmation.'},
  {q:'Will I receive a certificate?',a:'Certificate details have not been confirmed. Please ask the academy for current information.'},
  {q:'Is job placement guaranteed?',a:'No placement or employment outcome is guaranteed. Training focuses on building practical engineering skills.'},
]
