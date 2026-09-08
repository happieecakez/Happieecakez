import React from 'react';

export default function AdminDashboardLoading() {
  return (
    <div className='p-6 lg:p-8 space-y-8 animate-pulse bg-[#FAF8F5] min-h-screen'>
      {/* Top Bar Skeleton */}
      <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-[#EBDBC9]'>
        <div className='space-y-2'>
          <div className='h-7 w-48 bg-[#DECCB7] rounded-lg'></div>
          <div className='h-4 w-64 bg-[#EFE5D8] rounded'></div>
        </div>
        <div className='flex gap-3'>
          <div className='h-10 w-28 bg-[#DECCB7] rounded-xl'></div>
          <div className='h-10 w-32 bg-[#542D1C]/20 rounded-xl'></div>
        </div>
      </div>

      {/* KPI Cards Grid Skeleton */}
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5'>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className='bg-white p-5 rounded-2xl border border-[#F2E8DC] shadow-sm space-y-3'>
            <div className='flex items-center justify-between'>
              <div className='h-4 w-24 bg-[#EBDBC9] rounded'></div>
              <div className='h-8 w-8 bg-[#EFE5D8] rounded-lg'></div>
            </div>
            <div className='h-8 w-20 bg-[#DECCB7] rounded-md'></div>
            <div className='h-3 w-32 bg-[#EFE5D8] rounded'></div>
          </div>
        ))}
      </div>

      {/* Recent Activity / Table Skeleton */}
      <div className='bg-white rounded-2xl border border-[#F2E8DC] shadow-sm p-6 space-y-4'>
        <div className='h-6 w-40 bg-[#DECCB7] rounded'></div>
        <div className='space-y-3 pt-2'>
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className='h-12 w-full bg-[#FAF5EE] rounded-xl'></div>
          ))}
        </div>
      </div>
    </div>
  );
}