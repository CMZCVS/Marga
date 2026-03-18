# MARGA - Managed automated Request Guidance Application

Date: 02‑05‑2026
Department: TCS Dev Team MX
Location: Querétaro

🙏 TEAM
    Software Architect: Carlos A. Mendivil Zepeda
    Full‑Stack Software Developer: Ivan Ponce López
    Software Developer: Guillermo Becerra Domínguez
    Software Developer: Rachell Hernández Galindo
    Software Developer: Kevin Trejo Martínez


🃏 PROTOTYPE OVERVIEW 
    Application Name: MARGA (मार्ग)
    MARGA means “path” in Sanskrit.
    Its acronym stands for Managed Automated Request Guidance Application.
    This name represents the structured path users will follow while also serving as a cultural nod to the heritage of TCS.
    This project will be divided into two main apps.
        Marga: FlowMaster -- Admin tool for creating, editing and managing flows
        Marga: Pathfinder -- Guided executor for helpdesk/agents


🎯 OBJECTIVE 
    MARGA is designed to streamline account‑verification workflows for the IT Service Center Team.
    It will provide:
        An interactive verification flowchart
        A summary generator
        A responsive, intuitive UI for troubleshooting
        An Administrator version to edit, update or delete flows
        It will read and create encrypted JSON files accordingly to provide extra security  
    
    Core Goal: Active Directory password reset workflows without manual errors.
    Future scope: Support for PingID, VIP Access, manager escalations, Symmantec, etc.


✨ MAIN CONCEPT FEATURES
    Dynamic Verification Flow:
        Binary (yes/no) decision trees guiding agents setp-by-step

    Ticket Summary Generator:
        compiles user data + verification steps -> copy-paste ready for ServiceNow/tickets

    Visual Flow editing (FlowMaster):
        Mermaid-powered flowchart editor with live preview
        on future enhancements, mermaid will be replaced by React Flow
    
    Encrypted Flow Files (.enc):
        Flows stored as encrypted JSON for offline use and security

    Responsive Design:
        Built to operate efficiently on both desktop and mobile devices.

    Progress Tracking:
        Visually displays current step and flow progress.

🛠️ CURRENT TECH STACK -- PROTOTYPE
    HTML – Application structure (app.html)
    CSS – Responsive, modern UI (style.css)
    JavaScript – Flow logic, state management, interaction handling (script.js)


🛠️ REQUESTED TECH STACK -- MVP
    Frontend:
        React.js + React Flow (for advance diagram editing)
    Backend / Core: 
        Rust via tauri (lightweight, secure desktop apps)
    Encryption:
        AES-GCM (256-bit) - symmetric encryption for flow files
    Version Control: 
        GitHub
    Build / CLI:
        Node.js v18+

==================================================================================
📂PROJECT CURRENT STRUCTURE
|
|──📂 docs
|   ├── README.txt                    # You are here!
|──📂 FlowMaster                     # Main Admin app
|   ├── 📂 assets
|   |    |── 📂 css
|   |    |    |── dashboard.css       # main dashboard styles file
|   |    |    |── floweditor.css      # flow editor styles file
|   |    |    |── flowmanager.css     # flow manager style file
|   |    |── 📂 js
|   |    |    |── dashboard.js        # main dashboard javascript file
|   |    |    |── flowEditor.js       # flow editor javascript file
|   |    |    |── flowmanager.js      # flow manager javascript file
|   |    |    |── mermaid.min.js      # mermaid API minimum javascript file
|   ├── 📂 img 
|   ├── 📂 pages
|   |    |── dashboard.html           # main dashboard html file
|   |    |── Flow_Editor.html         # flow editor html file
|   |    |── Flow_manager.html        # flow manager html file
|──📂 Pathfinder                     # Main User app
|   ├── 📂 assets
|   |    |── 📂 css
|   |    |    |── style.css           # Styling for UI components
|   |    |── 📂 js
|   |    |    |── flowcharts.js       # Flowchart logic and event handling
|   |    |    |── workflow.js         # note taking configuration and features
|   |    |    |── ticketSummary.js    # features, ticket filling and stuff
|   ├── 📂 pages
|   |    |── app.html                 # Main HTML layout for pathfinder
|──📂 shared
|   ├── 📂 img
==================================================================================

