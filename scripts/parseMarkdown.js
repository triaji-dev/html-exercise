const fs = require('fs');
const path = require('path');

// Baca file markdown
const readMarkdownFile = (filePath) => {
  if (!fs.existsSync(filePath)) {
    console.error(`File not found: ${filePath}`);
    return '';
  }
  return fs.readFileSync(filePath, 'utf-8');
};

// Generate W3Schools link berdasarkan topic
const generateW3SchoolsLink = (topic, questionText) => {
  const topicMappings = {
    'Basic Tags': 'html_basic.asp',
    'Text Formatting': 'html_formatting.asp', 
    'Tables': 'html_tables.asp',
    'Forms': 'html_forms.asp',
    'Images & Links': 'html_images.asp',
    'Attributes': 'html_attributes.asp',
    'Semantic HTML': 'html5_semantic_elements.asp',
    'Lists': 'html_lists.asp'
  };
  
  const baseUrl = 'https://www.w3schools.com/html/';
  return baseUrl + (topicMappings[topic] || 'html_basic.asp');
};

// Parse questions dari QUESTIONS.md
const parseQuestions = (content) => {
  const questions = [];
  const lines = content.split('\n');
  let currentLevel = '';
  let currentQuestion = null;
  let optionCount = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Deteksi level (## BEGINNER LEVEL, ## INTERMEDIATE LEVEL, etc.)
    if (line.startsWith('## ')) {
      currentLevel = line.replace('## ', '').toLowerCase().replace(' level', '');
    }

    // Deteksi nomor pertanyaan (lines starting with number + period)
    if (/^\d+\./.test(line.trim())) {
      if (currentQuestion) {
        questions.push(currentQuestion);
      }
      const questionNum = line.match(/^(\d+)\./)[1];
      currentQuestion = {
        number: parseInt(questionNum),
        level: currentLevel,
        text: line.replace(/^\d+\.\s*/, '').trim(),
        options: []
      };
      optionCount = 0;
    } else if (currentQuestion && /^\s{4}/.test(line) && optionCount < 4) {
      // Deteksi opsi (following 4 indented lines)
      currentQuestion.options.push(line.trim());
      optionCount++;
    }
  }

  if (currentQuestion) {
    questions.push(currentQuestion);
  }

  return questions;
};

// Parse answers dari ANSWERS.md
const parseAnswers = (content) => {
  const answers = {};
  const lines = content.split('\n');
  let currentLevel = '';

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.startsWith('## ')) {
      currentLevel = line.replace('## ', '').toLowerCase().replace(' level', '');
    }

    // Deteksi answer dengan bold markdown **answer**
    if (/^\d+\.\s*\*\*/.test(line.trim())) {
      const questionNum = line.match(/^(\d+)\./)[1];
      const answerMatch = line.match(/\*\*(.*?)\*\*/);
      if (answerMatch) {
        const answer = answerMatch[1];
        answers[`${currentLevel}_${questionNum}`] = answer;
      }
    }
  }

  return answers;
};

// Infer topic dari keywords dengan analisis grup 10 pertanyaan
const inferTopic = (questions) => {
  const keywords = {
    'Basic Tags': ['html', 'head', 'body', 'meta', 'title', 'doctype', 'stand', 'markup'],
    'Text Formatting': ['strong', 'em', 'bold', 'italic', 'underline', 'mark', 'format', 'text'],
    'Tables': ['table', 'tr', 'td', 'th', 'thead', 'tbody', 'tfoot', 'colspan', 'rowspan'],
    'Forms': ['form', 'input', 'textarea', 'select', 'button', 'label', 'submit', 'field'],
    'Images & Links': ['img', 'src', 'href', 'link', 'anchor', 'alt', 'image', 'hyperlink'],
    'Attributes': ['class', 'id', 'style', 'data', 'attribute', 'value', 'property'],
    'Semantic HTML': ['header', 'nav', 'main', 'footer', 'article', 'section', 'aside', 'semantic'],
    'Lists': ['ul', 'ol', 'li', 'list', 'item', 'dl', 'dt', 'dd', 'ordered', 'unordered']
  };

  // Analisis setiap grup dalam level
  const text = questions.map(q => q.text.toLowerCase()).join(' ');
  let bestMatch = 'Basic Tags';
  let maxMatches = 0;

  for (const [topic, kws] of Object.entries(keywords)) {
    const matches = kws.filter(kw => text.includes(kw)).length;
    if (matches > maxMatches) {
      maxMatches = matches;
      bestMatch = topic;
    }
  }

  return bestMatch;
};

// Main execution
const main = () => {
  try {
    console.log('🚀 Starting markdown parsing...');
    
    // Baca file markdown
    const questionsContent = readMarkdownFile('QUESTIONS.md');
    const answersContent = readMarkdownFile('ANSWERS.md');

    if (!questionsContent || !answersContent) {
      console.error('❌ Failed to read markdown files');
      process.exit(1);
    }

    const questions = parseQuestions(questionsContent);
    const answers = parseAnswers(answersContent);

    console.log(`📊 Parsed ${questions.length} questions and ${Object.keys(answers).length} answers`);

    const questionBank = [];
    let questionId = 1;

    // Group questions by level dan assign topics per 10 questions
    const levels = ['beginner', 'intermediate', 'advanced'];
    
    for (const level of levels) {
      const levelQuestions = questions.filter(q => q.level === level);
      
      // Process dalam grup 10 pertanyaan untuk topic inference
      for (let i = 0; i < levelQuestions.length; i += 10) {
        const group = levelQuestions.slice(i, Math.min(i + 10, levelQuestions.length));
        const topic = inferTopic(group);
        
        for (const q of group) {
          const answerKey = `${q.level}_${q.number}`;
          const correctAnswer = answers[answerKey] || q.options[0] || '';

          questionBank.push({
            id: `${q.level.charAt(0)}${String(questionId).padStart(3, '0')}`,
            level: q.level,
            topic: topic,
            question: q.text,
            options: q.options,
            correctAnswer: correctAnswer,
            w3schoolLink: generateW3SchoolsLink(topic, q.text)
          });

          questionId++;
        }
      }
    }

    // Save ke public/questionBank.json (sesuai PROMPT.md)
    const publicDir = path.join(__dirname, '../public');
    if (!fs.existsSync(publicDir)) {
      fs.mkdirSync(publicDir, { recursive: true });
    }
    
    const outputPath = path.join(publicDir, 'questionBank.json');
    fs.writeFileSync(outputPath, JSON.stringify(questionBank, null, 2));

    console.log(`✅ Generated ${questionBank.length} questions in ${outputPath}`);
    
    // Log summary by level and topic
    const summary = questionBank.reduce((acc, q) => {
      if (!acc[q.level]) acc[q.level] = {};
      if (!acc[q.level][q.topic]) acc[q.level][q.topic] = 0;
      acc[q.level][q.topic]++;
      return acc;
    }, {});
    
    console.log('📋 Summary by level and topic:');
    Object.entries(summary).forEach(([level, topics]) => {
      console.log(`  ${level.toUpperCase()}:`);
      Object.entries(topics).forEach(([topic, count]) => {
        console.log(`    - ${topic}: ${count} questions`);
      });
    });

  } catch (error) {
    console.error('❌ Error parsing markdown:', error);
    process.exit(1);
  }
};

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = { main, parseQuestions, parseAnswers, inferTopic };