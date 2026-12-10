import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  experimental: { turbopackPluginRuntimeStrategy: 'forceWorkerThreads' },
};

module.exports = {
  allowedDevOrigins: ['10.144.136.254'],
}

export default nextConfig;