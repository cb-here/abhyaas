import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath: process.env.BASEPATH ?? '',
  reactStrictMode: true
}

export default nextConfig
