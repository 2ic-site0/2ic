import './2ic.js';

const TwoIC = (typeof window !== 'undefined' ? window : globalThis).TwoIC;

export const version = TwoIC.version;
export const shorten = TwoIC.shorten;
export const createBioPage = TwoIC.createBioPage;
export const adsRedirectUrl = TwoIC.adsRedirectUrl;
export default TwoIC;
