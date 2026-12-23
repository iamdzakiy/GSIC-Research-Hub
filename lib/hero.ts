// The home intro plays once per session. Kept apart from HeroIntro (a client file) so the server layout gets the real string.
export const HERO_FLAG = "gsic_hero_played";
/** Runs before first paint (see app/layout.tsx) so a returning visitor never sees the intro start. */
export const HERO_SCRIPT = `try{if(sessionStorage.getItem("${HERO_FLAG}"))document.documentElement.setAttribute("data-hero-played","1")}catch(e){}`;
