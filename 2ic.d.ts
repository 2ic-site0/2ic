export interface TwoICShortenInputItem {
  url: string;
  label?: string;
}

export interface TwoICCustomAds {
  scriptSrc?: string;
  smartlinkUrl?: string;
  smartlinkTitle?: string;
}

export interface TwoICResult {
  ok: true;
  code: string;
  token: string;
  shortUrl: string;
  directUrl: string;
}

export interface TwoICBioStyle {
  bgColor?: string;
  cardColor?: string;
  textColor?: string;
  btnBg?: string;
  btnText?: string;
  pattern?: 'dots' | 'solid';
  avatarShape?: 'rounded' | 'circle' | 'square';
  btnRadius?: 'sharp' | 'soft' | 'wide';
  btnLayout?: 'list' | 'grid';
  shadowMode?: 'hard' | 'flat';
  align?: 'center' | 'right';
  font?: 'cairo' | 'cabinet' | 'mono';
}

export interface TwoICBioOptions {
  displayName: string;
  handle?: string;
  subtitle?: string;
  bio?: string;
  avatarUrl?: string;
  verified?: boolean;
  style?: TwoICBioStyle;
  links: Array<string | TwoICShortenInputItem>;
  customAds?: TwoICCustomAds;
}

export interface TwoICSDK {
  readonly version: string;
  readonly adsRedirectUrl: string;
  shorten(
    input: string | Array<string | TwoICShortenInputItem>,
    customAds?: TwoICCustomAds,
  ): Promise<TwoICResult>;
  createBioPage(options: TwoICBioOptions): Promise<TwoICResult>;
}

export declare const version: string;
export declare const adsRedirectUrl: string;
export declare const shorten: TwoICSDK['shorten'];
export declare const createBioPage: TwoICSDK['createBioPage'];

declare const TwoIC: TwoICSDK;
export default TwoIC;

declare global {
  interface Window {
    TwoIC: TwoICSDK;
  }
}
