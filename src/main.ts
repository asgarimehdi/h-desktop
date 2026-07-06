import { Webview, SizeHint } from "jsr:@webview/webview@0.9.0";
import { join, dirname } from "https://deno.land/std/path/mod.ts";

const API = Deno.env.get("API_BASE_URL") || "http://h-dashboard.test/api";

// Find HTML file
const selfDir = dirname(Deno.execPath());
let htmlPath = join(selfDir, "dashboard.html");
if (!await Deno.stat(htmlPath).then(() => true).catch(() => false)) {
  htmlPath = join(Deno.cwd(), "src", "dashboard.html");
}

let html = await Deno.readTextFile(htmlPath);
html = html.replace("__API_BASE__", API);

const tmpDir = Deno.env.get("TEMP") || Deno.env.get("TMP") || "C:\\Windows\\Temp";
const finalPath = join(tmpDir, "h-dashboard.html");
await Deno.writeTextFile(finalPath, html);

console.log("HTML: " + finalPath);
console.log("API:  " + API);

const wv = new Webview(true);
wv.title = "H-Dashboard";
wv.size = { width: 1000, height: 700, hint: SizeHint.NONE };
wv.navigate("file:///" + finalPath.replace(/\\/g, "/"));
wv.run();
