// resume/job.jsx
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// ── Full technical skill keyword list ──
const TECH_SKILL_KEYWORDS = [
  // Programming Languages
  'Python','C++','C#','Java','JavaScript','TypeScript','R','Go','Rust','Swift',
  'Kotlin','PHP','Ruby','Scala','MATLAB','Perl','Shell','Bash',
  // Note: plain "C" matched separately below
  // Web
  'HTML','CSS','React','Angular','Vue','Node.js','Express','Django','Flask',
  'FastAPI','Spring','Bootstrap','Tailwind','Next.js','Nuxt',
  // Databases
  'MySQL','PostgreSQL','MongoDB','SQLite','Redis','Firebase','Oracle',
  'DynamoDB','Cassandra','MariaDB',
  // ML / DL
  'Logistic Regression','Linear Regression','Decision Trees','Random Forest',
  'SVM','KNN','PCA','CNN','RNN','LSTM','GRU','LightGBM','XGBoost',
  'Gradient Boosting','Naive Bayes','K-Means','DBSCAN',
  'Reinforcement Learning','Transfer Learning','BERT','GPT','Transformer',
  'Machine Learning','Deep Learning',
  // NLP & Gen AI
  'NLP','NLTK','SpaCy','BiLSTM','Retrieval Augmented Generation','RAG',
  'Large Language Models','LLMs','AI Agents','Knowledge Graphs','LangChain',
  'Hugging Face','Word2Vec','GloVe','Sentiment Analysis',
  // Frameworks & Libraries
  'TensorFlow','Keras','PyTorch','OpenCV','Seaborn','Scikit-learn',
  'NumPy','Pandas','Matplotlib','SciPy','Plotly','Statsmodels',
  // Cloud & DevOps
  'AWS','Azure','GCP','Google Cloud','Docker','Kubernetes','Git',
  'GitHub','GitLab','Jenkins','Terraform','Linux','Unix',
  // Data & BI
  'Power BI','Tableau','Spark','Hadoop','Kafka','Airflow','ETL','Big Data',
  // Other Tools
  'Jupyter','REST API','GraphQL','Microservices','API',
];

// Extract raw text from PDF binary
const extractTextFromPDF = (file) => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const binary = e.target.result;
      let text = '';
      for (let i = 0; i < binary.length; i++) {
        const code = binary.charCodeAt(i);
        if (code >= 32 && code <= 126) text += binary[i];
        else if (code === 10 || code === 13) text += ' ';
      }
      resolve(text);
    };
    reader.readAsBinaryString(file);
  });
};

