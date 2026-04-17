import React, { useMemo } from 'react';

const KPICards = ({ data }) => {
  const stats = useMemo(() => {
    if (!data.length) return { avgRate: 0, avgExp: 0, avgRating: 0, total: 0 };
    
    let rateSum = 0;
    let expSum = 0;
    let ratingSum = 0;
    
    data.forEach(d => {
      rateSum += d.rate || 0;
      expSum += d.experience || 0;
      ratingSum += d.rating || 0;
    });

    return {
      avgRate: (rateSum / data.length).toFixed(2),
      avgExp: (expSum / data.length).toFixed(1),
      avgRating: (ratingSum / data.length).toFixed(1),
      total: data.length
    };
  }, [data]);

  const cards = [
    { title: "Average Hourly Rate", value: `$${stats.avgRate}`, color: "text-primary", border: "border-primary" },
    { title: "Average Experience", value: `${stats.avgExp} yrs`, color: "text-secondary", border: "border-secondary" },
    { title: "Average Rating", value: `${stats.avgRating} / 5.0`, color: "text-accent", border: "border-accent" },
    { title: "Total Freelancers", value: stats.total, color: "text-gray-800", border: "border-gray-300" }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {cards.map((card, idx) => (
        <div key={idx} className={`bg-white rounded-2xl p-6 shadow-sm border-l-4 ${card.border} hover:shadow-md transition-shadow`}>
          <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">{card.title}</h3>
          <p className={`text-4xl font-bold mt-3 ${card.color}`}>{card.value}</p>
        </div>
      ))}
    </div>
  );
};

export default KPICards;
