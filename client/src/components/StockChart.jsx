import React from 'react';
import ReactApexChart from 'react-apexcharts';

const StockChart = ({ data, color }) => {
    const options = {
        chart: {
            type: 'candlestick',
            height: 160,
            sparkline: { enabled: true }, // Cleaner look without axes for the dashboard card
            animations: { enabled: true }
        },
        title: { show: false },
        tooltip: {
            theme: 'dark',
            style: { fontSize: '10px' },
            x: { show: false }
        },
        xaxis: {
            crosshairs: { width: 1 },
            tooltip: { enabled: false }
        },
        yaxis: {
            tooltip: { enabled: false }
        },
        plotOptions: {
            candlestick: {
                colors: {
                    upward: '#10b981',    // Neon Green
                    downward: '#ef4444'   // Neon Red
                },
                wick: { useFillColor: false }
            }
        },
        grid: {
            padding: { top: 10, bottom: 10, left: 10, right: 10 }
        },
        stroke: {
            show: true,
            colors: '#f1f5f9',
            width: 1
        }
    };

    const series = [{
        data: data || []
    }];

    return (
        <div style={{ marginTop: 'auto' }}>
            <ReactApexChart options={options} series={series} type="candlestick" height={160} />
        </div>
    );
};

export default StockChart;
