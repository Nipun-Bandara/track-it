import type { NextConfig } from "next";

// Static export: the build is plain HTML/JS/CSS in `out/` that any static host can serve.
// There is no server — all data is kept on the device.
const nextConfig: NextConfig = {
  output: "export",
};

export default nextConfig;
