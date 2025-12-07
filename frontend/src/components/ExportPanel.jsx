import React, { useState } from 'react';
import jsPDF from 'jspdf';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';
import { saveAs } from 'file-saver';
import Modal from './Modal';

const ExportPanel = ({ questions, metadata }) => {
  const [showModal, setShowModal] = useState(false);
  const [modalConfig, setModalConfig] = useState({});

  const needsUnicodeFont = ['Arabic', 'Hebrew', 'Hindi', 'Chinese', 'Japanese', 'Korean', 'Russian'].includes(metadata?.language);
  
  const exportToPDF = async () => {
    if (needsUnicodeFont) {
      setModalConfig({
        icon: '⚠️',
        title: 'Font Limitation Notice',
        message: `PDF export may not display ${metadata?.language} text correctly due to font limitations in the PDF library.`,
        tip: `💡 Tip: For perfect ${metadata?.language} formatting, we recommend using "Export to Word" instead. Word documents fully support Unicode and will display your content beautifully!`,
        actions: (
          <>
            <button 
              className="modal-button modal-button-secondary" 
              onClick={() => setShowModal(false)}
            >
              Cancel
            </button>
            <button 
              className="modal-button modal-button-primary" 
              onClick={() => {
                setShowModal(false);
                proceedWithPDFExport();
              }}
            >
              Export Anyway
            </button>
          </>
        )
      });
      setShowModal(true);
      return;
    }

    proceedWithPDFExport();
  };

  const proceedWithPDFExport = () => {
    const doc = new jsPDF();
    let yPosition = 20;
    const pageHeight = doc.internal.pageSize.height;
    const pageWidth = doc.internal.pageSize.width;
    const margin = 20;
    const lineHeight = 7;
    const maxWidth = pageWidth - (2 * margin);

    // Title
    doc.setFontSize(18);
    doc.setFont(undefined, 'bold');
    doc.text('Interview Q&A - Generated Questions', margin, yPosition);
    yPosition += 15;

    // Metadata
    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, margin, yPosition);
    yPosition += 7;
    doc.text(`Difficulty: ${metadata?.difficulty || 'Mixed'} | Type: ${metadata?.interviewType || 'Mixed'}`, margin, yPosition);
    yPosition += 7;
    doc.text(`Language: ${metadata?.language || 'English'} | Count: ${questions.length}`, margin, yPosition);
    yPosition += 15;

    // Questions
    questions.forEach((qa, index) => {
      // Check if we need a new page
      if (yPosition > pageHeight - 40) {
        doc.addPage();
        yPosition = 20;
      }

      // Question
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      const questionText = `Q${index + 1}: ${qa.question}`;
      const questionLines = doc.splitTextToSize(questionText, maxWidth);
      doc.text(questionLines, margin, yPosition);
      yPosition += questionLines.length * lineHeight + 3;

      // Difficulty and Type badges
      doc.setFontSize(9);
      doc.setFont(undefined, 'italic');
      doc.text(`[${qa.difficulty}] [${qa.type}]`, margin, yPosition);
      yPosition += 7;

      // Answer
      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
      const answerLines = doc.splitTextToSize(`A: ${qa.answer}`, maxWidth);
      answerLines.forEach(line => {
        if (yPosition > pageHeight - 20) {
          doc.addPage();
          yPosition = 20;
        }
        doc.text(line, margin, yPosition);
        yPosition += lineHeight;
      });

      yPosition += 10; // Space between questions
    });

    doc.save('interview-questions.pdf');
  };

  const exportToWord = async () => {
    const children = [];

    // Title
    children.push(
      new Paragraph({
        text: 'Interview Q&A - Generated Questions',
        heading: HeadingLevel.HEADING_1,
        spacing: { after: 200 }
      })
    );

    // Metadata
    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: `Generated: ${new Date().toLocaleDateString()}`, break: 1 }),
          new TextRun({ text: `Difficulty: ${metadata?.difficulty || 'Mixed'} | Type: ${metadata?.interviewType || 'Mixed'}`, break: 1 }),
          new TextRun({ text: `Language: ${metadata?.language || 'English'} | Count: ${questions.length}`, break: 1 }),
        ],
        spacing: { after: 300 }
      })
    );

    // Questions
    questions.forEach((qa, index) => {
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: `Q${index + 1}: ${qa.question}`, bold: true, size: 24 })
          ],
          spacing: { before: 200, after: 100 }
        })
      );

      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: `[${qa.difficulty}] [${qa.type}]`, italics: true, size: 18 })
          ],
          spacing: { after: 100 }
        })
      );

      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: `A: ${qa.answer}`, size: 22 })
          ],
          spacing: { after: 200 }
        })
      );
    });

    const doc = new Document({
      sections: [{
        properties: {},
        children: children
      }]
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, 'interview-questions.docx');
  };

  const exportToJSON = () => {
    const dataToExport = {
      metadata: {
        ...metadata,
        exportedAt: new Date().toISOString()
      },
      questions: questions
    };

    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    saveAs(blob, 'interview-questions.json');
  };

  return (
    <>
      <div className="export-panel">
        <h3 className="export-title">Export Questions</h3>
        <div className="export-buttons">
          <button className="export-btn pdf-btn" onClick={exportToPDF}>
            📄 Export to PDF
          </button>
          <button className="export-btn word-btn" onClick={exportToWord}>
            📝 Export to Word
          </button>
          <button className="export-btn json-btn" onClick={exportToJSON}>
            💾 Export to JSON
          </button>
        </div>
      </div>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        {...modalConfig}
      />
    </>
  );
};

export default ExportPanel;