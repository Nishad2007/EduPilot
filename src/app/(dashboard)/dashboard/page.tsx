'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/firebase/auth-context';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { 
  Users, 
  BookOpen, 
  TrendingUp, 
  Brain,
  Calendar,
  BarChart3,
  AlertCircle,
  CheckCircle,
  Sparkles,
  Award
} from 'lucide-react';
import AttendanceHeatmap from '@/components/dashboard/AttendanceHeatmap';
import ClassPerformanceChart from '@/components/dashboard/ClassPerformanceChart';
import StudentRiskIndicator from '@/components/dashboard/StudentRiskIndicator';
import AIRecommendationsPanel from '@/components/dashboard/AIRecommendationsPanel';
import DashboardStatCard from '@/components/dashboard/DashboardStatCard';
import Link from 'next/link';

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [teacher, setTeacher] = useState<any>(null);
  const [classes, setClasses] = useState<any[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      // Check if user is authenticated
      if (!authLoading && !user) {
        router.push('/login');
        return;
      }

      if (!user) return;

      try {
        // Set teacher data from authenticated user
        setTeacher({
          id: user.uid,
          email: user.email,
          name: user.displayName || 'Teacher',
        });

        // Fetch real classes from Firestore
        const classesRef = collection(db, 'classes');
        const classesQuery = query(classesRef, where('teacherId', '==', user.uid));
        const classesSnapshot = await getDocs(classesQuery);
        
        const fetchedClasses = classesSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        setClasses(fetchedClasses);
        console.log(`✅ Loaded ${fetchedClasses.length} classes from Firestore`);

        // Fetch recommendations from Firestore
        const recsRef = collection(db, 'recommendations');
        const recsQuery = query(
          recsRef,
          where('teacherId', '==', user.uid),
          where('status', '==', 'pending'),
          orderBy('createdAt', 'desc'),
          limit(5)
        );
        
        try {
          const recsSnapshot = await getDocs(recsQuery);
          const fetchedRecs = recsSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          setRecommendations(fetchedRecs);
          console.log(`✅ Loaded ${fetchedRecs.length} recommendations`);
        } catch (recError) {
          console.log('⚠️ No recommendations found or index not created yet');
          setRecommendations([]);
        }

      } catch (error) {
        console.error('❌ Error loading dashboard data:', error);
        // Set empty arrays on error
        setClasses([]);
        setRecommendations([]);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [router, user, authLoading]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-accent-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-text-secondary">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // Calculate real stats from actual data
  const totalStudents = classes?.reduce((acc, cls: any) => acc + (cls.students || 0), 0) || 0;
  const totalClasses = classes?.length || 0;
  const avgAttendance = 0; // Will be calculated from real attendance data
  const aiInsights = recommendations?.length || 0;

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="text-5xl font-bold gradient-text mb-3">
          Welcome back, {teacher?.full_name || 'Teacher'}! 👋
        </h1>
        <p className="text-xl text-text-secondary">
          Here's your classroom insights at a glance
        </p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <DashboardStatCard
          title="Total Classes"
          value={totalClasses}
          icon={<BookOpen className="h-6 w-6" />}
          gradient="from-accent-blue to-accent-cyan"
          delay={0}
          change={totalClasses === 0 ? "Create your first class" : `${totalClasses} active`}
          trend="neutral"
        />
        <DashboardStatCard
          title="Total Students"
          value={totalStudents}
          icon={<Users className="h-6 w-6" />}
          gradient="from-accent-purple to-pink-500"
          delay={0.1}
          change={totalStudents === 0 ? "Add students to classes" : `Across ${totalClasses} classes`}
          trend="neutral"
        />
        <DashboardStatCard
          title="Avg. Attendance"
          value={avgAttendance === 0 ? "0%" : `${avgAttendance}%`}
          icon={<CheckCircle className="h-6 w-6" />}
          gradient="from-semantic-success to-emerald-500"
          delay={0.2}
          change={avgAttendance === 0 ? "No attendance data yet" : "Based on recorded data"}
          trend="neutral"
        />
        <DashboardStatCard
          title="AI Insights"
          value={aiInsights}
          icon={<Sparkles className="h-6 w-6" />}
          gradient="from-semantic-warning to-semantic-danger"
          delay={0.3}
          change={aiInsights === 0 ? "No insights yet" : "Active recommendations"}
          trend="neutral"
        />
      </div>

      {/* Main Dashboard Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Attendance Heatmap */}
        <AttendanceHeatmap />

        {/* Class Performance Chart */}
        <ClassPerformanceChart />
      </div>

      {/* Student Risk & AI Recommendations */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Student Risk Indicator */}
        <StudentRiskIndicator />

        {/* AI Recommendations Panel */}
        <AIRecommendationsPanel teacherId={user?.uid || ''} />
      </div>

      {/* Generate Assessment Button - Featured */}
      <div className="glass-card fade-in">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500">
                <Brain className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-100">AI Assessment Generator</h3>
                <p className="text-slate-400">Create intelligent assessments in seconds</p>
              </div>
            </div>
          </div>
          <Link href="/dashboard/assessments/generate">
            <button className="btn btn-primary flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              Generate Assessment
            </button>
          </Link>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="glass-card fade-in">
        <h3 className="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
          <Award className="h-5 w-5 text-yellow-400" />
          Quick Actions
        </h3>
        <div className="grid gap-4 md:grid-cols-3">
          <QuickActionCard
            title="New Assessment"
            description="Create custom quizzes and tests"
            icon={<BookOpen className="h-6 w-6" />}
            href="/dashboard/assessments/new"
            gradient="from-blue-500 to-cyan-500"
          />
          <QuickActionCard
            title="Track Attendance"
            description="Record and analyze attendance"
            icon={<Calendar className="h-6 w-6" />}
            href="/dashboard/attendance"
            gradient="from-green-500 to-emerald-500"
          />
          <QuickActionCard
            title="View Analytics"
            description="Deep dive into performance data"
            icon={<BarChart3 className="h-6 w-6" />}
            href="/dashboard/analytics"
            gradient="from-purple-500 to-pink-500"
          />
        </div>
      </div>
    </div>
  )
}

function StatCard({
  title,
  value,
  icon,
  gradient,
  delay,
}: {
  title: string
  value: string | number
  icon: React.ReactNode
  gradient: string
  delay: number
}) {
  return (
    <div 
      className="glass-card-hover slide-in"
      style={{ animationDelay: `${delay}s` }}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-400">{title}</p>
          <p className="mt-2 text-4xl font-bold text-slate-100">{value}</p>
        </div>
        <div className={`rounded-xl p-4 bg-gradient-to-br ${gradient} shadow-lg`}>
          <div className="text-white">{icon}</div>
        </div>
      </div>
    </div>
  )
}

function QuickActionCard({
  title,
  description,
  icon,
  href,
  gradient,
}: {
  title: string
  description: string
  icon: React.ReactNode
  href: string
  gradient: string
}) {
  return (
    <Link href={href}>
      <div className="glass-card-hover flex items-start gap-4 cursor-pointer group">
        <div className={`rounded-lg p-3 bg-gradient-to-br ${gradient} shadow-lg group-hover:scale-110 transition-transform duration-300`}>
          <div className="text-white">{icon}</div>
        </div>
        <div>
          <h3 className="font-semibold text-slate-100 group-hover:text-blue-400 transition-colors">
            {title}
          </h3>
          <p className="mt-1 text-sm text-slate-400">{description}</p>
        </div>
      </div>
    </Link>
  )
}
