//require("dotenv").config();

export default ({ config }) => ({
  ...config,
  extra: {
    USDA_FDC_API_KEY: process.env.USDA_FDC_API_KEY ?? 'DEMO_KEY',
  },
});
