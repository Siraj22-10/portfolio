# Siraj's Data Science Portfolio

Welcome to my personal portfolio repository! This website showcases my journey as a 3rd-year CSE AI & Machine Learning student at Vellore Institute of Technology (VIT), Chennai. It serves as a central hub for my projects, learning roadmap, and contact information.

## 🚀 Overview

This is a modern, responsive, and interactive static portfolio website built without heavy frameworks to ensure lightning-fast performance and clean code.

**Live Demo:** [Deployed on Vercel](#) *(Link will be added after deployment)*

## ✨ Key Features

- **Dynamic Projects Showcase:** An interactive mockup code editor that lets you swap between projects (EDA Pipeline, Query Optimizer, GenAI Router) to view their status, descriptions, and code snippets.
- **Learning Roadmap Timeline:** A visual representation of my academic journey and technical milestones, updated dynamically as I progress.
- **Glassmorphic UI Design:** A premium, dark-themed user interface featuring glass-like transparency, micro-animations, and a dynamic mesh gradient background.
- **Fully Functional Contact Form:** Built-in contact form that simulates a backend submission and sends emails directly to me using the **Web3Forms** API.
- **Fully Responsive & Accessible:** Optimized for all screen sizes (mobile, tablet, desktop) and passes WCAG AA contrast standards for accessibility.

## 🏗️ Architecture

Here is a simplified view of how the portfolio operates and handles interactions:

```mermaid
graph TD
    %% Define Styles
    classDef frontend fill:#1e1e1e,stroke:#3b82f6,stroke-width:2px,color:#fff;
    classDef backend fill:#10b981,stroke:#047857,stroke-width:2px,color:#fff;
    classDef external fill:#8b5cf6,stroke:#6d28d9,stroke-width:2px,color:#fff;

    %% Nodes
    User([👤 Visitor]) --> UI
    
    subgraph Frontend Application
        UI[index.html<br/>UI Structure]:::frontend
        Style[style.css<br/>Glassmorphism & Animations]:::frontend
        Logic[script.js<br/>Interactivity & Routing]:::frontend
        
        UI --- Style
        UI --- Logic
    end

    %% Interactions
    Logic -->|Simulated Tabs| Editor[Interactive Code Viewer]
    Logic -->|Form Submission via Fetch API| API[Web3Forms API Endpoint]:::backend
    
    %% External Services
    API -->|Delivers Email| Inbox([📬 aimaker22102006@gmail.com]):::external
    UI -->|External Links| Socials([GitHub / LinkedIn]):::external
```

## 🛠️ Tech Stack

- **HTML5:** Semantic structure and layout.
- **CSS3:** Custom variables, CSS Grid/Flexbox, keyframe animations, and scrollbar styling.
- **JavaScript (Vanilla):** DOM manipulation, tabbed interfaces, dynamic toast notifications, and API requests.
- **Web3Forms:** Serverless form submission handling.

## 🏃‍♂️ Running Locally

To view or edit this portfolio on your own machine:

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Siraj22-10/portfolio.git
   cd portfolio
   ```

2. **Serve the files:**
   You can use any local web server. For example, with Python:
   ```bash
   python -m http.server 8080
   ```
   
3. **Open in Browser:**
   Navigate to `http://localhost:8080` to see the site running locally.

## 📫 Contact

Feel free to reach out for collaborations or just to say hi!
- **Email:** aimaker22102006@gmail.com
- **LinkedIn:** [Siraj SK](https://www.linkedin.com/in/siraj-sk-19272041a?utm_source=share_via&utm_content=profile&utm_medium=member_android)
