// resume/profile.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const ProfilePage = () => {
  const navigate = useNavigate();
  const [resumeText, setResumeText] = useState('');
  const [skills, setSkills] = useState([]);
  const [userName, setUserName] = useState('');
  const [atsScore, setAtsScore] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pdfFile, setPdfFile] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const fileInputRef = useRef(null);

  // Check if user is logged in on component mount
  useEffect(() => {
    const user = localStorage.getItem('currentUser');
    if (!user) {
      navigate('/');
    } else {
      setCurrentUser(JSON.parse(user));
      loadUserData();
    }
  }, [navigate]);

  const loadUserData = () => {
    const storedResumeText = localStorage.getItem('resumeText');
    const storedSkills = localStorage.getItem('userSkills');
    const storedUserName = localStorage.getItem('userName');
    const storedAtsScore = localStorage.getItem('atsScore');

    if (storedResumeText) {
      setResumeText(storedResumeText);
    }
    if (storedSkills) {
      setSkills(JSON.parse(storedSkills));
    }
    if (storedUserName) {
      setUserName(storedUserName);
    }
    if (storedAtsScore) {
      setAtsScore(parseInt(storedAtsScore));
    }

    // Check if there's a stored PDF file (from previous upload)
    const storedPdf = localStorage.getItem('resumePdf');
    if (storedPdf) {
      setPdfFile(storedPdf);
    }
  };

  const handleSignOut = () => {
    // Clear all user data from localStorage
    localStorage.removeItem('currentUser');
    localStorage.removeItem('userSkills');
    localStorage.removeItem('userName');
    localStorage.removeItem('resumeText');
    localStorage.removeItem('resumePdf');
    localStorage.removeItem('atsScore');
    
    // Redirect to login page
    navigate('/');
  };

  // Function to open ResumeGo ATS checker
  const openResumeGoChecker = () => {
    setLoading(true);
    // Open ResumeGo ATS checker in a new tab
    window.open('https://www.resumego.net/resume-checker/', '_blank');
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  };

  // Get ATS score color based on value
  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score) => {
    if (score >= 80) return 'bg-green-100';
    if (score >= 60) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  // Function to upload new resume
  const handleResumeUpload = (event) => {
    const file = event.target.files[0];
    if (file && file.type === 'application/pdf') {
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64Pdf = e.target.result;
        setPdfFile(base64Pdf);
        localStorage.setItem('resumePdf', base64Pdf);
        
        // Also extract text from PDF for ATS calculation
        extractTextFromPDF(file).then(text => {
          setResumeText(text);
          localStorage.setItem('resumeText', text);
          
          // Extract skills from text
          const detectedSkills = matchSkillsFromText(text);
          const detectedName = extractName(text);
          
          if (detectedSkills.length > 0) {
            setSkills(detectedSkills);
            localStorage.setItem('userSkills', JSON.stringify(detectedSkills));
          }
          if (detectedName) {
            setUserName(detectedName);
            localStorage.setItem('userName', detectedName);
          }
          
          // Reset ATS score when new resume is uploaded
          setAtsScore(null);
          localStorage.removeItem('atsScore');
        });
      };
      reader.readAsDataURL(file);
    } else {
      alert('Please upload a valid PDF file');
    }
  };

  // Extract text from PDF (same as job.jsx)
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

  // Skill keywords list (same as job.jsx)
  const TECH_SKILL_KEYWORDS = [
    'Python', 'C++', 'C#', 'Java', 'JavaScript', 'TypeScript', 'R', 'Go', 'Rust', 'Swift',
    'Kotlin', 'PHP', 'Ruby', 'Scala', 'MATLAB', 'Perl', 'Shell', 'Bash',
    'HTML', 'CSS', 'React', 'Angular', 'Vue', 'Node.js', 'Express', 'Django', 'Flask',
    'FastAPI', 'Spring', 'Bootstrap', 'Tailwind', 'Next.js', 'Nuxt',
    'MySQL', 'PostgreSQL', 'MongoDB', 'SQLite', 'Redis', 'Firebase', 'Oracle',
    'DynamoDB', 'Cassandra', 'MariaDB', 'Machine Learning', 'Deep Learning',
    'TensorFlow', 'Keras', 'PyTorch', 'OpenCV', 'Seaborn', 'Scikit-learn',
    'NumPy', 'Pandas', 'Matplotlib', 'SciPy', 'Plotly', 'Statsmodels',
    'AWS', 'Azure', 'GCP', 'Google Cloud', 'Docker', 'Kubernetes', 'Git',
    'GitHub', 'GitLab', 'Jenkins', 'Terraform', 'Linux', 'Unix',
    'Power BI', 'Tableau', 'Spark', 'Hadoop', 'Kafka', 'Airflow', 'ETL', 'Big Data',
    'Jupyter', 'REST API', 'GraphQL', 'Microservices', 'API'
  ];

  const matchSkillsFromText = (text) => {
    const found = [];
    if (/\bC\b/.test(text) && !found.includes('C')) found.push('C');
    TECH_SKILL_KEYWORDS.forEach((skill) => {
      const escaped = skill.replace(/[+.()[\]]/g, '\\$&');
      const regex = new RegExp(`\\b${escaped}\\b`, 'i');
      if (regex.test(text) && !found.includes(skill)) {
        found.push(skill);
      }
    });
    return found;
  };

  const extractName = (text) => {
    const chunks = text.split(/\s{3,}|\|/).map(l => l.trim()).filter(l => l.length > 2 && l.length < 60);
    for (const chunk of chunks.slice(0, 30)) {
      if (/^[A-Z][a-z]+(\s[A-Z][a-z]+){1,3}$/.test(chunk)) return chunk;
    }
    return '';
  };

  // Format date for display
  const getCurrentDate = () => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date().toLocaleDateString(undefined, options);
  };

  // Don't render anything while checking authentication
  if (!currentUser) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar - Same as job.jsx */}
      <nav className="bg-white border-b border-gray-200 px-10 flex items-center justify-between h-16">
        <div className="text-xl font-bold text-blue-900 tracking-tight">Executive Editorial</div>
        <div className="flex gap-9 items-center">
          <button onClick={() => navigate('/')} className="text-gray-500 font-medium text-sm hover:text-blue-600 transition-colors">Home</button>
          <button onClick={() => navigate('/apply')} className="text-gray-500 font-medium text-sm hover:text-blue-600 transition-colors">My Jobs</button>
          <button onClick={() => navigate('/job')} className="text-gray-500 font-medium text-sm hover:text-blue-600 transition-colors">Upload</button>
          <button onClick={() => navigate('/profile')} className="text-blue-600 font-semibold text-sm border-b-2 border-blue-600 pb-0.5">Profile</button>
        </div>
        <button 
          onClick={handleSignOut}
          className="bg-white text-gray-700 font-medium text-sm px-4 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 hover:text-red-600 transition-colors"
        >
          Sign Out
        </button>
      </nav>

      {/* Main Content - Profile Layout */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Profile Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Professional Profile</h1>
          <p className="text-gray-500 mt-1">View and manage your resume and ATS compatibility score</p>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* LEFT COLUMN - Resume Display Section */}
          <div className="space-y-6">
            {/* Resume Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="border-b border-gray-200 px-6 py-4 bg-gray-50">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">Your Resume</h2>
                  <button
                    onClick={() => fileInputRef.current.click()}
                    className="text-sm bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                    </svg>
                    Upload New
                  </button>
                  <input ref={fileInputRef} type="file" accept=".pdf" className="hidden" onChange={handleResumeUpload} />
                </div>
              </div>
              
              <div className="p-6">
                {pdfFile ? (
                  <div className="border border-gray-200 rounded-xl overflow-hidden bg-gray-50">
                    {/* PDF Preview */}
                    <div className="bg-gray-100 px-4 py-2 flex items-center justify-between border-b border-gray-200">
                      <div className="flex items-center gap-2">
                        <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M20 6h-8l-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2z" />
                        </svg>
                        <span className="text-sm font-medium text-gray-700">resume_{userName || 'candidate'}.pdf</span>
                      </div>
                      <span className="text-xs text-gray-500">Uploaded {getCurrentDate()}</span>
                    </div>
                    <div className="p-4 bg-white min-h-[400px] flex items-center justify-center">
                      <embed src={pdfFile} type="application/pdf" className="w-full h-[500px] rounded-lg" />
                    </div>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center">
                    <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p className="text-gray-500 mb-2">No resume uploaded yet</p>
                    <p className="text-gray-400 text-sm mb-4">Upload your resume from the Upload page or click the button above</p>
                    <button
                      onClick={() => navigate('/job')}
                      className="text-blue-600 hover:text-blue-700 font-medium"
                    >
                      Go to Upload →
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Skills Section */}
            {skills.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Detected Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill, idx) => (
                    <span key={idx} className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN - ATS Score Section */}
          <div className="space-y-6">
            {/* ATS Score Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-900">ATS Compatibility Score</h2>
                <div className="px-3 py-1 bg-gray-100 rounded-full">
                  <span className="text-xs text-gray-600">Powered by ResumeGo</span>
                </div>
              </div>

              {loading ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mb-4"></div>
                  <p className="text-gray-500">Opening ResumeGo ATS Checker...</p>
                </div>
              ) : atsScore !== null ? (
                <>
                  {/* Circular Score Display */}
                  <div className="flex flex-col items-center mb-8">
                    <div className="relative w-48 h-48">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="96"
                          cy="96"
                          r="88"
                          stroke="#e5e7eb"
                          strokeWidth="12"
                          fill="none"
                        />
                        <circle
                          cx="96"
                          cy="96"
                          r="88"
                          stroke={atsScore >= 80 ? '#22c55e' : atsScore >= 60 ? '#eab308' : '#ef4444'}
                          strokeWidth="12"
                          fill="none"
                          strokeDasharray={`${2 * Math.PI * 88}`}
                          strokeDashoffset={`${2 * Math.PI * 88 * (1 - atsScore / 100)}`}
                          strokeLinecap="round"
                          className="transition-all duration-1000"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className={`text-5xl font-bold ${getScoreColor(atsScore)}`}>{atsScore}</span>
                        <span className="text-gray-500 text-sm">out of 100</span>
                      </div>
                    </div>
                    <div className={`mt-4 px-4 py-2 rounded-full ${getScoreBgColor(atsScore)}`}>
                      <span className={`font-semibold ${getScoreColor(atsScore)}`}>
                        {atsScore >= 80 ? 'Excellent Match' : atsScore >= 60 ? 'Good Match' : 'Needs Improvement'}
                      </span>
                    </div>
                    <button
                      onClick={openResumeGoChecker}
                      className="mt-4 text-sm text-blue-600 hover:text-blue-700 font-medium"
                    >
                      Check Score on ResumeGo →
                    </button>
                  </div>

                  {/* Score Analysis */}
                  <div className="border-t border-gray-100 pt-6">
                    <h4 className="font-medium text-gray-900 mb-4">Score Analysis</h4>
                    <div className="bg-gray-50 rounded-xl p-4">
                      <p className="text-sm text-gray-600 mb-3">
                        Your ATS score of <strong>{atsScore}</strong> indicates:
                      </p>
                      <ul className="text-sm text-gray-600 space-y-2">
                        {atsScore >= 80 ? (
                          <>
                            <li className="flex items-center gap-2">✓ Strong keyword optimization</li>
                            <li className="flex items-center gap-2">✓ Good format compatibility</li>
                            <li className="flex items-center gap-2">✓ Excellent skills match</li>
                          </>
                        ) : atsScore >= 60 ? (
                          <>
                            <li className="flex items-center gap-2">• Moderate ATS compatibility</li>
                            <li className="flex items-center gap-2">• Consider adding more industry keywords</li>
                            <li className="flex items-center gap-2">• Review formatting suggestions</li>
                          </>
                        ) : (
                          <>
                            <li className="flex items-center gap-2">⚠ Low keyword density detected</li>
                            <li className="flex items-center gap-2">⚠ Format may not be ATS-friendly</li>
                            <li className="flex items-center gap-2">⚠ Consider restructuring your resume</li>
                          </>
                        )}
                      </ul>
                    </div>
                  </div>

                  {/* Improvement Tips */}
                  <div className="mt-6 p-4 bg-blue-50 rounded-xl">
                    <div className="flex items-start gap-3">
                      <svg className="w-5 h-5 text-blue-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <div>
                        <p className="text-sm font-medium text-blue-900">How to improve your ATS score</p>
                        <ul className="text-xs text-blue-700 mt-2 space-y-1">
                          <li>• Use standard section headings (Experience, Education, Skills)</li>
                          <li>• Include keywords from the job description</li>
                          <li>• Avoid graphics, tables, and columns that ATS cannot parse</li>
                          <li>• Submit your resume as a .docx or .pdf file</li>
                          <li>• Use a simple, clean format without complex formatting</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-500 mb-4">No ATS score available</p>
                  <button
                    onClick={openResumeGoChecker}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2 rounded-lg transition-colors"
                    disabled={!resumeText}
                  >
                    Check ATS Score on ResumeGo
                  </button>
                  {!resumeText && (
                    <p className="text-xs text-gray-400 mt-3">Upload your resume first to check ATS score</p>
                  )}
                </div>
              )}
            </div>

            {/* Profile Information Card */}
            {userName && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Profile Information</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Candidate Name</p>
                      <p className="font-medium text-gray-900">{userName}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M20 8h-2.81c-.45-.78-1.07-1.45-1.82-1.96L17 4.41 15.59 3l-2.17 2.17C12.96 5.06 12.49 5 12 5s-.96.06-1.41.17L8.41 3 7 4.41l1.62 1.63c-.75.51-1.37 1.18-1.82 1.96H4v2h2.09c-.05.33-.09.66-.09 1v1H4v2h2v1c0 .34.04.67.09 1H4v2h2.81c1.04 1.79 2.97 3 5.19 3s4.15-1.21 5.19-3H20v-2h-2.09c.05-.33.09-.66.09-1v-1h2v-2h-2v-1c0-.34-.04-.67-.09-1H20V8z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Skills Count</p>
                      <p className="font-medium text-gray-900">{skills.length} technical skills</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;