/// <reference types="vite/client" />
declare module "virtual:assets" {
  /** Every model below public/, for example "models/Animals_T/cow.glb". */
  export const files: string[];
  /** Full path of public/ on this computer. Empty in a build. */
  export const diskRoot: string;
}
