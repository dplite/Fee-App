import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useAdmin } from '../../context/AdminContext';

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const HeaderLeft = styled.div`
  flex: 1;
`;

const Title = styled.h2`
  color: #2d3748;
  margin: 0 0 8px 0;
  font-size: 1.3rem;
  font-weight: 600;
`;

const Subtitle = styled.p`
  color: #718096;
  margin: 0;
  font-size: 0.9rem;
`;

const ExportButton = styled.button`
  background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
  color: white;
  border: none;
  padding: 12px 20px;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(72, 187, 120, 0.3);
  }
`;

const FilterSection = styled.div`
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  align-items: end;
`;

const FilterGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const FilterLabel = styled.label`
  color: #4a5568;
  font-weight: 500;
  font-size: 0.85rem;
`;

const FilterSelect = styled.select`
  padding: 10px 12px;
  border: 2px solid #e2e8f0;
  border-radius: 6px;
  font-size: 0.9rem;
  outline: none;
  background: white;
  transition: all 0.2s;
  
  &:focus {
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const GenerateButton = styled.button`
  padding: 10px 20px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 500;
  transition: background 0.2s;
  
  &:hover {
    background: #5a67d8;
  }
`;

const SummaryCards = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
`;

const SummaryCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  border-left: 4px solid ${props => props.color || '#667eea'};
`;

const SummaryValue = styled.div`
  font-size: 2rem;
  font-weight: 700;
  color: #2d3748;
  margin-bottom: 4px;
`;

const SummaryLabel = styled.div`
  color: #718096;
  font-size: 0.9rem;
  font-weight: 500;
`;

const ReportsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
`;

const ReportCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
`;

const ReportTitle = styled.h3`
  color: #2d3748;
  margin: 0 0 16px 0;
  font-size: 1.1rem;
  font-weight: 600;
`;

const ChartContainer = styled.div`
  height: 250px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f7fafc;
  border-radius: 8px;
  color: #718096;
  font-size: 0.9rem;
  border: 2px dashed #e2e8f0;
  text-align: center;
`;

const FeeTypeList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const FeeTypeItem = styled.div`
  padding: 16px;
  background: #f7fafc;
  border-radius: 8px;
  border-left: 4px solid ${props => props.color || '#667eea'};
`;

const FeeTypeHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
`;

const FeeTypeName = styled.div`
  font-weight: 600;
  color: #2d3748;
`;

const FeeTypeAmount = styled.div`
  font-weight: 600;
  color: #48bb78;
  font-size: 0.9rem;
`;

const ProgressBar = styled.div`
  width: 100%;
  height: 8px;
  background: #e2e8f0;
  border-radius: 4px;
  overflow: hidden;
  margin: 8px 0;
`;

const ProgressFill = styled.div`
  height: 100%;
  background: ${props => props.color || '#667eea'};
  width: ${props => props.percentage || 0}%;
  transition: width 0.5s ease;
`;

const PercentageText = styled.div`
  font-size: 0.85rem;
  color: #4a5568;
  text-align: right;
`;

const LoadingState = styled.div`
  text-align: center;
  padding: 40px 20px;
  color: #718096;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 40px 20px;
  color: #718096;
`;