🚀 Getting Started (PROTOTYPE).

Prerequisites:
Any modern web browser (Chrome, Edge, Firefox)
No server required — runs locally

Installation:
Clone th repository
Open app.html or dashboard.html in your browser.

DISCLAIIMER: 
This is only a PROTOTYPE, no actual functionality or data is either stored, created or saved!
all data is sample data hardcoded in the current project. No real storage, authentication or encryption is implemented yet.

🔍 HOW MARGA PATHFINDER WORKS?

    Start Verification
        * The system begins with the Standard Verification flow.
    Answer Questions
        * Click YES or NO to proceed through steps.
    Generate Summary
        * Fill in ticket details and click Copy Summary.
    Reset Flow
        * Use the Reset Flow button to restart the process.

🔍 HOW MARGA FLOWMASTER WORKS?

    Main dashboard will show up
        * only functional button is manage, manage will send user into flowmanager
    Flow manager listing
        * only fucntional button is Edit, this will send user into flow editor
    Flow Editor 
        * this shows an IDEA on how the MVP and PoC will work accordingly
        * using the API of Mermaid, we will be able to edit and see a flowchart being edit
            THIS IS ONLY A SIMULATION ON HOW THE APP WILL WORK IN THE FUTURE 

SYSTEM ARCHITECTURE. TWO MODULES 

1. MARGA Pathfinder (End User)
    ✓ Interactive flowcharts based on binary questions
    ✓ Dynamic field auto‑completion
    ✓ Ensures process compliance
    ✓ Copy‑to‑clipboard completion
    ✓ Clean, intuitive user interface

2. MARGA FlowMaster (Administrator)
    ✓ Creation of custom verification flows
    ✓ No‑code editing and updating
    ✓ Centralized process management
    ✓ Version control
    ✓ Multiple workflows based on operational needs

4. TCS & CVS Collaboration Model

📅 Visual Representation

     [TATA/TCS]                  [CVS]
         │                         │
         │ Develops &              │ Owns all data &
         │ Maintains               │ Approves changes
         │                         │
         └──────────────[ MARGA ]──────────────┘
                           │
                ┌──────────┴──────────┐
                │                     │
             Pathfinder             FlowMaster


✨ Benefits of This Architecture
For CVS
    Total control of organizational data
    Encrypted data handling for security
    TCS implements changes only after formal approval
    Clear separation of responsibilities


KEY BENEFITS 
    For CVS
        ✓ Reduces poorly‑formed or incomplete tickets
        ✓ Standardizes processes across teams
        ✓ Full control over workflow definitions
        ✓ Guaranteed data protection
        ✓ Flexibility to update workflows anytime

    For End Users
        ✓ Guided, simplified verification process
        ✓ Fewer mistakes and fewer ticket rejections
        ✓ Saves time
        ✓ No need to memorize complex procedures

    For TATA/TCS
        ✓ Scalable, maintainable solution
        ✓ Easy onboarding for new team members
        ✓ Capability for future analytics and metrics


COPYRIGHT AND OWNERSHIP NOTICE

Copyright © 2026 Carlos Andres Mendivil Zepeda and Tata Consultancy Services (TCS)

All rights reserved.

The concepts, designs, architecture, code, documentation, and intellectual property developed for the MARGA project (Managed Automated Request Guidance Application), including but not limited to the prototype, source code, user interface, flow logic, encryption approach, and related materials, are the original work of 
Carlos A. Mendivil Zepeda (software Architect & Primary Author) and are owned jointly by:

- Ivan Ponce Lopez
- Guillermo Becerra Dominguez
- Rachell Hernandez Galindo
- Kevin Trejo Martinez
- Tata Consultancy Services (TCS), as the employing organization and project sponsor

This project was developed within the scope of employment at TCS Dev Team MX. Any use, reproduction, modification, distribution, or commercial exploitation of this work, in whole or in part, requires prior written authorization from TCS and/or the individual creator.

Unauthorized use is strictly prohibited and may result in legal action.

For licensing inquiries, permissions, or collaboration requests, please contact:
- TCS Legal/IP Department
- Carlos A. Mendivil Zepeda (via internal TCS channels)

Last Update 02‑05‑2026‑2026