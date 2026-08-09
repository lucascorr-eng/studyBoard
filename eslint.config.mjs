import nextCoreWebVitals from "eslint-config-next/core-web-vitals";

const eslintConfig = [
  {
    ignores: [".next/**", ".next-*/**", "playwright-report/**", "test-results/**"],
  },
  ...nextCoreWebVitals,
];

export default eslintConfig;
