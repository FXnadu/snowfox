const fs = require("fs");
const path = require("path");

module.exports = function (eleventyConfig) {
  // 复制静态资源到输出目录
  eleventyConfig.addPassthroughCopy("src/assets");

  // Nunjucks 自定义过滤器
  eleventyConfig.addFilter("split", function (str, separator) {
    return str.split(separator);
  });

  eleventyConfig.addFilter("faviconDomain", function (url) {
    if (!url) return "";
    return url
      .replace(/^https?:\/\//, "")
      .replace(/\/.*$/, "")
      .replace(/^(www\.|m\.)/, "");
  });

  // 全局数据：壁纸文件列表（构建时扫描）
  eleventyConfig.addGlobalData("wallpapers", () => {
    const dir = path.join(__dirname, "src/assets/wallpapers");
    try {
      const files = fs.readdirSync(dir);
      return files
        .filter((f) => /\.(jpg|jpeg|png|webp)$/i.test(f))
        .map((f) => "/assets/wallpapers/" + f);
    } catch {
      return [];
    }
  });

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      layouts: "_layouts",
    },
  };
};
