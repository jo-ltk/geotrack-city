/*
  The header and the dashboard are siblings, so the header asks the dashboard to select an asset
  through a window event instead of shared state.
*/
const FOCUS_ASSET_EVENT = "geotrack:focus-asset";

export function requestAssetFocus(id: string) {
  window.dispatchEvent(new CustomEvent<string>(FOCUS_ASSET_EVENT, { detail: id }));
}

export function onAssetFocusRequest(handler: (id: string) => void) {
  const listener = (event: Event) => handler((event as CustomEvent<string>).detail);
  window.addEventListener(FOCUS_ASSET_EVENT, listener);
  return () => window.removeEventListener(FOCUS_ASSET_EVENT, listener);
}
