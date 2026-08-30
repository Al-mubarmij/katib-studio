/**
 * The site's own light/dark handling.
 *
 * The app has one of these already (apps/studio/index.html) and it is NOT imported:
 * the app's themes are the product's own named themes (Ink and Paper) read from the
 * app's preference store, while the site has two plain appearances and its own
 * storage key. Sharing the key would make a reader's marketing-site preference
 * silently change their workspace theme, which is not something a website should do.
 * The SHAPE is taken from the app — a small try/catch that stamps the root element
 * before first paint — because that is the in-house idiom for this exact problem.
 *
 * Why the site ships a toggle at all: every comparable marketing site measured
 * carries one, and a marketing page is read in different light, and on different
 * devices, than the workspace it advertises.
 *
 * Three states, not two. An explicit choice stamps `data-theme` on <html> and always
 * wins; with nothing stamped, `prefers-color-scheme` decides. tokens.css defines all
 * three cases, so a reader who never touches the control still gets their OS
 * appearance.
 */

export const THEME_STORAGE_KEY = 'katibstudio.theme'

export type ThemeChoice = 'light' | 'dark' | 'system'

/**
 * The first-paint script, inlined into <head> ahead of any stylesheet so the right
 * appearance is painted on the first frame rather than flashing the wrong one.
 *
 * It is a STRING because it has to be inlined (`is:inline`) rather than bundled — a
 * deferred module runs after paint, which is the whole failure this prevents.
 * Keeping it here rather than typed into the layout gives the storage key exactly one
 * definition, shared with the toggle.
 *
 * A blocked or corrupt store falls through to no stamp, which is the `system` case —
 * the same "paint the default" behaviour the app's own script has.
 */
export const THEME_INIT_SCRIPT = `try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`
