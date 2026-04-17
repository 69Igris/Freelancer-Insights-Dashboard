import React, { useState, useEffect, useMemo } from 'react';
import Papa from 'papaparse';
import { Upload } from 'lucide-react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import KPICards from './components/KPICards';
import Charts from './components/Charts';

const App = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [filters, setFilters] = useState({
    gender: 'All',
    age: [0, 100],
    experience: [0, 50],
    rating: [0, 5],
    activeStatus: 'All'
  });

  const [dataStats, setDataStats] = useState({
    genders: [],
    ageMin: 0, ageMax: 100,
    expMin: 0, expMax: 50,
  });

  const processData = (rawData) => {
    // Process and clean raw data
    const cleanData = rawData.map(d => {
      // Find possible keys (handling variations)
      const getVal = (possibleKeys) => {
        const key = Object.keys(d).find(k => possibleKeys.includes(k.toLowerCase().trim()));
        return key ? d[key] : null;
      };

      const age = parseInt(getVal(['age'])) || 0;
      const exp = parseInt(getVal(['experience', 'years of experience', 'years_experience'])) || 0;
      const rate = parseFloat(getVal(['rate', 'hourly rate', 'hourly_rate'])) || 0;
      const rating = parseFloat(getVal(['rating', 'score'])) || 0;
      
      const rawGender = getVal(['gender', 'sex']) || 'Unknown';
      const gender = (typeof rawGender === 'string') ? rawGender.trim() : 'Unknown';
      
      const rawStatus = getVal(['status', 'active', 'active_status', 'active status']) || 'Unknown';
      const activeStr = rawStatus.toString().toLowerCase().trim();
      const isActive = ['true', 'active', 'yes', '1'].includes(activeStr) ? 'Active' : 'Inactive';

      return {
        ...d,
        age,
        experience: exp,
        rate,
        rating,
        gender,
        status: isActive
      };
    }).filter(d => d.age > 0 && d.rate > 0);

    if (cleanData.length === 0) {
      setError("No valid records found. Please ensure the CSV format matches the expectations.");
      return;
    }

    const genders = [...new Set(cleanData.map(d => d.gender))];
    const ages = cleanData.map(d => d.age);
    const exps = cleanData.map(d => d.experience);

    const ageMin = Math.min(...ages, 0);
    const ageMax = Math.max(...ages, 100);
    const expMin = Math.min(...exps, 0);
    const expMax = Math.max(...exps, 50);

    setDataStats({ genders, ageMin, ageMax, expMin, expMax });

    setFilters(f => ({
      ...f,
      age: [ageMin, ageMax],
      experience: [expMin, expMax],
      rating: [0, 5],
      gender: 'All',
      activeStatus: 'All'
    }));

    setData(cleanData);
  };

  useEffect(() => {
    // Attempt to load 'freelancer_data.csv' or 'data.csv' from public root
    setLoading(true);
    fetch('/data.csv')
      .then(res => {
        if (!res.ok) throw new Error('data.csv not found');
        return res.text();
      })
      .then(csv => {
        Papa.parse(csv, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            processData(results.data);
            setLoading(false);
          }
        });
      })
      .catch((err) => {
        console.log(err.message);
        setLoading(false);
      });
  }, []);

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setLoading(true);
      setError(null);
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          processData(results.data);
          setLoading(false);
        },
        error: (err) => {
          setError(err.message);
          setLoading(false);
        }
      });
    }
  };

  const updateFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const filteredData = useMemo(() => {
    return data.filter(d => {
      const matchGender = filters.gender === 'All' || d.gender === filters.gender;
      const matchAge = d.age >= filters.age[0] && d.age <= filters.age[1];
      const matchExp = d.experience >= filters.experience[0] && d.experience <= filters.experience[1];
      const matchRating = d.rating >= filters.rating[0] && d.rating <= filters.rating[1];
      const matchStatus = filters.activeStatus === 'All' || d.status === filters.activeStatus;
      
      return matchGender && matchAge && matchExp && matchRating && matchStatus;
    });
  }, [data, filters]);

  return (
    <div className="h-screen flex flex-col bg-gray-50 font-sans text-gray-900 overflow-hidden">
      <Header />
      
      <main className="flex-1 flex overflow-hidden">
        {data.length > 0 ? (
          <>
            <Sidebar filters={filters} updateFilter={updateFilter} dataStats={dataStats} />
            <div className="flex-1 overflow-y-auto p-8 relative">
              <div className="max-w-7xl mx-auto pb-12">
                <KPICards data={filteredData} />
                <Charts data={filteredData} />
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8">
            <div className="bg-white p-10 rounded-2xl shadow-xl max-w-lg w-full text-center border border-gray-100">
              <Upload className="w-16 h-16 text-primary mx-auto mb-6" />
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Upload Dataset</h2>
              <p className="text-gray-500 mb-8 w-11/12 mx-auto">Please upload the freelancer CSV dataset you provided to generate insights.</p>
              
              <label className="cursor-pointer bg-primary hover:bg-indigo-700 text-white font-medium py-3 px-6 rounded-lg shadow-md transition-colors inline-block">
                <span>Select CSV File</span>
                <input 
                  type="file" 
                  accept=".csv" 
                  className="hidden" 
                  onChange={handleFileUpload}
                  disabled={loading}
                />
              </label>
              
              {loading && <p className="mt-4 text-primary font-medium animate-pulse">Processing data...</p>}
              {error && <p className="mt-4 text-red-500 font-medium">Error: {error}</p>}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
