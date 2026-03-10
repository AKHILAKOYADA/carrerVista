import React from 'react';
import {
    Chart as ChartJS,
    RadialLinearScale,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
    Legend,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';

ChartJS.register(
    RadialLinearScale,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
    Legend
);

const PerformanceChart = ({ scores }) => {
    const data = {
        labels: ['Resume', 'Aptitude', 'Interview', 'Technical', 'Soft Skills'],
        datasets: [
            {
                label: 'Score %',
                data: [
                    scores.resume || 0,
                    scores.aptitude || 0,
                    scores.interview || 0,
                    scores.technical || 65,
                    scores.softSkills || 70,
                ],
                backgroundColor: 'rgba(249, 115, 22, 0.2)',
                borderColor: '#f97316',
                borderWidth: 3,
                pointBackgroundColor: '#f97316',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: '#f97316',
                pointRadius: 4,
                pointHoverRadius: 6,
                fill: true,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        animation: {
            duration: 2000,
            easing: 'easeOutQuart',
        },
        scales: {
            r: {
                angleLines: {
                    display: true,
                    color: 'rgba(0, 0, 0, 0.05)',
                },
                grid: {
                    color: 'rgba(0, 0, 0, 0.05)',
                },
                suggestedMin: 0,
                suggestedMax: 100,
                ticks: {
                    stepSize: 20,
                    display: false,
                },
                pointLabels: {
                    font: {
                        size: 12,
                        weight: '700',
                        family: "'Inter', sans-serif",
                    },
                    color: '#475569',
                }
            }
        },
        plugins: {
            legend: {
                display: false
            },
            tooltip: {
                backgroundColor: '#1e293b',
                titleFont: { size: 14, weight: '700' },
                bodyFont: { size: 13 },
                padding: 12,
                cornerRadius: 8,
                displayColors: false,
            }
        }
    };

    return (
        <div style={{ width: '100%', height: '300px', position: 'relative' }}>
            <Radar data={data} options={options} />
        </div>
    );
};

export default PerformanceChart;
