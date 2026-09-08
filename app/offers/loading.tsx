import React from 'react';

export default function OffersLoading() {
  return (
    <div className='min-h-screen bg-[#FBF9F5] py-12 px-4 sm:px-6 lg:px-8'>
      <div className='max-w-6xl mx-auto space-y-8 animate-pulse'>
        <div className='text-center space-y-3 max-w-xl mx-auto'>
          <div className='h-4 bg-[#EBDBC9] w-32 mx-auto rounded-full'></div>
          <div className='h-10 bg-[#DECCB7] w-3/4 mx-auto rounded-lg'></div>
          <div className='h-4 bg-[#EBDBC9] w-1/2 mx-auto rounded'></div>
        </div>
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
          <div className='bg-white rounded-3xl p-6 border border-[#F2E8DC] shadow-sm space-y-4'>
            <div className='h-6 w-24 bg-[#EBDBC9] rounded-full'></div>
            <div className='h-8 w-3/4 bg-[#DECCB7] rounded'></div>
            <div className='h-4 w-full bg-[#EFE5D8] rounded'></div>
            <div className='h-12 w-full bg-[#EFE5D8] rounded-xl'></div>
          </div>
          <div className='bg-white rounded-3xl p-6 border border-[#F2E8DC] shadow-sm space-y-4'>
            <div className='h-6 w-24 bg-[#EBDBC9] rounded-full'></div>
            <div className='h-8 w-3/4 bg-[#DECCB7] rounded'></div>
            <div className='h-4 w-full bg-[#EFE5D8] rounded'></div>
            <div className='h-12 w-full bg-[#EFE5D8] rounded-xl'></div>
          </div>
          <div className='bg-white rounded-3xl p-6 border border-[#F2E8DC] shadow-sm space-y-4'>
            <div className='h-6 w-24 bg-[#EBDBC9] rounded-full'></div>
            <div className='h-8 w-3/4 bg-[#DECCB7] rounded'></div>
            <div className='h-4 w-full bg-[#EFE5D8] rounded'></div>
            <div className='h-12 w-full bg-[#EFE5D8] rounded-xl'></div>
          </div>
        </div>
      </div>
    </div>
  );
}