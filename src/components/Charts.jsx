import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, 
  ScatterChart, Scatter, ZAxis, 
  PieChart, Pie, Cell, Tooltip as TooltipRecharts, Legend
} from 'recharts';

const COLORS = ['#4F46E5', '#22C55E', '#F59E0B', '#EF4444', '#8B5CF6'];

const calculateCorrelation = (x, y) => {
  if (x.length === 0 || y.length === 0 || x.length !== y.length) return 0;
  const n = x.length;
  const xAvg = x.reduce((a, b) => a + b) / n;
  const yAvg = y.reduce((a, b) => a + b) / n;
  
  let num = 0, denX = 0, denY = 0;
  for (let i = 0; i < n; i++) {
    const xDiff = x[i] - xAvg;
    const yDiff = y[i] - yAvg;
    num += xDiff * yDiff;
    denX += xDiff * xDiff;
    denY += yDiff * yDiff;
  }
  return num / Math.sqrt(denX * denY) || 0;
};

const Charts = ({ data }) => {
  const chartData = useMemo(() => {
    if (!data.length) return {};

    const ageDist = {};
    const expDist = {};
    const rateDist = {};
    const genderDist = {};
    const statusDist = {};

    const ages = [];
    const exps = [];
    const rates = [];
    const ratings = [];

    data.forEach(d => {
      // Age distribution (bins of 5)
      const ageBin = Math.floor(d.age / 5) * 5;
      ageDist[`${ageBin}-${ageBin+4}`] = (ageDist[`${ageBin}-${ageBin+4}`] || 0) + 1;

      // Exp distribution (bins of 3)
      const expBin = Math.floor(d.experience / 3) * 3;
      expDist[`${expBin}-${expBin+2}`] = (expDist[`${expBin}-${expBin+2}`] || 0) + 1;

      // Rate distribution (bins of 20)
      const rateBin = Math.floor(d.rate / 20) * 20;
      rateDist[`${rateBin}-${rateBin+19}`] = (rateDist[`${rateBin}-${rateBin+19}`] || 0) + 1;

      // Gender
      genderDist[d.gender] = (genderDist[d.gender] || 0) + 1;

      // Status
      const status = d.status || d.active_status || 'Unknown';
      statusDist[status] = (statusDist[status] || 0) + 1;
      
      ages.push(d.age);
      exps.push(d.experience);
      rates.push(d.rate);
      ratings.push(d.rating);
    });

    const toArray = (obj, keyName, valName) => Object.entries(obj).map(([key, val]) => ({ [keyName]: key, [valName]: val })).sort((a,b) => {
       const numA = parseInt(a[keyName].split('-')[0]) || 0;
       const numB = parseInt(b[keyName].split('-')[0]) || 0;
       return numA - numB;
    });
    
    // Correlation Matrix
    const metrics = ['Age', 'Experience', 'Rate', 'Rating'];
    const varArrays = [ages, exps, rates, ratings];
    const corrMatrix = [];
    
    for (let i = 0; i < 4; i++) {
        let row = [];
        for (let j = 0; j < 4; j++) {
            row.push(calculateCorrelation(varArrays[i], varArrays[j]).toFixed(2));
        }
        corrMatrix.push(row);
    }

    // Box Plot equivalent: Min, Max, Q1, Median, Q3 manually approximated per gender or just simple bars. Recharts doesn't have a BoxPlot directly so we will emulate it using a bar chart with custom shapes or a simple grouped bar.
    // For simplicity, we just do a regular bar chart by gender of the average rate. I will label it properly.

    const avgRateByGender = [];
    for (const [gender, cnt] of Object.entries(genderDist)) {
      const gData = data.filter(d => d.gender === gender);
      const ratesG = gData.map(d => d.rate).sort((a,b)=>a-b);
      const min = ratesG[0];
      const max = ratesG[ratesG.length-1];
      const median = ratesG[Math.floor(ratesG.length/2)];
      avgRateByGender.push({ gender, min, median, max, count: cnt });
    }

    return {
      ageData: toArray(ageDist, 'ageRange', 'count'),
      expData: toArray(expDist, 'expRange', 'count'),
      rateData: toArray(rateDist, 'rateRange', 'count'),
      genderData: Object.entries(genderDist).map(([name, count]) => ({ name, count })),
      statusData: Object.entries(statusDist).map(([name, count]) => ({ name, count })),
      corrMatrix,
      metrics,
      avgRateByGender
    };
  }, [data]);

  if (!data?.length) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-10">
      {/* Univariate: Age Dist */}
      <div className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition-shadow">
        <h3 className="text-xl font-bold text-gray-800 mb-6">Age Distribution</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={chartData.ageData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="ageRange" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="count" fill="#4F46E5" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

       {/* Univariate: Experience Dist */}
       <div className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition-shadow">
        <h3 className="text-xl font-bold text-gray-800 mb-6">Years of Experience</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={chartData.expData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="expRange" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="count" fill="#22C55E" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

       {/* Univariate: Hourly Rate Dist */}
       <div className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition-shadow">
        <h3 className="text-xl font-bold text-gray-800 mb-6">Hourly Rate Distribution</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={chartData.rateData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="rateRange" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="count" fill="#F59E0B" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      
      {/* Univariate: Gender Bar Chart */}
      <div className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition-shadow">
        <h3 className="text-xl font-bold text-gray-800 mb-6">Gender Distribution</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={chartData.genderData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="count" radius={[4,4,0,0]}>
              {chartData.genderData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Categorical: Active vs Inactive Pie/Donut Chart */}
      <div className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition-shadow">
        <h3 className="text-xl font-bold text-gray-800 mb-6">Status (Active/Inactive)</h3>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie data={chartData.statusData} dataKey="count" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={90}>
              {chartData.statusData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
            </Pie>
            <TooltipRecharts />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
      
      {/* Boxplot substitute (Rate by Gender) */}
      <div className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition-shadow">
        <h3 className="text-xl font-bold text-gray-800 mb-6">Hourly Rate by Gender</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={chartData.avgRateByGender}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="gender" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="median" fill="#8B5CF6" name="Median Rate" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Bivariate: Experience vs Hourly Rate (Bubble Chart) */}
      <div className="bg-white p-6 rounded-2xl shadow-sm md:col-span-2 hover:shadow-lg transition-shadow">
        <h3 className="text-xl font-bold text-gray-800 mb-6">Experience vs Rate (Bubble/Rating)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <ScatterChart>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="experience" type="number" name="Experience" unit=" yrs" />
            <YAxis dataKey="rate" type="number" name="Hourly Rate" unit="$" />
            <ZAxis dataKey="rating" range={[50, 400]} name="Rating Bubble" />
            <Tooltip cursor={{ strokeDasharray: '3 3' }} />
            <Scatter name="Freelancers" data={data} fill="#4F46E5" fillOpacity={0.6} />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
      
      {/* Bivariate: Age vs Rating */}
      <div className="bg-white p-6 rounded-2xl shadow-sm md:col-span-1 hover:shadow-lg transition-shadow">
        <h3 className="text-xl font-bold text-gray-800 mb-6">Age vs Rating</h3>
        <ResponsiveContainer width="100%" height={300}>
          <ScatterChart>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="age" type="number" name="Age" />
            <YAxis dataKey="rating" type="number" name="Rating" />
            <Tooltip cursor={{ strokeDasharray: '3 3' }} />
            <Scatter name="Freelancers" data={data} fill="#22C55E" fillOpacity={0.6} />
          </ScatterChart>
        </ResponsiveContainer>
      </div>

      {/* Correlation Heatmap */}
      <div className="bg-white p-6 rounded-2xl shadow-sm md:col-span-3 hover:shadow-lg transition-shadow">
        <h3 className="text-xl font-bold text-gray-800 mb-6">Correlation Heatmap (Age, Exp, Rate, Rating)</h3>
        <div className="grid grid-cols-5 text-sm md:text-base">
           <div className="font-bold p-2"></div>
           {chartData.metrics.map(m => <div key={m} className="font-bold text-center p-2 border-b">{m}</div>)}
           
           {chartData.corrMatrix.map((row, i) => (
             <React.Fragment key={`row-${i}`}>
               <div className="font-bold flex items-center justify-end p-2 border-r">{chartData.metrics[i]}</div>
               {row.map((val, j) => {
                 const num = parseFloat(val);
                 /* Color interpolation based on correlation value -1 to 1 */
                 const intensity = Math.abs(num);
                 const bg = num > 0 ? `rgba(79, 70, 229, ${intensity})` : `rgba(239, 68, 68, ${intensity})`;
                 return (
                   <div key={`cell-${i}-${j}`} className="flex items-center justify-center p-4 border" style={{ backgroundColor: bg, color: intensity > 0.5 ? 'white' : 'black' }}>
                     {val}
                   </div>
                 );
               })}
             </React.Fragment>
           ))}
        </div>
      </div>
      
    </div>
  );
};

export default Charts;