// Match skills from extracted text
const matchSkillsFromText = (text) => {
  const found = [];

  // Handle plain "C" as a language carefully (avoid matching inside words)
  if (/\bC\b/.test(text) && !found.includes('C')) found.push('C');

  TECH_SKILL_KEYWORDS.forEach((skill) => {
    const escaped = skill.replace(/[+.()\[\]]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    if (regex.test(text) && !found.includes(skill)) {
      found.push(skill);
    }
  });

  return found;
};

// Try to extract candidate name from top of resume text
const extractName = (text) => {
  const chunks = text.split(/\s{3,}|\|/).map(l => l.trim()).filter(l => l.length > 2 && l.length < 60);
  for (const chunk of chunks.slice(0, 30)) {
    if (/^[A-Z][a-z]+(\s[A-Z][a-z]+){1,3}$/.test(chunk)) return chunk;
  }
  return '';
};

const UploadPage = () => {
  const [fileName, setFileName]   = useState(null);
  const [fileSize, setFileSize]   = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [analyzed, setAnalyzed]   = useState(false);
  const [skills, setSkills]       = useState([]);
  const [loading, setLoading]     = useState(false);
  const [userName, setUserName]   = useState('');
  const [errorMsg, setErrorMsg]   = useState('');
  const [currentUser, setCurrentUser] = useState(null);
  const fileInputRef = useRef(null);
  const fileRef      = useRef(null);
  const navigate     = useNavigate();

  // Check if user is logged in on component mount
  useEffect(() => {
    const user = localStorage.getItem('currentUser');
    if (!user) {
      // Redirect to login if not logged in
      navigate('/');
    } else {
      setCurrentUser(JSON.parse(user));
    }
  }, [navigate]);

  const handleFile = (file) => {
    if (!file) return;
    setFileName(file.name);
    setFileSize((file.size / (1024 * 1024)).toFixed(1));
    setAnalyzed(false);
    setSkills([]);
    setErrorMsg('');
    fileRef.current = file;
  };

  const handleFileInput  = (e) => handleFile(e.target.files[0]);
  const handleDrop       = (e) => { e.preventDefault(); setIsDragging(false); handleFile(e.dataTransfer.files[0]); };
  const handleDragOver   = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave  = ()  => setIsDragging(false);

  const handleRemoveFile = () => {
    setFileName(null); setFileSize(null);
    setAnalyzed(false); setSkills([]); setErrorMsg('');
    fileRef.current = null;
    if (fileInputRef.current) fileInputRef.current.value = '';
    // Clear localStorage when file is removed
    localStorage.removeItem('userSkills');
    localStorage.removeItem('userName');
    localStorage.removeItem('resumeText');
  };

  const handleAnalyze = async () => {
    if (!fileRef.current) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const text = await extractTextFromPDF(fileRef.current);
      // Store the raw resume text for profile parsing
      localStorage.setItem('resumeText', text);
      
      const detectedSkills = matchSkillsFromText(text);
      const detectedName = extractName(text);

      if (detectedSkills.length === 0) {
        setErrorMsg('No technical skills detected. Make sure your resume is a text-based PDF (not a scanned image).');
      } else {
        setSkills(detectedSkills);
        setUserName(detectedName);
        // Save to localStorage for My Jobs page
        localStorage.setItem('userSkills', JSON.stringify(detectedSkills));
        localStorage.setItem('userName', detectedName);
      }
      setAnalyzed(true);
    } catch (err) {
      setErrorMsg('Failed to read the file. Please upload a valid PDF.');
      setAnalyzed(true);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSkill = () => {
    const skill = prompt('Enter a new skill:');
    if (skill?.trim()) {
      const newSkills = [...skills, skill.trim()];
      setSkills(newSkills);
      localStorage.setItem('userSkills', JSON.stringify(newSkills));
    }
  };

  const handleSignOut = () => {
    // Clear all user data from localStorage
    localStorage.removeItem('currentUser');
    localStorage.removeItem('userSkills');
    localStorage.removeItem('userName');
    localStorage.removeItem('resumeText');
    localStorage.removeItem('users'); // Optional: remove all users if you want to clear signup data
    
    // Redirect to login page
    navigate('/');
  };

  // Don't render anything while checking authentication
  if (!currentUser) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-100">

      {/* ── Navbar ── */}
      <nav className="bg-white border-b border-gray-200 px-10 flex items-center justify-between h-16">
        <div className="text-xl font-bold text-blue-900 tracking-tight">Executive Editorial</div>
        <div className="flex gap-9 items-center">
          <button onClick={() => navigate('/')}    className="text-gray-500 font-medium text-sm hover:text-blue-600 transition-colors">Home</button>
          <button onClick={() => navigate('/apply')} className="text-gray-500 font-medium text-sm hover:text-blue-600 transition-colors">My Jobs</button>
          <button onClick={() => navigate('/job')} className="text-blue-600 font-semibold text-sm border-b-2 border-blue-600 pb-0.5">Upload</button>
          <button onClick={() => navigate('/profile')} className="text-gray-500 font-medium text-sm">Profile</button>
        </div>
        <button 
          onClick={handleSignOut}
          className="bg-white text-gray-700 font-medium text-sm px-4 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 hover:text-red-600 transition-colors"
        >
          Sign Out
        </button>
      </nav>

      {/* ── Main Content ── */}
      <div className="max-w-6xl mx-auto px-10 py-16 flex gap-14 items-start">

        {/* Left Panel */}
        <div className="w-64 flex-shrink-0 pt-2">
          <p className="text-xs font-bold tracking-widest text-teal-700 uppercase mb-3">Career Engine</p>
          <h2 className="text-4xl font-black text-gray-900 leading-tight mb-5">Curate Your Professional Identity.</h2>
          <p className="text-gray-500 text-sm leading-relaxed mb-8">
            Our AI-driven editorial parser identifies high-impact keywords and technical proficiencies
            to align your profile with executive-level opportunities.
          </p>
          <div className="bg-gray-200 rounded-xl p-5">
            <p className="font-bold text-gray-800 text-sm mb-2">Precision Parsing</p>
            <p className="text-gray-500 text-xs leading-relaxed">
              Accepted formats: PDF. Max file size 10MB. High-resolution scanning enabled.
            </p>
          </div>
        </div>

        {/* Right Panel */}
        <div className="flex-1">

          {/* Upload Box */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 mb-6">

            {/* Drop Zone */}
            <div
              onDrop={handleDrop} onDragOver={handleDragOver} onDragLeave={handleDragLeave}
              onClick={() => fileInputRef.current?.click()}
              className={`flex flex-col items-center justify-center py-14 rounded-xl border-2 border-dashed cursor-pointer transition-all mb-6
                ${isDragging ? 'border-blue-400 bg-blue-50' : 'border-gray-200 bg-gray-50 hover:border-blue-300 hover:bg-blue-50'}`}
            >
              <input ref={fileInputRef} type="file" className="hidden" accept=".pdf" onChange={handleFileInput} />
              <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mb-5">
                <svg className="w-7 h-7 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414A1 1 0 0121 9.414V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <p className="text-gray-900 font-semibold text-lg mb-1">Drag and drop your resume</p>
              <p className="text-gray-500 text-sm">or <span className="text-blue-600 font-semibold">browse your files</span></p>
            </div>

            {/* File Row */}
            {fileName && (
              <div className="flex items-center justify-between bg-gray-100 rounded-xl px-5 py-4 mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-white border border-gray-200 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414A1 1 0 0121 9.414V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-gray-900 font-semibold text-sm">{fileName}</p>
                    <p className="text-gray-400 text-xs">{fileSize} MB • Complete</p>
                  </div>
                </div>
                <button onClick={handleRemoveFile} className="text-gray-400 hover:text-gray-600 text-xl font-light">×</button>
              </div>
            )}

            {/* Analyze Button */}
            <button
              onClick={handleAnalyze}
              disabled={!fileName || loading}
              className={`w-full py-4 rounded-xl font-bold text-base tracking-wide transition-all
                ${fileName && !loading ? 'bg-blue-700 hover:bg-blue-800 text-white cursor-pointer' : 'bg-blue-300 text-white cursor-not-allowed'}`}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Analyzing Resume...
                </span>
              ) : 'Analyze Professional Profile'}
            </button>

            {errorMsg && <p className="text-red-500 text-sm mt-4 text-center">{errorMsg}</p>}
          </div>

          {/* ── Detected Skills ── */}
          {analyzed && skills.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-xl font-bold text-gray-900">Detected Skills</h3>
                <span className="flex items-center gap-1.5 bg-teal-50 border border-teal-200 text-teal-700 text-xs font-bold tracking-widest uppercase px-3 py-1.5 rounded-full">
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  98% Match Integrity
                </span>
              </div>
              <p className="text-gray-400 text-sm mb-6">Immediate feedback from our parsing engine</p>

              <div className="grid grid-cols-4 gap-3 mb-6">
                {skills.map((skill, i) => (
                  <div key={i} className="flex items-center justify-between bg-white border border-gray-200 rounded-xl px-4 py-3 group">
                    <span className="text-gray-800 font-semibold text-sm truncate pr-2">{skill}</span>
                    <button
                      onClick={() => {
                        const newSkills = skills.filter((_, idx) => idx !== i);
                        setSkills(newSkills);
                        localStorage.setItem('userSkills', JSON.stringify(newSkills));
                      }}
                      className="w-4 h-4 rounded-full bg-gray-200 hover:bg-red-100 flex items-center justify-center flex-shrink-0 transition-colors"
                      title="Remove skill"
                    >
                      <span className="text-gray-400 hover:text-red-500 text-xs leading-none">×</span>
                    </button>
                  </div>
                ))}
                <button
                  onClick={handleAddSkill}
                  className="flex items-center justify-between bg-white border border-gray-200 rounded-xl px-4 py-3 hover:bg-gray-50 transition-colors"
                >
                  <span className="text-blue-600 font-semibold text-sm">Add New</span>
                  <span className="text-blue-600 font-bold text-base leading-none">+</span>
                </button>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6 text-gray-500" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
                  </svg>
                </div>
                <div>
                  <p className="text-gray-900 font-semibold text-sm">Analysis complete for {userName || currentUser?.name || 'you'}</p>
                  <p className="text-gray-400 text-xs">Profile updated with {skills.length} technical competencies detected.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UploadPage;