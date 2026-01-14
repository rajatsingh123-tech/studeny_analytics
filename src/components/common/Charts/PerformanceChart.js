import React, { useEffect, useRef, useState } from 'react';
import './PerformanceChart.css';

const PerformanceChart = ({ data, type = 'line', title = 'Performance Chart', height = 300 }) => {
  const canvasRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [hoveredPoint, setHoveredPoint] = useState(null);

  // Default data if none provided
  const chartData = data || {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6', 'Week 7', 'Week 8'],
    datasets: [
      {
        label: 'Average Score',
        data: [82, 85, 87, 84, 89, 86, 88, 90],
        borderColor: '#1976d2',
        backgroundColor: 'rgba(25, 118, 210, 0.1)',
        fill: true
      },
      {
        label: 'Attendance Rate (%)',
        data: [90, 80, 85, 88, 92, 85, 90, 95],
        borderColor: '#4caf50',
        backgroundColor: 'rgba(76, 175, 80, 0.1)',
        fill: true
      }
    ]
  };

  useEffect(() => {
    const updateDimensions = () => {
      if (canvasRef.current) {
        const { width } = canvasRef.current.getBoundingClientRect();
        setDimensions({ width, height });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, [height]);

  useEffect(() => {
    if (!canvasRef.current || dimensions.width === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const { width, height } = dimensions;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Set canvas dimensions
    canvas.width = width;
    canvas.height = height;

    // Chart dimensions with padding
    const padding = {
      top: 40,
      right: 40,
      bottom: 60,
      left: 60
    };

    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    // Find min and max values
    const allValues = chartData.datasets.flatMap(dataset => dataset.data);
    const minValue = Math.min(...allValues);
    const maxValue = Math.max(...allValues);
    const valueRange = maxValue - minValue;

    // Draw grid
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;

    // Horizontal grid lines
    const horizontalLines = 5;
    for (let i = 0; i <= horizontalLines; i++) {
      const y = padding.top + (chartHeight / horizontalLines) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();

      // Y-axis labels
      ctx.fillStyle = '#666';
      ctx.font = '12px Roboto';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      const value = maxValue - (valueRange / horizontalLines) * i;
      ctx.fillText(value.toFixed(0), padding.left - 10, y);
    }

    // Vertical grid lines
    const verticalLines = chartData.labels.length - 1;
    for (let i = 0; i <= verticalLines; i++) {
      const x = padding.left + (chartWidth / verticalLines) * i;
      ctx.beginPath();
      ctx.moveTo(x, padding.top);
      ctx.lineTo(x, height - padding.bottom);
      ctx.stroke();

      // X-axis labels
      ctx.fillStyle = '#666';
      ctx.font = '12px Roboto';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(chartData.labels[i], x, height - padding.bottom + 10);
    }

    // Draw datasets
    chartData.datasets.forEach((dataset, datasetIndex) => {
      const points = dataset.data.map((value, index) => {
        const x = padding.left + (chartWidth / (chartData.labels.length - 1)) * index;
        const y = padding.top + chartHeight - ((value - minValue) / valueRange) * chartHeight;
        return { x, y, value, label: chartData.labels[index] };
      });

      // Draw line or bar
      if (type === 'line') {
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        
        for (let i = 1; i < points.length; i++) {
          const cp1x = points[i-1].x + (points[i].x - points[i-1].x) / 3;
          const cp1y = points[i-1].y;
          const cp2x = points[i].x - (points[i].x - points[i-1].x) / 3;
          const cp2y = points[i].y;
          
          ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, points[i].x, points[i].y);
        }
        
        ctx.strokeStyle = dataset.borderColor;
        ctx.lineWidth = 3;
        ctx.stroke();

        // Fill area under line
        if (dataset.fill) {
          ctx.lineTo(points[points.length - 1].x, height - padding.bottom);
          ctx.lineTo(points[0].x, height - padding.bottom);
          ctx.closePath();
          ctx.fillStyle = dataset.backgroundColor;
          ctx.fill();
        }

        // Draw points
        points.forEach(point => {
          ctx.beginPath();
          ctx.arc(point.x, point.y, 6, 0, Math.PI * 2);
          ctx.fillStyle = 'white';
          ctx.fill();
          ctx.strokeStyle = dataset.borderColor;
          ctx.lineWidth = 2;
          ctx.stroke();
        });
      } else if (type === 'bar') {
        const barWidth = chartWidth / chartData.labels.length * 0.6;
        const barSpacing = chartWidth / chartData.labels.length * 0.4;
        const datasetCount = chartData.datasets.length;
        const barGroupWidth = barWidth / datasetCount;

        points.forEach((point, index) => {
          const barX = padding.left + index * (barWidth + barSpacing) + datasetIndex * barGroupWidth;
          const barHeight = ((point.value - minValue) / valueRange) * chartHeight;
          const barY = height - padding.bottom - barHeight;

          ctx.fillStyle = dataset.backgroundColor;
          ctx.fillRect(barX, barY, barGroupWidth, barHeight);

          // Bar border
          ctx.strokeStyle = dataset.borderColor;
          ctx.lineWidth = 1;
          ctx.strokeRect(barX, barY, barGroupWidth, barHeight);
        });
      }
    });

    // Draw legend
    const legendX = width - padding.right;
    const legendY = padding.top;
    const legendItemHeight = 20;
    const legendPadding = 10;

    chartData.datasets.forEach((dataset, index) => {
      const y = legendY + index * legendItemHeight;

      // Color box
      ctx.fillStyle = dataset.borderColor;
      ctx.fillRect(legendX - 100, y, 12, 12);

      // Label
      ctx.fillStyle = '#333';
      ctx.font = '12px Roboto';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(dataset.label, legendX - 80, y);
    });

    // Draw title
    ctx.fillStyle = '#333';
    ctx.font = 'bold 16px Roboto';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(title, width / 2, 10);

    // Draw hover effect
    if (hoveredPoint) {
      const { x, y, value, label, datasetLabel } = hoveredPoint;

      // Draw tooltip background
      const tooltipWidth = 120;
      const tooltipHeight = 60;
      const tooltipX = Math.min(x, width - tooltipWidth - 10);
      const tooltipY = Math.max(y - tooltipHeight - 20, 10);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.beginPath();
      ctx.roundRect(tooltipX, tooltipY, tooltipWidth, tooltipHeight, 6);
      ctx.fill();

      // Draw tooltip content
      ctx.fillStyle = 'white';
      ctx.font = 'bold 12px Roboto';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(label, tooltipX + 10, tooltipY + 10);

      ctx.font = '11px Roboto';
      ctx.fillText(datasetLabel, tooltipX + 10, tooltipY + 30);
      ctx.fillText(`Value: ${value}`, tooltipX + 10, tooltipY + 45);

      // Draw vertical line
      ctx.beginPath();
      ctx.moveTo(x, padding.top);
      ctx.lineTo(x, height - padding.bottom);
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

  }, [dimensions, chartData, type, title, hoveredPoint]);

  const handleMouseMove = (e) => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Find nearest point
    let nearestPoint = null;
    let minDistance = Infinity;

    chartData.datasets.forEach((dataset, datasetIndex) => {
      const points = dataset.data.map((value, index) => {
        const padding = { left: 60, right: 40, top: 40, bottom: 60 };
        const chartWidth = canvas.width - padding.left - padding.right;
        const chartHeight = canvas.height - padding.top - padding.bottom;
        
        const allValues = chartData.datasets.flatMap(d => d.data);
        const minValue = Math.min(...allValues);
        const maxValue = Math.max(...allValues);
        const valueRange = maxValue - minValue;

        const pointX = padding.left + (chartWidth / (chartData.labels.length - 1)) * index;
        const pointY = padding.top + chartHeight - ((value - minValue) / valueRange) * chartHeight;

        return {
          x: pointX,
          y: pointY,
          value,
          label: chartData.labels[index],
          datasetLabel: dataset.label
        };
      });

      points.forEach(point => {
        const distance = Math.sqrt(Math.pow(point.x - x, 2) + Math.pow(point.y - y, 2));
        if (distance < minDistance && distance < 20) {
          minDistance = distance;
          nearestPoint = point;
        }
      });
    });

    setHoveredPoint(nearestPoint);
  };

  const handleMouseLeave = () => {
    setHoveredPoint(null);
  };

  return (
    <div className="performance-chart">
      <div className="chart-header">
        <h3 className="chart-title">{title}</h3>
        <div className="chart-controls">
          <button className="chart-btn active">
            <i className="fas fa-chart-line"></i>
            Line
          </button>
          <button className="chart-btn">
            <i className="fas fa-chart-bar"></i>
            Bar
          </button>
          <select className="chart-select">
            <option>Last 8 Weeks</option>
            <option>Last 4 Weeks</option>
            <option>This Month</option>
            <option>All Time</option>
          </select>
        </div>
      </div>
      
      <div className="chart-container" style={{ height: `${height}px` }}>
        <canvas
          ref={canvasRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="chart-canvas"
        />
      </div>
      
      <div className="chart-footer">
        <div className="chart-stats">
          <div className="stat-item">
            <span className="stat-label">Current Average:</span>
            <span className="stat-value">88.5</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Trend:</span>
            <span className="stat-trend up">
              <i className="fas fa-arrow-up"></i>
              2.5% Increase
            </span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Best Week:</span>
            <span className="stat-value">Week 8 (90.0)</span>
          </div>
        </div>
        <button className="export-btn">
          <i className="fas fa-download"></i>
          Export Chart
        </button>
      </div>
    </div>
  );
};

// Add roundRect to CanvasRenderingContext2D
if (CanvasRenderingContext2D && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function(x, y, width, height, radius) {
    if (width < 2 * radius) radius = width / 2;
    if (height < 2 * radius) radius = height / 2;
    this.beginPath();
    this.moveTo(x + radius, y);
    this.arcTo(x + width, y, x + width, y + height, radius);
    this.arcTo(x + width, y + height, x, y + height, radius);
    this.arcTo(x, y + height, x, y, radius);
    this.arcTo(x, y, x + width, y, radius);
    this.closePath();
    return this;
  };
}

export default PerformanceChart;