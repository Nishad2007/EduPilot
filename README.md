# EduPilot AI 🎓🤖

> AI Teaching Co-Pilot - Intelligent classroom management and analytics platform

EduPilot AI is a comprehensive AI-powered web application designed to reduce teacher cognitive load by automating key educational tasks including attendance analytics, personalized assessment generation, learning gap detection, engagement analysis, and performance reporting.

## 🚀 Features

### Core Capabilities
- **🎯 Attendance Analytics**: Automated tracking and pattern analysis
- **📝 AI Assessment Generation**: Personalized tests and quizzes using OpenAI
- **🔍 Learning Gap Detection**: Identify student knowledge gaps automatically
- **📊 Engagement Analysis**: Track and visualize student participation
- **📈 Performance Reporting**: Comprehensive analytics with interactive charts
- **🧠 Pedagogical Recommendations**: AI-driven teaching strategies

### Technical Features
- **Teacher-Only Authentication**: Secure login via Supabase Auth
- **Real-time Data**: PostgreSQL database with Supabase
- **AI Integration**: OpenAI GPT-4 for intelligent features
- **Responsive Design**: Modern UI with Tailwind CSS
- **Interactive Charts**: Recharts for data visualization

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend**: Node.js API routes
- **Database**: Supabase (PostgreSQL)
- **AI**: OpenAI API (GPT-4)
- **Charts**: Recharts
- **Auth**: Supabase Auth

## 📋 Prerequisites

- Node.js 18.17.0 or higher
- npm or yarn
- Supabase account
- OpenAI API key

## 🔧 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd edupilot-ai
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   - Copy `.env.example` to `.env.local`
   - Fill in your credentials:
     ```env
     NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
     SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
     OPENAI_API_KEY=your_openai_api_key
     ```

4. **Set up Supabase database**
   - Run the SQL schema located in `supabase/schema.sql`
   - This creates all necessary tables and relationships

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   - Navigate to [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
edupilot-ai/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── (auth)/            # Authentication pages
│   │   ├── (dashboard)/       # Protected dashboard pages
│   │   ├── api/               # API routes
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Home page
│   ├── components/            # React components
│   │   ├── ui/               # Reusable UI components
│   │   ├── dashboard/        # Dashboard-specific components
│   │   └── charts/           # Chart components
│   ├── lib/                  # Utility libraries
│   │   ├── supabase/        # Supabase client
│   │   ├── openai/          # OpenAI integration
│   │   └── utils/           # Helper functions
│   ├── types/               # TypeScript type definitions
│   └── styles/              # Global styles
├── supabase/                # Supabase configuration
│   └── schema.sql          # Database schema
├── public/                 # Static assets
└── package.json           # Dependencies
```

## 🗄️ Database Schema

The application uses the following main tables:
- `teachers` - Teacher profiles and credentials
- `classes` - Class information
- `students` - Student records
- `attendance` - Attendance tracking
- `assessments` - Generated assessments
- `assessment_results` - Student test results
- `learning_gaps` - Identified knowledge gaps
- `engagement_metrics` - Student engagement data
- `recommendations` - AI-generated teaching recommendations

## 🔐 Authentication

EduPilot AI uses Supabase Authentication with teacher-only access:
- Teachers can sign up and log in
- Protected routes require authentication
- Session management via Supabase Auth helpers

## 🤖 AI Features

### Assessment Generation
- Creates personalized quizzes based on topic and difficulty
- Generates multiple choice, short answer, and essay questions
- Aligned with learning objectives

### Learning Gap Detection
- Analyzes assessment results
- Identifies patterns in student performance
- Suggests targeted interventions

### Pedagogical Recommendations
- AI-powered teaching strategies
- Personalized to class performance
- Evidence-based suggestions

## 📊 Analytics & Reporting

- **Attendance Trends**: Visualize patterns over time
- **Performance Metrics**: Track class and individual progress
- **Engagement Insights**: Monitor participation levels
- **Comparative Analysis**: Compare across classes and periods

## 🚢 Deployment

### Vercel (Recommended)
1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Other Platforms
The application can be deployed to any platform supporting Next.js 14:
- AWS Amplify
- Netlify
- Railway
- Self-hosted

## 🤝 Contributing

Contributions are welcome! Please follow these steps:
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For support, please open an issue in the GitHub repository or contact the development team.

## 🙏 Acknowledgments

- OpenAI for GPT-4 API
- Supabase for backend infrastructure
- Next.js team for the amazing framework
- All contributors to this project

---

Built with ❤️ for educators worldwide
