import React, { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import EmployeeView from './components/EmployeeView';
import AttendanceView from './components/AttendanceView';
import ReportView from './components/ReportView';

function App() {
    const [activeView, setActiveView] = useState('dashboard');

    const renderView = () => {
        switch (activeView) {
            case 'dashboard':
                return <Dashboard onNavigate={setActiveView} />;
            case 'employees':
                return <EmployeeView />;
            case 'attendance':
                return <AttendanceView />;
            case 'reports':
                return <ReportView />;
            default:
                return <Dashboard onNavigate={setActiveView} />;
        }
    };

    return (
        <Layout activeView={activeView} setActiveView={setActiveView}>
            {renderView()}
        </Layout>
    );
}

export default App;