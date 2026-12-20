"use strict";

// Standalone PbPb preferences; never read or write the other explorers' keys.
const preferenceRoot=document.documentElement;
const preferenceUrl=new URL(location.href);
const pbThemes=["dark","light","blue","copper","paper","graphite"];
const pbThemeKey="lhc-explorer.personal.pbTheme";
let savedPbTheme;
try { savedPbTheme=localStorage.getItem(pbThemeKey); } catch {}
const preferences={
  theme:[preferenceUrl.searchParams.get("pbTheme"),preferenceUrl.searchParams.get("theme"),savedPbTheme].find(t=>pbThemes.includes(t))||"dark",
  language:preferenceUrl.searchParams.get("lang")==="en"?"en":"ko",
  animation:preferenceUrl.searchParams.get("animation")==="realistic"?"realistic":"optimized"
};
const appLocale=preferences.language==="en"?"en-US":"ko-KR";
preferenceRoot.dataset.theme=preferences.theme;
preferenceRoot.lang=preferences.language;

function tr(message, ...values) {
  const key = typeof message === "string" ? message
    : message.map((part, index) => part + (index < values.length ? `{${index}}` : "")).join("");
  const text = preferences.language === "en" ? englishTranslations[key] ?? key : key;
  return values.length === 0 ? text : text.replace(/\{(\d+)\}/g, (_, index) => String(values[Number(index)]));
}

function translateDocument() {
  if (preferences.language !== "en") return;
  const elements = document.querySelectorAll("[aria-label], [title], [alt], [placeholder]");
  for (const element of elements) {
    for (const name of ["aria-label", "title", "alt", "placeholder"]) {
      const value = element.getAttribute(name);
      if (value) element.setAttribute(name, tr(value));
    }
  }
  const nodes = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
  while (nodes.nextNode()) {
    const node = nodes.currentNode;
    const raw = node.nodeValue;
    if (!/[가-힣]/.test(raw) || node.parentElement.closest('script, style, [translate="no"]')) continue;
    const key = raw.trim().replace(/\s+/g, " ");
    const translation = tr(key);
    if (translation === key) continue;
    const leading = translation.startsWith(" ") ? "" : raw.match(/^\s*/)[0];
    node.nodeValue = leading + translation + raw.match(/\s*$/)[0];
  }
}


document.addEventListener("DOMContentLoaded",()=>{
  translateDocument();
  const theme=byId("pbTheme");
  const names=en?["Dark","Light","Deep blue","Copper","Paper","Graphite"]:["다크","밝은 테마","딥 블루","코퍼","페이퍼","그래파이트"];
  pbThemes.forEach((key,i)=>theme.add(new Option(names[i],key)));
  theme.value=preferences.theme;
  theme.setAttribute("aria-label",lang("PbPb 테마","PbPb theme"));
  const language=byId("languageLink"), mode=byId("modeLink");
  language.textContent=en?"한국어":"EN";
  language.hreflang=en?"ko":"en";
  const realistic=preferences.animation==="realistic";
  mode.textContent=realistic?lang("개념도 보기","Schematic"):lang("슬롯 보기","Slot view");
  const links=()=>{
    const url=new URL(location.href);
    url.searchParams.set("lang",language.hreflang);
    language.href=url.href;
    const view=new URL(location.href);
    view.searchParams.set("animation",realistic?"optimized":"realistic");
    mode.href=view.href;
    document.querySelector('meta[name="theme-color"]').content=themeStyles.getPropertyValue("--background").trim();
  };
  addEventListener("hashchange",links);
  links();
  theme.onchange=()=>{
    preferenceRoot.dataset.theme=preferences.theme=theme.value;
    try { localStorage.setItem(pbThemeKey,theme.value); } catch {}
    const url=new URL(location.href);
    url.searchParams.set("pbTheme",theme.value);
    try { history.replaceState(null,"",url); } catch {}
    links();
    window.dispatchEvent(new Event("palettechange"));
  };
  byId("studyLink").textContent=lang("출처","Sources");
  byId("studyLink").onclick=e=>{
    e.preventDefault();
    byId("info").click();
  };
});
