import { Platform } from 'react-native';
import * as Tesseract from 'tesseract.js';

export const performOcr = async (imageData) => {
  try {
    console.log('Starting Tesseract recognition');
    const workerOptions = {};
    if (typeof Platform.OS !== 'undefined' && Platform.OS === 'web') {
      workerOptions.workerPath = '/tesseract/worker.min.js';
      workerOptions.corePath = '/tesseract/tesseract-core.wasm.js';
    }
    const result = await Tesseract.recognize(imageData, 'eng', {
      logger: m => console.log('Progress:', m),
      ...workerOptions,
    });
    console.log('Result:', result.data.text);
    return result.data.text || null;
  } catch (e) {
    console.error('OCR error:', e);
    throw new Error(`OCR failed: ${e.message}`);
  }
};