import React from 'react';
import PieChartComponent from '../charts/PieChartComponent';
import BarChartComponent from '../charts/BarChartComponent';
import UserTableSection from '../charts/UserTableSection';
import DashboardCounts from '../charts/DashboardCounts';
import MyWalletCard from '../charts/MyWalletCard';
import NotificationsSection from '../charts/NotificationsSection';

const Body = () => {
  return (
    <div className="container-fluid">
      <div className="row">
        {/* Left Section */}
        <div className="col-lg-8">
          {/* Row 1 - Animated Count Cards */}
          <DashboardCounts/>

          {/* Row 2 - Charts Section */}
          <div className="row g-3 mt-1 align-items-stretch">
       
            <div className="col-md-4 d-flex">
              <div className="w-100 chart-card">
                <PieChartComponent />
              </div>
            </div>
                 <div className="col-md-8 d-flex">
              <div className="w-100 chart-card">
                <BarChartComponent />
              </div>
            </div>
          </div>

          {/* Row 3 - User Table */}
          <div className="row g-3 mt-1">
            <div className="col-12">
              <div className="chart-card">
              </div>
            </div>
          </div>
        </div>

        {/* Right Section */}
        <div className="col-lg-4 mt-3 mt-lg-0">
          <div className="chart-card">
            <MyWalletCard/>
          </div>
          
          <div className="chart-card mt-10">
                <UserTableSection />

            {/* <NotificationsSection/> */}
          </div>
          
        </div>
        
      </div>
    </div>
  );
};

export default Body;
