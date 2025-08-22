import { Platform } from 'react-native';
import * as Tesseract from 'tesseract.js';

export const performOcr = async (imageData) => {
  try {
    console.log('Starting Tesseract recognition with image data length:', imageData.length);
    const result = await Tesseract.recognize(imageData, 'eng', {
      logger: (m) => console.log('Tesseract Progress:', m),
      workerPath: typeof Platform.OS !== 'undefined' && Platform.OS === 'web' ? '/tesseract/worker.min.js' : undefined,
      corePath: typeof Platform.OS !== 'undefined' && Platform.OS === 'web' ? '/tesseract/tesseract-core.wasm.js' : undefined,
    });
    console.log('Tesseract result:', result.data.text);
    return result.data.text || null;
  } catch (e) {
    console.error('OCR error:', e);
    throw new Error(`OCR processing failed: ${e.message}`);
  }
};