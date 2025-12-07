import * as pdfjsLib from 'pdfjs-dist/webpack';
import mammoth from 'mammoth';

// Configure PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export const extractTextFromFile = async (file) => {
  const fileType = file.type;
  const fileName = file.name.toLowerCase();

  try {
    // Handle PDF files
    if (fileType === 'application/pdf' || fileName.endsWith('.pdf')) {
      return await extractTextFromPDF(file);
    }
    
    // Handle DOCX files
    if (fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || fileName.endsWith('.docx')) {
      return await extractTextFromDOCX(file);
    }
    
    // Handle plain text files
    if (fileType === 'text/plain' || fileName.endsWith('.txt')) {
      return await extractTextFromTXT(file);
    }
    
    throw new Error('Unsupported file type. Please upload PDF, DOCX, or TXT files.');
  } catch (error) {
    console.error('File extraction error:', error);
    throw new Error(error.message || 'Failed to extract text from file');
  }
};

const extractTextFromPDF = async (file) => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    
    let fullText = '';
    
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map(item => item.str).join(' ');
      fullText += pageText + '\n';
    }
    
    if (!fullText.trim()) {
      throw new Error('No text found in PDF. The PDF might be scanned or image-based.');
    }
    
    return fullText.trim();
  } catch (error) {
    throw new Error(`PDF extraction failed: ${error.message}`);
  }
};

const extractTextFromDOCX = async (file) => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    
    if (!result.value.trim()) {
      throw new Error('No text found in DOCX file.');
    }
    
    return result.value.trim();
  } catch (error) {
    throw new Error(`DOCX extraction failed: ${error.message}`);
  }
};

const extractTextFromTXT = async (file) => {
  try {
    const text = await file.text();
    
    if (!text.trim()) {
      throw new Error('Text file is empty.');
    }
    
    return text.trim();
  } catch (error) {
    throw new Error(`Text file reading failed: ${error.message}`);
  }
};