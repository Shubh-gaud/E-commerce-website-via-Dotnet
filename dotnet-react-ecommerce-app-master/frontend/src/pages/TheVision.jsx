import { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  BarElement,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import Footer from '../components/Footer';
import '@fontsource/orbitron/700.css';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  BarElement
);

// Innovation Journey Chart Component
function InnovationJourneyChart() {
  const lineChartData = {
    labels: ['Problem Identified', 'Idea Conceived', 'Research Phase', 'Prototyping', 'Testing', 'Launch'],
    datasets: [
      {
        label: 'Innovation Progress',
        data: [10, 30, 50, 70, 85, 100],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: ['#ef4444', '#f59e0b', '#3b82f6', '#8b5cf6', '#10b981', '#06b6d4'],
        pointBorderColor: ['#ef4444', '#f59e0b', '#3b82f6', '#8b5cf6', '#10b981', '#06b6d4'],
        pointRadius: 8,
        pointHoverRadius: 12,
      }
    ]
  };

  const barChartData = {
    labels: ['The Problem', 'The Idea', 'The Research', 'The Launch'],
    datasets: [
      {
        label: 'Development Effort (Months)',
        data: [1, 2, 8, 3],
        backgroundColor: [
          'rgba(239, 68, 68, 0.7)',
          'rgba(245, 158, 11, 0.7)',
          'rgba(59, 130, 246, 0.7)',
          'rgba(16, 185, 129, 0.7)',
        ],
        borderColor: [
          'rgb(239, 68, 68)',
          'rgb(245, 158, 11)',
          'rgb(59, 130, 246)',
          'rgb(16, 185, 129)',
        ],
        borderWidth: 2,
        borderRadius: 8,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#e5e7eb',
          font: {
            size: 14,
            weight: 'bold'
          }
        }
      },
      title: {
        display: true,
        text: 'The CREAX Innovation Journey',
        color: '#ffffff',
        font: {
          size: 18,
          weight: 'bold'
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#ffffff',
        bodyColor: '#e5e7eb',
        borderColor: '#3b82f6',
        borderWidth: 1,
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
        ticks: {
          color: '#e5e7eb',
        }
      },
      x: {
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
        ticks: {
          color: '#e5e7eb',
        }
      }
    }
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: 'Development Timeline',
        color: '#ffffff',
        font: {
          size: 18,
          weight: 'bold'
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#ffffff',
        bodyColor: '#e5e7eb',
        borderColor: '#3b82f6',
        borderWidth: 1,
        callbacks: {
          label: function(context) {
            return `${context.parsed.y} months`;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
        ticks: {
          color: '#e5e7eb',
        }
      },
      x: {
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
        ticks: {
          color: '#e5e7eb',
        }
      }
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
        <div style={{ height: '300px' }}>
          <Line data={lineChartData} options={chartOptions} />
        </div>
      </div>
      
      <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
        <div style={{ height: '250px' }}>
          <Bar data={barChartData} options={barChartOptions} />
        </div>
      </div>
    </div>
  );
}

const TheVision = () => {
  const [show, setShow] = useState(false);
  useEffect(() => {
    setShow(true);
  }, []);

  return (
    <div className="flex flex-col min-h-screen overflow-x-hidden">
      <div className="relative w-full min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 pt-20 lg:pt-24">
        {/* Background Pattern - Same as main page */}
        <div className="absolute inset-0 opacity-40" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }}></div>
        
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-10 items-center">
            
            {/* Left Column - Content */}
            <div className={`text-center lg:text-left transition-all duration-1000 ${show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-orange-600/20 to-red-600/20 text-orange-300 text-sm font-medium mb-6">
                <span className="w-2 h-2 bg-orange-400 rounded-full mr-2 animate-pulse"></span>
                💡 FROM DORM ROOM TO REVOLUTION
              </div>
              
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white mb-6 leading-tight" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                The Vision
              </h1>
              
              <h2 className="text-2xl sm:text-3xl lg:text-4xl text-gray-200 font-bold mb-6">
                How CREAX Came to Life
              </h2>
              
              <p className="text-lg lg:text-xl text-gray-300 mb-8 max-w-lg mx-auto lg:mx-0 font-medium">
                The <span className="text-blue-300 font-bold">untold story</span> of how one simple idea in a Norwegian dorm room changed everything.
              </p>

              {/* The Origin Story */}
              <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 mb-8 border border-white/10">
                <h3 className="text-2xl font-bold text-white mb-4" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                  The Eureka Moment
                </h3>
                <p className="text-lg text-gray-300 leading-relaxed italic">
                  "It was 2 AM in my dorm in Norway. I was tired of dealing with messy powders and complicated routines just to get my daily creatine. That's when it hit me - why not make it as simple as chewing gum?"
                </p>
                <div className="text-right mt-4">
                  <span className="text-sm text-blue-300 font-semibold">- Daniel Patino, Founder</span>
                </div>
              </div>

              {/* Journey Steps */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:gap-4 mb-8">
                <div className="bg-gradient-to-r from-red-500/10 to-orange-500/10 rounded-xl p-4 border border-red-400/20">
                  <div className="text-red-300 text-2xl mb-2">😤</div>
                  <h4 className="text-white font-semibold text-lg mb-2">The Problem</h4>
                  <p className="text-gray-300 text-sm">Messy powders, boring routines, zero convenience</p>
                </div>
                
                <div className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10 rounded-xl p-4 border border-yellow-400/20">
                  <div className="text-yellow-300 text-2xl mb-2">💡</div>
                  <h4 className="text-white font-semibold text-lg mb-2">The Idea</h4>
                  <p className="text-gray-300 text-sm">What if creatine could be as simple as gum?</p>
                </div>
                
                <div className="bg-gradient-to-r from-blue-500/10 to-indigo-500/10 rounded-xl p-4 border border-blue-400/20">
                  <div className="text-blue-300 text-2xl mb-2">🔬</div>
                  <h4 className="text-white font-semibold text-lg mb-2">The Research</h4>
                  <p className="text-gray-300 text-sm">Months of testing, formulation, and refinement</p>
                </div>
                
                <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-xl p-4 border border-green-400/20">
                  <div className="text-green-300 text-2xl mb-2">🚀</div>
                  <h4 className="text-white font-semibold text-lg mb-2">The Launch</h4>
                  <p className="text-gray-300 text-sm">CREAX is born - the world's first creatine gum</p>
                </div>
              </div>

              {/* The Mission */}
              <div className="bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-2xl p-6 mb-8 border border-indigo-400/30">
                <h3 className="text-2xl font-bold text-white mb-4" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                  The Mission
                </h3>
                <div className="space-y-4 text-gray-300">
                  <p className="leading-relaxed">
                    To make <span className="text-blue-300 font-semibold">supplementation effortless</span> for every athlete, 
                    no matter where they are or what they're doing.
                  </p>
                  <p className="leading-relaxed">
                    CREAX isn't just a product - it's a <span className="text-green-300 font-semibold">revolution</span> 
                    in how we think about nutrition and convenience.
                  </p>
                </div>
              </div>

            </div>

            {/* Right Column - Innovation Journey Charts */}
            <div className={`transition-all duration-1000 delay-300 ${show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              <div className="relative">
                {/* Enhanced glow effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-3xl blur-3xl transform scale-105 animate-pulse"></div>
                
                {/* Charts Container */}
                <div className="relative w-full max-w-lg mx-auto">
                  <InnovationJourneyChart />
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default TheVision; 