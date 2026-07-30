import { THEME_STORAGE_KEY } from "@/lib/theme";

// Runs before first paint to set the `.dark` class from stored/system
// preference, avoiding a flash of the wrong theme. Kept dependency-free and
// inlined into <head>.
const script = `(function(){try{var k=${JSON.stringify(
  THEME_STORAGE_KEY
)};var t=localStorage.getItem(k)||"system";var m=window.matchMedia("(prefers-color-scheme: dark)").matches;var d=t==="dark"||(t==="system"&&m);var e=document.documentElement;e.classList.toggle("dark",d);e.style.colorScheme=d?"dark":"light";}catch(_){}})();`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
