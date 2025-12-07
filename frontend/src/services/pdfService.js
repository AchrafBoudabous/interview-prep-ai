import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';

// Set worker from node_modules
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

export const extractTextFromPDF = async (file) => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    
    let fullText = '';
    
    // Extract text from each page
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map(item => item.str).join(' ');
      fullText += pageText + '\n';
    }
    
    return fullText.trim();
  } catch (error) {
    console.error('Error extracting text from PDF:', error);
    throw new Error('Failed to extract text from PDF. Please ensure the file is a valid PDF.');
  }
};

export const extractTextFromWord = async (file) => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value.trim();
  } catch (error) {
    console.error('Error extracting text from Word:', error);
    throw new Error('Failed to extract text from Word document. Please ensure the file is a valid .docx file.');
  }
};

export const extractTextFromJSON = async (file) => {
  try {
    const text = await file.text();
    const jsonData = JSON.parse(text);
    
    // Try to extract meaningful text from JSON
    // Support common resume JSON structures
    let extractedText = '';
    
    if (typeof jsonData === 'string') {
      return jsonData;
    }
    
    // Common JSON resume formats
    if (jsonData.resume || jsonData.cv) {
      extractedText = JSON.stringify(jsonData.resume || jsonData.cv, null, 2);
    } else {
      extractedText = JSON.stringify(jsonData, null, 2);
    }
    
    return extractedText.trim();
  } catch (error) {
    console.error('Error extracting text from JSON:', error);
    throw new Error('Failed to parse JSON file. Please ensure the file contains valid JSON.');
  }
};

export const extractTextFromTxt = async (file) => {
  try {
    const text = await file.text();
    return text.trim();
  } catch (error) {
    console.error('Error reading text file:', error);
    throw new Error('Failed to read text file.');
  }
};

export const extractTextFromFile = async (file) => {
  const fileExtension = file.name.split('.').pop().toLowerCase();
  
  switch (fileExtension) {
    case 'pdf':
      return await extractTextFromPDF(file);
    case 'docx':
    case 'doc':
      return await extractTextFromWord(file);
    case 'json':
      return await extractTextFromJSON(file);
    case 'txt':
      return await extractTextFromTxt(file);
    default:
      throw new Error(`Unsupported file format: .${fileExtension}`);
  }
};