import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as D from './trees.ts';
window.THREE = { ...T, GLTFLoader };
// Daraxtlar "Toza ferma" loyihasidan olindi
window.DARAXT = { GROW: D.GROW, sprig: D.sprig, needles: D.needles, strands: D.strands, barkTexture: D.barkTexture };
