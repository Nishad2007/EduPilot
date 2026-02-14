import Link from 'next/link'
import { AlertTriangle, ExternalLink, CheckCircle } from 'lucide-react'

export default function SetupErrorPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Error Card */}
        <div className="glass-card rounded-2xl p-8 border border-red-500/20">
          <div className="flex items-start gap-4 mb-6">
            <div className="p-3 rounded-full bg-red-500/20 border border-red-500/30">
              <AlertTriangle className="h-8 w-8 text-red-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white mb-2">
                Setup Required
              </h1>
              <p className="text-slate-300">
                Your environment variables are not configured yet.
              </p>
            </div>
          </div>

          {/* Error Details */}
          <div className="bg-slate-800/50 rounded-lg p-4 mb-6 border border-slate-700">
            <p className="text-red-400 font-mono text-sm">
              Error: Invalid supabaseUrl - Must be a valid HTTP or HTTPS URL
            </p>
          </div>

          {/* Setup Steps */}
          <div className="space-y-4 mb-8">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <span className="text-blue-400">🚀</span>
              Quick Fix - 3 Steps:
            </h2>

            <div className="space-y-3">
              {/* Step 1 */}
              <div className="flex gap-3 p-4 bg-slate-800/30 rounded-lg border border-slate-700/50">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold text-sm">
                  1
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-white mb-1">Get Supabase Credentials</h3>
                  <p className="text-sm text-slate-400 mb-2">
                    Go to Supabase Dashboard → Settings → API
                  </p>
                  <a
                    href="https://supabase.com/dashboard"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Open Supabase Dashboard
                  </a>
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex gap-3 p-4 bg-slate-800/30 rounded-lg border border-slate-700/50">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold text-sm">
                  2
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-white mb-1">Update .env.local File</h3>
                  <p className="text-sm text-slate-400 mb-2">
                    Replace these values in your .env.local file:
                  </p>
                  <div className="bg-slate-900/50 rounded p-3 font-mono text-xs text-slate-300 overflow-x-auto">
                    <div className="text-green-400"># Copy your actual values from Supabase Dashboard</div>
                    <div className="text-yellow-400">NEXT_PUBLIC_SUPABASE_URL</div>=https://xxxxx.supabase.co
                    <br />
                    <div className="text-yellow-400">NEXT_PUBLIC_SUPABASE_ANON_KEY</div>=eyJhbGci...
                  </div>
                </div>
              </div>

              {/* Step 3 */}
              <div className="flex gap-3 p-4 bg-slate-800/30 rounded-lg border border-slate-700/50">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold text-sm">
                  3
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-white mb-1">Restart Development Server</h3>
                  <p className="text-sm text-slate-400 mb-2">
                    Stop the server (Ctrl+C) and restart:
                  </p>
                  <div className="bg-slate-900/50 rounded p-3 font-mono text-xs text-slate-300">
                    npm run dev
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Help */}
          <div className="border-t border-slate-700 pt-6">
            <h3 className="text-sm font-semibold text-white mb-3">📖 Detailed Instructions</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <CheckCircle className="h-4 w-4 text-green-400" />
                <span>See <code className="text-blue-400">SETUP_INSTRUCTIONS.md</code> for step-by-step guide</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <CheckCircle className="h-4 w-4 text-green-400" />
                <span>See <code className="text-blue-400">QUICK_START_DATABASE.md</code> for database setup</span>
              </div>
            </div>
          </div>

          {/* Demo Option */}
          <div className="mt-6 p-4 bg-purple-500/10 border border-purple-500/30 rounded-lg">
            <p className="text-sm text-purple-300">
              💡 <strong>Just want to see the UI?</strong> Open <code className="text-purple-200">tmp_rovodev_dashboard_demo.html</code> in your browser for a static demo (no backend required).
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-4 text-center text-sm text-slate-500">
          Need help? Check the documentation or visit{' '}
          <a
            href="https://supabase.com/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 hover:text-blue-300"
          >
            Supabase Docs
          </a>
        </div>
      </div>
    </div>
  )
}
