// search/apply.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const ApplyPage = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userSkills, setUserSkills] = useState([]);
  const [userName, setUserName] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showCategories, setShowCategories] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  // Company Categories with real career links
  const companyCategories = {
    '🏛️ Government / PSU': {
      companies: ['TCS', 'Infosys', 'Wipro', 'HCL Technologies', 'Tech Mahindra'],
      links: {
        'TCS': 'https://www.tcs.com/careers',
        'Infosys': 'https://www.infosys.com/careers',
        'Wipro': 'https://careers.wipro.com',
        'HCL Technologies': 'https://www.hcltech.com/careers',
        'Tech Mahindra': 'https://careers.techmahindra.com'
      }
    },
    '🌍 MNC India': {
      companies: ['Accenture', 'Capgemini', 'IBM', 'Cognizant', 'Oracle', 'Microsoft', 'Google', 'Amazon'],
      links: {
        'Accenture': 'https://www.accenture.com/in-en/careers',
        'Capgemini': 'https://www.capgemini.com/careers',
        'IBM': 'https://www.ibm.com/careers',
        'Cognizant': 'https://www.cognizant.com/careers',
        'Oracle': 'https://www.oracle.com/careers',
        'Microsoft': 'https://careers.microsoft.com',
        'Google': 'https://careers.google.com',
        'Amazon': 'https://www.amazon.jobs'
      }
    },
    '🚀 Unicorn Startups': {
      companies: ['Razorpay', 'PhonePe', 'CRED', 'BrowserStack', 'Postman', 'Freshworks', 'Swiggy', 'Zomato', 'Groww', 'Zerodha'],
      links: {
        'Razorpay': 'https://razorpay.com/careers',
        'PhonePe': 'https://www.phonepe.com/careers',
        'CRED': 'https://careers.cred.club',
        'BrowserStack': 'https://www.browserstack.com/careers',
        'Postman': 'https://www.postman.com/careers',
        'Freshworks': 'https://www.freshworks.com/careers',
        'Swiggy': 'https://careers.swiggy.com',
        'Zomato': 'https://www.zomato.com/careers',
        'Groww': 'https://groww.in/careers',
        'Zerodha': 'https://zerodha.com/careers'
      }
    },
    '💊 Pharma & Healthcare': {
      companies: ['Apollo Hospitals', '1mg', 'Practo', 'PharmEasy', 'Innovaccer'],
      links: {
        'Apollo Hospitals': 'https://careers.apollohospitals.com',
        '1mg': 'https://www.1mg.com/careers',
        'Practo': 'https://www.practo.com/careers',
        'PharmEasy': 'https://pharmeasy.in/careers',
        'Innovaccer': 'https://innovaccer.com/careers'
      }
    },
    '🏦 Fintech & Banking': {
      companies: ['Paytm', 'MobiKwik', 'Pine Labs', 'BillDesk', 'Juspay', 'Perfios', 'Slice', 'Jupiter', 'Niyo'],
      links: {
        'Paytm': 'https://paytm.com/careers',
        'MobiKwik': 'https://www.mobikwik.com/careers',
        'Pine Labs': 'https://www.pinelabs.com/careers',
        'BillDesk': 'https://www.billdesk.com/careers',
        'Juspay': 'https://juspay.in/careers',
        'Perfios': 'https://www.perfios.com/careers',
        'Slice': 'https://careers.sliceit.com',
        'Jupiter': 'https://www.jupiter.money/careers',
        'Niyo': 'https://niyo.com/careers'
      }
    },
    '🛒 E-Commerce': {
      companies: ['Flipkart', 'Myntra', 'Nykaa', 'BigBasket', 'Snapdeal', 'Meesho'],
      links: {
        'Flipkart': 'https://www.flipkartcareers.com',
        'Myntra': 'https://careers.myntra.com',
        'Nykaa': 'https://www.nykaa.com/careers',
        'BigBasket': 'https://www.bigbasket.com/careers',
        'Snapdeal': 'https://www.snapdeal.com/careers',
        'Meesho': 'https://careers.meesho.com'
      }
    },
    '📡 Telecom': {
      companies: ['Jio Platforms', 'Airtel', 'Vodafone Idea', 'Tejas Networks'],
      links: {
        'Jio Platforms': 'https://careers.jio.com',
        'Airtel': 'https://www.airtel.in/careers',
        'Vodafone Idea': 'https://www.myvi.in/careers',
        'Tejas Networks': 'https://www.tejasnetworks.com/careers'
      }
    },
    '☁️ Cloud & SaaS': {
      companies: ['Zoho', 'Freshworks', 'CleverTap', 'WebEngage', 'MoEngage', 'Exotel', 'Mindtickle'],
      links: {
        'Zoho': 'https://www.zoho.com/careers',
        'Freshworks': 'https://www.freshworks.com/careers',
        'CleverTap': 'https://clevertap.com/careers',
        'WebEngage': 'https://webengage.com/careers',
        'MoEngage': 'https://www.moengage.com/careers',
        'Exotel': 'https://exotel.com/careers',
        'Mindtickle': 'https://www.mindtickle.com/careers'
      }
    }
  };

  // Flatten all companies for easy lookup
  const allCompanies = Object.values(companyCategories).flatMap(cat => cat.companies);
  const allCompanyLinks = Object.values(companyCategories).reduce((acc, cat) => ({ ...acc, ...cat.links }), {});

  // Check if user is logged in on component mount
  useEffect(() => {
    const user = localStorage.getItem('currentUser');
    if (!user) {
      navigate('/');
    } else {
      setCurrentUser(JSON.parse(user));
      const storedSkills = localStorage.getItem('userSkills');
      const storedName = localStorage.getItem('userName');
      
      if (storedSkills) {
        const skills = JSON.parse(storedSkills);
        setUserSkills(skills);
        setUserName(storedName || 'Candidate');
        fetchJobs(skills);
      } else {
        setError('No resume found. Please upload your resume first.');
        setLoading(false);
      }
    }
  }, [navigate]);

  // Filter jobs based on job type and company category
  useEffect(() => {
    let filtered = [...jobs];
    
    if (activeFilter !== 'all') {
      if (activeFilter === 'remote') {
        filtered = filtered.filter(job => job.type?.toLowerCase() === 'remote');
      } else if (activeFilter === 'hybrid') {
        filtered = filtered.filter(job => job.type?.toLowerCase() === 'hybrid');
      } else if (activeFilter === 'fulltime') {
        filtered = filtered.filter(job => job.type?.toLowerCase() === 'full-time');
      }
    }
    
    if (selectedCategory !== 'all') {
      const companiesInCategory = companyCategories[selectedCategory]?.companies || [];
      filtered = filtered.filter(job => companiesInCategory.includes(job.company));
    }
    
    setFilteredJobs(filtered);
  }, [activeFilter, selectedCategory, jobs]);

  const handleSignOut = () => {
    // Clear all user data from localStorage
    localStorage.removeItem('currentUser');
    localStorage.removeItem('userSkills');
    localStorage.removeItem('userName');
    localStorage.removeItem('resumeText');
    
    // Redirect to login page
    navigate('/');
  };

  const fetchJobs = async (skills) => {
    setLoading(true);
    setError(null);
    
    const skillsString = skills.join(', ');
    
    // Dynamic number of jobs based on skills count (between 6 and 25)
    const minJobs = Math.max(5, Math.min(skills.length * 2, 8));
    const maxJobs = Math.max(10, Math.min(skills.length * 3, 25));
    const targetJobCount = Math.floor(Math.random() * (maxJobs - minJobs + 1) + minJobs);
    
    const companiesString = allCompanies.slice(0, 40).join(', ');
    
    const prompt = `You are a job recommendation engine. Based on the following skills: ${skillsString}, generate EXACTLY ${targetJobCount} real job listings from these Indian companies: ${companiesString}.

IMPORTANT RULES:
- Generate ${targetJobCount} jobs (not more, not less - EXACTLY ${targetJobCount})
- All jobs MUST be located in INDIA only
- Use diverse companies from different sectors
- Create realistic job titles matching the skills
- Vary the job types (Remote, Hybrid, Full-time)
- Match percentages should vary between 65% and 98%

For each job, provide:
1. Job Title (realistic role matching the skills)
2. Company Name (from the list above)
3. Location (Indian city with India)
4. Job Type (ONLY: "Remote", "Hybrid", or "Full-time")
5. Match percentage (65-98 based on skill relevance)
6. Description (1-2 sentences)

Return ONLY valid JSON in this exact format:
{
  "jobs": [
    {
      "title": "string",
      "company": "string", 
      "location": "string",
      "type": "string",
      "matchPercentage": number,
      "description": "string"
    }
  ]
}`;

    try {
      const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyAiIMI9nr0q0sfeXALNGoPT5_fbOKX77ms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.8, topK: 1, topP: 1, maxOutputTokens: 4096 }
        })
      });

      if (!response.ok) throw new Error('API request failed');

      const data = await response.json();
      const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const jsonMatch = generatedText.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        const parsedData = JSON.parse(jsonMatch[0]);
        if (parsedData.jobs && Array.isArray(parsedData.jobs)) {
          // Add real apply links to each job
          const jobsWithLinks = parsedData.jobs.map(job => ({
            ...job,
            applyLink: allCompanyLinks[job.company] || `https://www.google.com/search?q=${encodeURIComponent(job.company + ' careers')}`
          }));
          setJobs(jobsWithLinks);
          setFilteredJobs(jobsWithLinks);
        } else {
          throw new Error('Invalid job data format');
        }
      } else {
        throw new Error('Could not parse job data');
      }
    } catch (err) {
      console.error('Error fetching jobs:', err);
      setJobs(getFallbackJobs(skills));
      setFilteredJobs(getFallbackJobs(skills));
    } finally {
      setLoading(false);
    }
  };

  const getFallbackJobs = (skills) => {
    // Generate dynamic number of fallback jobs based on skills
    const jobCount = Math.min(5 + Math.floor(skills.length * 1.5), 20);
    const jobTypes = ['Remote', 'Hybrid', 'Full-time'];
    const locations = ['Bengaluru, India', 'Mumbai, India', 'Delhi, India', 'Pune, India', 'Hyderabad, India', 'Chennai, India', 'Kolkata, India'];
    const titles = [
      skills.includes('Python') ? 'Python Developer' : 'Software Engineer',
      skills.includes('Java') ? 'Java Developer' : 'Full Stack Developer',
      skills.includes('React') ? 'React Frontend Developer' : 'Frontend Engineer',
      skills.includes('AWS') || skills.includes('Cloud') ? 'Cloud Engineer' : 'DevOps Engineer',
      skills.includes('AI') || skills.includes('ML') ? 'AI/ML Engineer' : 'Data Analyst',
      skills.includes('SQL') ? 'Database Administrator' : 'Backend Developer',
      skills.includes('JavaScript') ? 'JavaScript Developer' : 'Web Developer',
      'Technical Support Engineer',
      'System Administrator',
      'Quality Assurance Engineer'
    ];
    
    const fallbackJobs = [];
    const usedCompanies = new Set();
    
    for (let i = 0; i < jobCount && i < allCompanies.length; i++) {
      let company;
      do {
        company = allCompanies[Math.floor(Math.random() * allCompanies.length)];
      } while (usedCompanies.has(company) && usedCompanies.size < allCompanies.length);
      usedCompanies.add(company);
      
      fallbackJobs.push({
        title: titles[Math.floor(Math.random() * titles.length)],
        company: company,
        location: locations[Math.floor(Math.random() * locations.length)],
        type: jobTypes[Math.floor(Math.random() * jobTypes.length)],
        applyLink: allCompanyLinks[company] || `https://www.google.com/search?q=${encodeURIComponent(company + ' careers')}`,
        matchPercentage: Math.floor(Math.random() * (95 - 70 + 1) + 70),
        description: `Join ${company} as a ${titles[Math.floor(Math.random() * titles.length)]} and work on cutting-edge technologies in ${locations[Math.floor(Math.random() * locations.length)]}.`
      });
    }
    
    return fallbackJobs;
  };

  const getMatchColor = (percentage) => {
    if (percentage >= 90) return 'text-green-600 bg-green-50';
    if (percentage >= 80) return 'text-yellow-600 bg-yellow-50';
    if (percentage >= 70) return 'text-blue-600 bg-blue-50';
    return 'text-orange-600 bg-orange-50';
  };

  const getJobTypeIcon = (type) => {
    const typeLower = type?.toLowerCase() || '';
    if (typeLower === 'remote') {
      return <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 18L12 22M12 22L16 18M12 22V2M12 2L8 6M12 2L16 6" /></svg>;
    } else if (typeLower === 'hybrid') {
      return <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l2 2m-2-2v6m2-10h10a2 2 0 012 2v10a2 2 0 01-2 2h-2m-6-4v2a2 2 0 002 2h6" /></svg>;
    } else {
      return <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>;
    }
  };

  const remoteCount = jobs.filter(job => job.type?.toLowerCase() === 'remote').length;
  const hybridCount = jobs.filter(job => job.type?.toLowerCase() === 'hybrid').length;
  const fulltimeCount = jobs.filter(job => job.type?.toLowerCase() === 'full-time').length;

  // Don't render anything while checking authentication
  if (!currentUser) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-10 flex items-center justify-between h-16">
        <div className="text-xl font-bold text-blue-900 tracking-tight">Executive Editorial</div>
        <div className="flex gap-9 items-center">
          <button onClick={() => navigate('/')} className="text-gray-500 font-medium text-sm hover:text-blue-600 transition-colors">Home</button>
          <button onClick={() => navigate('/apply')} className="text-blue-600 font-semibold text-sm border-b-2 border-blue-600 pb-0.5">My Jobs</button>
          <button onClick={() => navigate('/job')} className="text-gray-500 font-medium text-sm hover:text-blue-600 transition-colors">Upload</button>
          <button onClick={() => navigate('/profile')} className="text-gray-500 font-medium text-sm">Profile</button>
        </div>
        <button 
          onClick={handleSignOut}
          className="bg-white text-gray-700 font-medium text-sm px-4 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 hover:text-red-600 transition-colors"
        >
          Sign Out
        </button>
      </nav>

      <div className="bg-gradient-to-r from-blue-900 to-blue-700 text-white py-12">
        <div className="max-w-6xl mx-auto px-10">
          <div className="flex items-center gap-3 mb-3">
            <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 4c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zm0 13c-2.33 0-4.31-1.46-5.11-3.5h10.22c-.8 2.04-2.78 3.5-5.11 3.5z"/></svg>
            <h1 className="text-3xl font-bold">My Job Matches</h1>
          </div>
          <p className="text-blue-100 text-lg">{userName ? `${userName}'s personalized job recommendations` : 'Personalized job recommendations'} based on your detected skills</p>
          {userSkills.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {userSkills.slice(0, 8).map((skill, idx) => (<span key={idx} className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm">{skill}</span>))}
              {userSkills.length > 8 && <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm">+{userSkills.length - 8} more</span>}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-10 py-10">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
            <p className="text-gray-500 text-lg">Finding your perfect job matches...</p>
          </div>
        ) : error ? (
          <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-8 text-center">
            <p className="text-gray-700 text-lg mb-2">{error}</p>
            <button onClick={() => navigate('/job')} className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg">Upload Your Resume</button>
          </div>
        ) : (
          <>
            {/* Top Bar with Filters and Company Categories */}
            <div className="flex flex-col lg:flex-row gap-4 mb-8">
              {/* Job Type Filters - Left Side */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 flex-1">
                <p className="text-xs font-semibold text-gray-400 mb-3 uppercase tracking-wider">Job Type</p>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => setActiveFilter('all')} className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${activeFilter === 'all' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>All ({jobs.length})</button>
                  <button onClick={() => setActiveFilter('remote')} className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1 ${activeFilter === 'remote' ? 'bg-green-600 text-white shadow-md' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>🌍 Remote ({remoteCount})</button>
                  <button onClick={() => setActiveFilter('hybrid')} className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1 ${activeFilter === 'hybrid' ? 'bg-purple-600 text-white shadow-md' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>🔄 Hybrid ({hybridCount})</button>
                  <button onClick={() => setActiveFilter('fulltime')} className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1 ${activeFilter === 'fulltime' ? 'bg-orange-600 text-white shadow-md' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>🏢 Full-Time ({fulltimeCount})</button>
                </div>
              </div>

              {/* Company Categories Dropdown - Right Side */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 lg:w-80 relative">
                <p className="text-xs font-semibold text-gray-400 mb-3 uppercase tracking-wider">Company Sector</p>
                <button 
                  onClick={() => setShowCategories(!showCategories)}
                  className="w-full flex items-center justify-between px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 transition-colors"
                >
                  <span className="text-sm font-medium text-gray-700">
                    {selectedCategory === 'all' ? '📁 All Companies' : selectedCategory}
                  </span>
                  <svg className={`w-5 h-5 text-gray-400 transition-transform ${showCategories ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                
                {showCategories && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-lg z-50 max-h-96 overflow-y-auto">
                    <div className="p-2">
                      <button onClick={() => { setSelectedCategory('all'); setShowCategories(false); }} className="w-full text-left px-3 py-2 text-sm rounded-lg hover:bg-blue-50 transition-colors font-semibold text-gray-700">
                        📁 All Companies
                      </button>
                      <div className="h-px bg-gray-100 my-1"></div>
                      {Object.keys(companyCategories).map(category => (
                        <button key={category} onClick={() => { setSelectedCategory(category); setShowCategories(false); }} className="w-full text-left px-3 py-2 text-sm rounded-lg hover:bg-blue-50 transition-colors text-gray-600">
                          {category}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Stats Bar */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 mb-8 flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-6">
                <div><span className="text-2xl font-bold text-gray-900">{filteredJobs.length}</span><span className="text-gray-500 ml-1">Jobs Found</span></div>
                <div className="w-px h-8 bg-gray-200"></div>
                <div><span className="text-2xl font-bold text-green-600">{filteredJobs.length > 0 ? Math.round(filteredJobs.reduce((sum, job) => sum + (job.matchPercentage || 0), 0) / filteredJobs.length) : 0}%</span><span className="text-gray-500 ml-1">Avg. Match</span></div>
                {selectedCategory !== 'all' && (<div className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">{selectedCategory}</div>)}
              </div>
              <div className="text-sm text-gray-400">📍 India Locations Only</div>
            </div>

            {/* Job Cards */}
            {filteredJobs.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
                <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                <p className="text-gray-500 text-lg">No jobs found matching your filters.</p>
                <button onClick={() => { setActiveFilter('all'); setSelectedCategory('all'); }} className="mt-4 text-blue-600 hover:underline">Clear all filters</button>
              </div>
            ) : (
              <div className="grid gap-6">
                {filteredJobs.map((job, index) => (
                  <div key={index} className="bg-white rounded-2xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                    <div className="p-6">
                      <div className="flex items-start justify-between flex-wrap gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2 flex-wrap">
                            <h3 className="text-xl font-bold text-gray-900">{job.title}</h3>
                            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getMatchColor(job.matchPercentage)}`}>{job.matchPercentage}% Match</span>
                          </div>
                          <div className="flex items-center gap-4 mb-3 text-sm flex-wrap">
                            <div className="flex items-center gap-1.5">
                              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                              <span className="text-gray-600 font-medium">{job.company}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                              <span className="text-gray-500">{job.location}</span>
                            </div>
                            <div className="flex items-center gap-1.5">{getJobTypeIcon(job.type)}<span className={`font-semibold text-sm ${job.type?.toLowerCase() === 'remote' ? 'text-green-600' : job.type?.toLowerCase() === 'hybrid' ? 'text-purple-600' : 'text-orange-600'}`}>{job.type}</span></div>
                          </div>
                          <p className="text-gray-600 text-sm mb-4">{job.description}</p>
                          <a href={job.applyLink} target="_blank" rel="noopener noreferrer" className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 inline-flex items-center gap-2">Apply Now <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg></a>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ApplyPage;