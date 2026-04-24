const fs = require('fs');
const pdfParse = require('pdf-parse');
const officeParser = require('officeparser');

const parseFile = async (filePath, mimetype) => {
    try {
        let text = '';
        if (mimetype === 'application/pdf') {
            const dataBuffer = fs.readFileSync(filePath);
            const data = await pdfParse(dataBuffer);
            text = data.text;
        } else if (mimetype === 'text/plain') {
            text = fs.readFileSync(filePath, 'utf8');
        } else if (
            mimetype === 'application/vnd.openxmlformats-officedocument.presentationml.presentation' ||
            mimetype === 'application/vnd.ms-powerpoint' ||
            mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ) {
            text = await officeParser.parseOfficeAsync(filePath);
        } else {
            // Fallback for unknown text-based files
            text = fs.readFileSync(filePath, 'utf8');
        }
        return text;
    } catch (error) {
        console.error(`Error parsing file ${filePath}:`, error);
        return '';
    }
};

module.exports = { parseFile };
