module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    plugins: [
      [
        "module-resolver",
        {
          root: ["./"],
          alias: {
            "@": "./",
            "@/src": "./src",
            "@/components": "./src/components",
            "@/screens": "./src/screens",
            "@/hooks": "./src/hooks",
            "@/services": "./src/services",
            "@/stores": "./src/stores",
            "@/types": "./src/types",
            "@/constants": "./src/constants",
            "@/i18n": "./src/i18n",
            "@/assets": "./assets"
          }
        }
      ]
    ]
  };
};
