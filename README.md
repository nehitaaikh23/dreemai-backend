🚀 DreemAI

DreemAI is a full-stack AI-powered content creation platform that enables users to generate, edit, and share digital content using advanced AI tools.

It combines productivity tools with a social layer, allowing users to not only create but also explore and interact with content from others.

✨ Features
🧠 AI Content Tools
Blog Title Generator
Article Generator
Resume Review & Feedback (AI-powered analysis)
Image Generation
🖼️ Image Editing Tools
Background Removal
Object Removal
🌍 Community Features
View all published creations
Like and interact with creations
Explore content from other users
💳 User System & Monetization
Authentication with Clerk
Subscription-based access (Premium features)
Protected routes and feature gating
🛠️ Tech Stack
Frontend
HTML
CSS
React
Tailwind CSS
Backend
Node.js
Express.js
Database
PostgreSQL (Neon)
Authentication & Billing
Clerk
AI & Media Services
Google Gemini API (text generation)
Cloudinary (image processing & storage)
⚙️ Key Functionalities
File upload handling with Multer
PDF parsing for resume analysis
AI prompt engineering for structured outputs
Rate-limit handling and API optimization
Cloud-based media transformations
📦 Installation
git clone https://github.com/your-username/dreemai.git
cd dreemai
npm install
🔐 Environment Variables

Create a .env file in the root and add:

PORT=5000

DATABASE_URL=your_neon_db_url

CLERK_SECRET_KEY=your_clerk_secret

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

GEMINI_API_KEY=your_gemini_key
▶️ Run Locally
npm run dev
🚧 Future Improvements
AI prompt optimization & personalization
Real-time notifications
Content recommendation system
Improved rate limiting & request queueing
Mobile responsiveness improvements
📌 Author

Built by Ebanehita Duke Aikhegbe