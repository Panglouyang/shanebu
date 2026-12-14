import { defineConfig } from 'vite';

// base 用相对路径，打包结果放到任何子目录（itch.io、Artifact）都能直接打开
export default defineConfig({
  base: './',
});
