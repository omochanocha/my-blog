/** @type {import('next').NextConfig} */
const nextConfig = {
  // lint は npm run lint と pre-commit で app/ だけにかける。ビルドでは components/ などもかかって失敗する
  eslint: { ignoreDuringBuilds: true },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.jp',
      },
    ],
  },
};

export default nextConfig;
