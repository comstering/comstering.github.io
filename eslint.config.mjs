import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  { ignores: ["out/**", "out-live/**", ".next/**", "public/_img/**", "playwright-report/**", "playwright-report-live/**", "test-results/**", "cowork/**", ".claude/**", "next-env.d.ts"] },
];

export default eslintConfig;
