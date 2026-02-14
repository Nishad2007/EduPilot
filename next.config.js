/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: [],
  },
  // Server Actions are enabled by default in Next.js 14+
  // No experimental flag needed
  
  // Fix for Firebase/undici compatibility
  webpack: (config, { isServer }) => {
    if (!isServer) {
      // Don't resolve 'fs' module on the client to prevent this error on build
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        crypto: false,
      }
    }
    
    // Fix for undici parse error with private fields
    config.module.rules.push({
      test: /\.m?js$/,
      type: 'javascript/auto',
      resolve: {
        fullySpecified: false,
      },
    })
    
    return config
  },
  
  // Transpile Firebase packages (Next.js 13.1+)
  transpilePackages: ['firebase', 'firebase-admin'],
  
  // Experimental features for better compatibility
  experimental: {
    esmExternals: 'loose',
  },
}

module.exports = nextConfig
