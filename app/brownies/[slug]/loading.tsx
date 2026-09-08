import React from 'react';

export default function BrownieDetailLoading() {
  return (
    <div className='min-h-screen bg-[#FBF9F5] py-12 px-4 sm:px-6 lg:px-8'>
      <div className='max-w-6xl mx-auto animate-pulse'>
        <div className='h-4 w-48 bg-[#EBDBC9] rounded mb-8'></div>
        <div className='grid grid-cols-1 md:grid-cols-2 gap-10'>
          <div className='space-y-4'>
            <div className='w-full aspect-square bg-[#EFE5D8] rounded-3xl overflow-hidden border border-[#F2E8DC]'></div>
            <div className='flex gap-3'>
              <div className='w-20 h-20 bg-[#EFE5D8] rounded-xl'></div>
              <div className='w-20 h-20 bg-[#EFE5D8] rounded-xl'></div>
              <div className='w-20 h-20 bg-[#EFE5D8] rounded-xl'></div>
            </div>
          </div>
          <div className='space-y-6'>
            <div className='space-y-3'>
              <div className='h-5 w-24 bg-[#EBDBC9] rounded-full'></div>
              <div className='h-10 w-3/4 bg-[#DECCB7] rounded-lg'></div>
              <div className='h-8 w-32 bg-[#DECCB7] rounded-md'></div>
            </div>
            <div className='space-y-2 pt-4 border-t border-[#F2E8DC]'>
              <div className='h-4 w-full bg-[#EFE5D8] rounded'></div>
              <div className='h-4 w-5/6 bg-[#EFE5D8] rounded'></div>
              <div className='h-4 w-2/3 bg-[#EFE5D8] rounded'></div>
            </div>
            <div className='space-y-3 pt-4'>
              <div className='h-4 w-28 bg-[#DECCB7] rounded'></div>
              <div className='grid grid-cols-2 gap-3'>
                <div className='h-12 bg-[#EFE5D8] rounded-xl'></div>
                <div className='h-12 bg-[#EFE5D8] rounded-xl'></div>
              </div>
            </div>
            <div className='pt-6'>
              <div className='h-14 w-full bg-[#25D366]/30 rounded-2xl'></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}