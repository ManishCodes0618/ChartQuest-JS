import { viteSingleFile } from "vite-plugin-singlefile";
export default { plugins: [viteSingleFile()], esbuild: { jsx: "automatic" } };
