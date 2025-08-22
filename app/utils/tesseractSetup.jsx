import { Platform } from 'react-native';
import * as Tesseract from 'tesseract.js';

export const initializeTesseract = () => {
  if (typeof Platform.OS !== 'undefined' && Platform.OS === 'web') {
    // Set worker paths only for web
    Tesseract.setWorkerPath('/tesseract/worker.min.js');
    Tesseract.setCorePath('/tesseract/tesseract-core.wasm.js');
    console.log('Tesseract worker paths set for web');
  } else {
    console.log('Tesseract setup skipped for non-web platforms');
  }
  return Tesseract;
};