const ReportsView = () => {
  const { state, actions } = useAdmin();
  const [filters, setFilters] = useState({
    academicYear: '2024-25',
    month: '',
    class: '',
    feeType: ''
  });
  const [isGenerating, setIsGenerating] = useState(false);

  const academicYears = ['2024-25', '2023-24', '2025-26'];
  const months = [
    { value: '1', label: 'January' },
    { value: '2', label: 'February' },
    { value: '3', label: 'March' },
    { value: '4', label: 'April' },
    { value: '5', label: 'May' },
    { value: '6', label: 'June' },
    { value: '7', label: 'July' },
    { value: '8', label: 'August' },
    { value: '9', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' }
  ];
  const classOptions = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
  const feeTypes = [
    { value: 'tuition', label: 'Tuition Fee' },
    { value: 'library', label: 'Library Fee' },
    { value: 'laboratory', label: 'Laboratory Fee' },
    { value: 'sports', label: 'Sports Fee' },
    { value: 'transport', label: 'Transport Fee' },
    { value: 'exam', label: 'Examination Fee' }
  ];

  useEffect(() => {
    actions.fetchReports(filters);
  }, []);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleGenerateReports = async () => {
    setIsGenerating(true);
    try {
      await actions.fetchReports(filters);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExportReports = () => {
    const csvContent = generateCSVContent();
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `fee-collection-report-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const generateCSVContent = () => {
    if (!state.reports) return '';
    
    const headers = ['Metric', 'Value'];
    const rows = [
      ['Total Students', state.students.length],
      ['Total Fees Assigned', state.reports.summary?.totalFeesAssigned || 0],
      ['Total Collected', state.reports.summary?.totalCollected || 0],
      ['Pending Amount', state.reports.summary?.pendingAmount || 0],
      ['Collection Rate', `${state.reports.summary?.collectionRate || 0}%`]
    ];
    
    return [headers, ...rows].map(row => row.join(',')).join('\n');
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount || 0);
  };

  const summaryData = [
    {
      title: 'Total Assigned',
      value: formatCurrency(state.reports?.summary?.totalFeesAssigned || 450000),
      color: '#667eea'
    },
    {
      title: 'Total Collected',
      value: formatCurrency(state.reports?.summary?.totalCollected || 380000),
      color: '#48bb78'
    },
    {
      title: 'Pending Amount',
      value: formatCurrency(state.reports?.summary?.pendingAmount || 70000),
      color: '#ed8936'
    },
    {
      title: 'Collection Rate',
      value: `${state.reports?.summary?.collectionRate || 84}%`,
      color: '#9f7aea'
    }
  ];

  const feeTypeBreakdown = [
    { name: 'Tuition Fee', amount: 300000, collected: 280000, color: '#667eea' },
    { name: 'Library Fee', amount: 50000, collected: 45000, color: '#48bb78' },
    { name: 'Lab Fee', amount: 75000, collected: 60000, color: '#ed8936' },
    { name: 'Sports Fee', amount: 30000, collected: 28000, color: '#9f7aea' },
    { name: 'Transport Fee', amount: 40000, collected: 35000, color: '#38b2ac' }
  ];

  return (
    <Container>
      <Header>
        <HeaderLeft>
          <Title>Reports & Analytics</Title>
          <Subtitle>View detailed reports and analytics for fee collection</Subtitle>
        </HeaderLeft>
        <ExportButton onClick={handleExportReports}>
          📊 Export Report
        </ExportButton>
      </Header>

      <FilterSection>
        <FilterGroup>
          <FilterLabel>Academic Year</FilterLabel>
          <FilterSelect
            name="academicYear"
            value={filters.academicYear}
            onChange={handleFilterChange}
          >
            {academicYears.map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </FilterSelect>
        </FilterGroup>

        <FilterGroup>
          <FilterLabel>Month</FilterLabel>
          <FilterSelect
            name="month"
            value={filters.month}
            onChange={handleFilterChange}
          >
            <option value="">All Months</option>
            {months.map(month => (
              <option key={month.value} value={month.value}>{month.label}</option>
            ))}
          </FilterSelect>
        </FilterGroup>

        <FilterGroup>
          <FilterLabel>Class</FilterLabel>
          <FilterSelect
            name="class"
            value={filters.class}
            onChange={handleFilterChange}
          >
            <option value="">All Classes</option>
            {classOptions.map(cls => (
              <option key={cls} value={cls}>Class {cls}</option>
            ))}
          </FilterSelect>
        </FilterGroup>

        <FilterGroup>
          <FilterLabel>Fee Type</FilterLabel>
          <FilterSelect
            name="feeType"
            value={filters.feeType}
            onChange={handleFilterChange}
          >
            <option value="">All Fee Types</option>
            {feeTypes.map(type => (
              <option key={type.value} value={type.value}>{type.label}</option>
            ))}
          </FilterSelect>
        </FilterGroup>

        <GenerateButton onClick={handleGenerateReports} disabled={isGenerating}>
          {isGenerating ? 'Generating...' : 'Generate Report'}
        </GenerateButton>
      </FilterSection>

      <SummaryCards>
        {summaryData.map((item, index) => (
          <SummaryCard key={index} color={item.color}>
            <SummaryValue>{item.value}</SummaryValue>
            <SummaryLabel>{item.title}</SummaryLabel>
          </SummaryCard>
        ))}
      </SummaryCards>

      <ReportsGrid>
        <ReportCard>
          <ReportTitle>Fee Type Performance</ReportTitle>
          <FeeTypeList>
            {feeTypeBreakdown.map((feeType, index) => {
              const percentage = Math.round((feeType.collected / feeType.amount) * 100);
              return (
                <FeeTypeItem key={index} color={feeType.color}>
                  <FeeTypeHeader>
                    <FeeTypeName>{feeType.name}</FeeTypeName>
                    <FeeTypeAmount>{formatCurrency(feeType.collected)} / {formatCurrency(feeType.amount)}</FeeTypeAmount>
                  </FeeTypeHeader>
                  <ProgressBar>
                    <ProgressFill 
                      percentage={percentage} 
                      color={feeType.color}
                    />
                  </ProgressBar>
                  <PercentageText>{percentage}% collected</PercentageText>
                </FeeTypeItem>
              );
            })}
          </FeeTypeList>
        </ReportCard>

        <ReportCard>
          <ReportTitle>Collection Overview</ReportTitle>
          <ChartContainer>
            📈 Collection trend chart<br/>
            <small>Chart visualization will be integrated with a charting library</small>
          </ChartContainer>
        </ReportCard>

        <ReportCard>
          <ReportTitle>Monthly Trends</ReportTitle>
          <ChartContainer>
            📊 Monthly collection trends<br/>
            <small>Month-wise performance analytics</small>
          </ChartContainer>
        </ReportCard>

        <ReportCard>
          <ReportTitle>Class-wise Analysis</ReportTitle>
          <ChartContainer>
            📋 Class performance breakdown<br/>
            <small>Fee collection by class and section</small>
          </ChartContainer>
        </ReportCard>
      </ReportsGrid>

      {state.isLoading && (
        <LoadingState>
          Generating reports...
        </LoadingState>
      )}

      {!state.isLoading && !state.reports && (
        <EmptyState>
          No report data available. Generate a report to view analytics.
        </EmptyState>
      )}
    </Container>
  );
};

export default ReportsView;