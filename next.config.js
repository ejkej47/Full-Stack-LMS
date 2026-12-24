/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: __dirname,
  turbopack: { root: __dirname },
  async redirects() {
    return [{ source: '/kursevi', destination: '/courses', permanent: false }];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'wslshkalwiruolpvsdgu.supabase.co', // Tvoj Supabase hostname iz slike baze
        port: '',
        pathname: '/storage/v1/object/public/Course-assets/**', // Dozvoljavamo pristup samo 'course-assets' bucket-u
      },
    ],
  },
};

module.exports = nextConfig;
