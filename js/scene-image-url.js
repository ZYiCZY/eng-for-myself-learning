// Prefer verified derivatives of the original approved Figma artwork.
import {SCENE_IMAGE_MAP} from './scene-image-manifest.js';
export function sceneImageURL(src){if(typeof src!=='string')return src;const key=src.split('?')[0];return SCENE_IMAGE_MAP[key]||src;}
